import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { copyFile, readFile, realpath, stat, unlink } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { sql } from '@payloadcms/db-postgres'
import manifest from './manifest.json' with { type: 'json' }
import catalog from '../catalog.json' with { type: 'json' }

const root = fileURLToPath(new URL('.', import.meta.url))
const marker = 'ritualgroup24.products.images.v1'
const normalize = s => s.normalize('NFC').toLowerCase().replaceAll('ё', 'е').replace(/[«»„“”"]/gu, '').replace(/[‐‑‒–—−]/gu, '-').trim().replace(/\s+/gu, ' ')
const digest = data => createHash('sha256').update(data).digest('hex')
const files = manifest.files

async function validate() {
  assert.equal(files.length, 165)
  for (const key of ['file', 'sha256']) assert.equal(new Set(files.map(f => f[key])).size, 165, key)
  assert.equal(new Set(files.map(f => f.categorySlug + '/' + normalize(f.name))).size, 165)
  for (const category of catalog) {
    const rows = files.filter(f => f.categorySlug === category.slug)
    assert.equal(rows.length, category.products.length, category.slug)
    for (const f of rows) {
      assert.equal(category.products.filter(p => normalize(p.title) === normalize(f.name)).length, 1, f.name)
    }
  }
  const base = await realpath(root)
  for (const f of files) {
    assert.match(f.file, /^images\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/)
    assert.equal(f.file.split('/')[1], f.categorySlug)
    const filename = path.join(base, f.file)
    assert.equal(await realpath(filename), filename)
    const bytes = await readFile(filename)
    assert.equal(bytes.length, f.bytes, f.file)
    assert.equal(digest(bytes), f.sha256, f.file)
    const meta = await sharp(bytes).metadata()
    assert.deepEqual([meta.format, meta.width, meta.height], ['webp', 1200, 675])
    assert.deepEqual([f.mimeType, f.width, f.height, f.illustrative, f.source_type], ['image/webp', 1200, 675, true, 'generated'])
    assert.ok(f.alt.trim())
  }
}

async function run(payload, apply) {
  const report = {images: files.length, matched: 0, missing: 0, ambiguous: 0, newMedia: 0, reusedMedia: 0, links: 0, existingPhoto: 0, editorial: 0, completed: 0, skipped: []}
  const tx = await payload.db.beginTransaction()
  assert.ok(tx)
  const db = payload.db.sessions[tx].db
  const opts = {req: {transactionID: tx}, depth: 0, pagination: false}
  const uploadDir = payload.collections.media.config.upload.staticDir
  const createdFiles = []
  let committing = false
  try {
    if (apply) {
      await db.execute(sql`SELECT pg_advisory_xact_lock(20261202, 165)`)
      await db.execute(sql`LOCK TABLE products, _products_v, media, product_categories IN SHARE ROW EXCLUSIVE MODE`)
    }
    const done = (await db.execute(sql`SELECT data FROM payload_kv WHERE key=${marker}`)).rows[0]
    if (done) {
      await payload.db.rollbackTransaction(tx)
      return {status: 'already-initialized', previous: done.data, newMedia: 0, links: 0}
    }
    const list = async (collection, extra = {}) => (await payload.find({collection, ...opts, ...extra})).docs
    const groups = await list('product-categories')
    const products = await list('products', {draft: true})
    const history = await payload.findVersions({collection: 'products', ...opts,
      select: {parent: true, version: {mainImage: true, images: true, gallery: true}}})
    const media = await list('media', {where: {importSha256: {exists: true}}})
    const links = []
    for (const f of files) {
      const group = catalog.find(c => c.slug === f.categorySlug)
      const target = group.products.find(p => normalize(p.title) === normalize(f.name))
      const cats = groups.filter(c => c.slug === f.categorySlug || c.seedKey === f.categorySlug)
      const scoped = products.filter(p => cats.some(c => c.id === p.productCategory))
      const exact = scoped.filter(p => p.title === f.name)
      const byName = exact.length ? exact : scoped.filter(p => normalize(p.title) === normalize(f.name))
      const matches = scoped.filter(p => byName.includes(p) || p.seedKey === target.slug)
      const p = matches[0]
      let reason
      if (!matches.length) reason = 'missing'
      else if (matches.length !== 1 || cats.length !== 1) reason = 'ambiguous'
      else {
        report.matched++
        if (p._status !== 'published') reason = 'editorial'
        else if (media.some(m => m.importSha256 === f.sha256 && m.id === p.mainImage)) reason = 'completed'
        else if ((p.mainImage && p.mainImage !== cats[0].image) || p.images?.length || p.gallery?.length) reason = 'existingPhoto'
        else if (history.docs.some(v => v.parent === p.id && (
          (v.version.mainImage && v.version.mainImage !== cats[0].image) || v.version.images?.length || v.version.gallery?.length
        ))) reason = 'editorial'
      }
      if (reason) {
        report[reason]++
        report.skipped.push({file: f.file, reason})
        continue
      }
      links.push({f, p})
    }
    if (report.missing || report.ambiguous || new Set(links.map(l => l.p.id)).size !== links.length) {
      assert.equal(new Set(links.map(l => l.p.id)).size, links.length, 'Multiple images match one product')
      await payload.db.rollbackTransaction(tx)
      return report
    }
    for (const {f, p} of links) {
      let image = media.find(m => m.importSha256 === f.sha256)
      if (image) report.reusedMedia++
      else report.newMedia++
      if (apply) {
        if (!image) {
          const source = path.join(root, f.file)
          image = await payload.create({collection: 'media', ...opts, filePath: source, context: {catalogOriginalBytes: f.bytes},
            data: {alt: f.alt, illustrative: true, importSha256: f.sha256}})
          createdFiles.push(...[image, ...Object.values(image.sizes)].map(size => path.join(uploadDir, size.filename)))
          // Payload encodes WebP originals while producing its sizes. Preserve the supplied master.
          await copyFile(source, path.join(uploadDir, image.filename))
        }
        const stored = await readFile(path.join(uploadDir, image.filename))
        assert.equal(digest(stored), f.sha256)
        for (const size of Object.values(image.sizes)) assert.equal((await stat(path.join(uploadDir, size.filename))).size, size.filesize)
        const saved = await payload.update({collection: 'products', ...opts, id: p.id, data: {mainImage: image.id, needsImage: true, _status: 'published'}})
        assert.equal(saved.mainImage, image.id)
        assert.equal(saved._status, 'published')
      }
      report.links++
    }
    if (apply) {
      await db.execute(sql`INSERT INTO payload_kv(key,data) VALUES (${marker}, ${JSON.stringify(report)}::jsonb)`)
      committing = true
      await payload.db.commitTransaction(tx)
    } else await payload.db.rollbackTransaction(tx)
    return report
  } catch (error) {
    try {
      if (!committing) {
        for (const filename of createdFiles) await unlink(filename).catch(err => {
          if (err.code !== 'ENOENT') throw err
        })
      }
    } finally { await payload.db.rollbackTransaction(tx) }
    throw error
  }
}

const mode = process.argv.slice(2)
assert.ok(mode.length === 1 && ['--validate', '--dry-run', '--apply'].includes(mode[0]))
await validate()
console.log('Validated 165 original WebP images')
if (mode[0] !== '--validate') {
  process.env.NODE_ENV = 'production'
  const {getPayload} = await import('payload')
  const {default: config} = await import('../../../payload.config.ts')
  const payload = await getPayload({config})
  try {
    const report = await run(payload, mode[0] === '--apply')
    console.log(JSON.stringify(report, null, 2))
    if (report.missing || report.ambiguous) process.exitCode = 1
  } finally { await payload.destroy() }
  process.exit(process.exitCode || 0)
}
