import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { sql } from '@payloadcms/db-postgres'
import catalog from './catalog.json' with { type: 'json' }
import { catalogWhere } from '../../src/products/snapshot.ts'

const marker = 'ritualgroup24.products.seed.v1'
const normalize = value => String(value || '').trim().toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/[«»"“”]/gu, '').replace(/\s+/gu, ' ')
const empty = v => v == null || v === '' || (Array.isArray(v) && !v.length)

export async function seedProducts(payload, initialOnly = false) {
  assert.equal(catalog.length, 10)
  assert.equal(new Set(catalog.map(c => c.slug)).size, 10)
  const rows = catalog.flatMap(c => c.products)
  assert.equal(rows.length, 165)
  assert.equal(new Set(rows.map(p => p.slug)).size, 165)
  assert.equal(new Set(rows.map(p => normalize(p.title))).size, 165)
  assert.ok(rows.every(p => Number.isInteger(p.startingPrice) && p.startingPrice > 0 && p.summary))
  const transactionID = await payload.db.beginTransaction()
  assert.ok(transactionID)
  const db = payload.db.sessions[transactionID].db
  const req = {transactionID}
  const opts = {req, depth: 0, pagination: false}
  const report = {categoriesCreated: 0, categoriesReused: 0, productsCreated: 0, productsReused: 0, preserved: []}
  try {
    await db.execute(sql`SELECT pg_advisory_xact_lock(20261201, 165)`)
    if (initialOnly && (await db.execute(sql`SELECT 1 FROM payload_kv WHERE key=${marker}`)).rows.length) {
      await payload.db.rollbackTransaction(transactionID)
      return {status: 'already-initialized'}
    }
    // Readers can keep using the catalogue while editorial saves wait for this transaction.
    await db.execute(sql`LOCK TABLE products, _products_v, product_categories, _product_categories_v IN SHARE ROW EXCLUSIVE MODE`)
    const records = {}
    for (const collection of ['products', 'product-categories']) {
      const targets = collection === 'products' ? rows : catalog
      const live = await payload.find({collection, ...opts})
      const drafts = await payload.find({collection, ...opts, draft: true})
      const history = await payload.findVersions({collection, ...opts, select: {parent: true, version: {title: true, slug: true}},
        where: {or: [{'version.slug': {in: targets.map(t => t.slug)}}, {'version.title': {in: targets.map(t => t.title)}}]}})
      records[collection] = {live: live.docs, drafts: drafts.docs, history: history.docs}
    }
    function match(collection, target) {
      const {live, drafts, history} = records[collection]
      const ids = new Set([...live, ...drafts].filter(doc => doc.seedKey === target.slug || doc.slug === target.slug ||
        normalize(doc.title) === normalize(target.title)).map(doc => doc.id))
      for (const revision of history) {
        if (revision.parent && (revision.version.slug === target.slug || normalize(revision.version.title) === normalize(target.title))) ids.add(revision.parent)
      }
      assert.ok(ids.size <= 1, 'Требуется проверить совпадения для ' + target.title)
      const [id] = ids
      const current = live.find(doc => doc.id === id)
      const latest = drafts.find(doc => doc.id === id)
      assert.ok(!id || current || latest, 'Не найдена текущая запись для версии: ' + target.title)
      return {existing: current?._status === 'published' ? current : latest || current,
        pending: current?._status === 'published' && latest?._status === 'draft' ? latest : null}
    }
    async function save(collection, target, matched, initial, required) {
      const {existing, pending} = matched
      if (!existing) return payload.create({collection, req, depth: 0, data: {...initial, ...required, _status: 'published'}})
      const patch = {}
      const preserved = []
      for (const [key, value] of Object.entries(initial)) {
        if (empty(existing[key]) && !existing.seedKey) patch[key] = value
        else if (!empty(existing[key]) && ['title','slug','summary','seoTitle','seoDescription','productCategory','startingPrice','priceType','intro','seoText'].includes(key) &&
          existing[key] !== value) preserved.push(key)
      }
      if (preserved.length) report.preserved.push({id: existing.id, slug: existing.slug, fields: preserved})
      for (const [key, value] of Object.entries(required)) if (existing[key] !== value) patch[key] = value
      if (existing._status !== 'published') patch._status = 'published'
      if (!Object.keys(patch).length) return existing
      // Updating a published record must keep the separately edited draft intact.
      const data = {...(pending ? existing : {}), ...patch, _status: 'published'}
      const saved = await payload.update({collection, req, depth: 0, id: existing.id, data})
      if (pending) await payload.update({collection, req, id: existing.id, draft: true, data: {...saved, ...pending, seedKey: target.slug, _status: 'draft'}})
      return saved
    }
    const categoryIds = new Map()
    const firstCategories = []
    const mediaRows = (await payload.find({collection: 'media', ...opts, select: {filename: true, alt: true, mimeType: true}})).docs
    for (const [i, group] of catalog.entries()) {
      const {products, related, ...fields} = group
      const matched = match('product-categories', group)
      report[matched.existing ? 'categoriesReused' : 'categoriesCreated']++
      const initial = {...fields, sortOrder: i + 1}
      if (!matched.existing?.image && !matched.existing?.seedKey) {
        const filename = 'catalog-category-' + group.slug + '.webp'
        let cover = mediaRows.find(row => row.filename === filename)
        if (!cover) {
          const bytes = await readFile(new URL('../../public/products/' + group.slug + '.webp', import.meta.url))
          // A completed upload remains reusable even if the catalogue transaction rolls back.
          cover = await payload.create({collection: 'media', data: {alt: 'Обложка категории «' + group.title + '»'},
            file: {name: filename, data: bytes, size: bytes.length, mimetype: 'image/webp'}})
        }
        initial.image = cover.id
      }
      const category = await save('product-categories', group, matched, initial, {seedKey: group.slug, visible: true})
      categoryIds.set(group.slug, category.id)
      if (!matched.existing?.seedKey && !category.related?.length) firstCategories.push({group, category, pending: matched.pending})
      for (const [j, target] of products.entries()) {
        const matchProduct = match('products', target)
        const old = matchProduct.existing
        report[old ? 'productsReused' : 'productsCreated']++
        const initialProduct = {...target, productCategory: category.id, seoTitle: target.title + ' | RitualGroup24',
          seoDescription: target.summary, recommended: j === 0, sortOrder: (i + 1) * 100 + j,
          priceType: 'from'}
        const priceIsEmpty = !old?.seedKey && (!old?.priceType || old.priceType === 'on-request') &&
          [old?.price, old?.priceMin, old?.priceMax, old?.startingPrice].every(empty)
        const required = {seedKey: target.slug}
        if (priceIsEmpty) Object.assign(required, {priceType: 'from', startingPrice: target.startingPrice})
        if (old && !priceIsEmpty && old.priceType !== 'from') delete initialProduct.startingPrice
        if (old?.isAvailable === false || (old?.isAvailable == null && old?.available === false)) required.isAvailable = true
        if (!old?.seedKey && !old?.mainImage && !old?.images?.length && !old?.gallery?.length) {
          const candidates = mediaRows.filter(m => m.mimeType?.startsWith('image/') && normalize(m.alt) === normalize(target.title))
          if (candidates.length === 1) initialProduct.mainImage = candidates[0].id
          else required.needsImage = true
        }
        await save('products', target, matchProduct, initialProduct, required)
      }
    }
    for (const {group, category, pending} of firstCategories) {
      const related = group.related.map(key => { assert.ok(categoryIds.has(key)); return categoryIds.get(key) })
      await payload.update({collection: 'product-categories', req, id: category.id, data: {...category, related, _status: 'published'}})
      if (pending) await payload.update({collection: 'product-categories', req, id: category.id, draft: true, data: {...pending, seedKey: group.slug, _status: 'draft'}})
    }
    const publicCategories = await payload.find({collection: 'product-categories', ...opts, overrideAccess: false, select: {id: true}})
    for (const [collection, keys] of [['products', rows], ['product-categories', catalog]]) {
      const where = {seedKey: {in: keys.map(row => row.slug)}}
      if (collection === 'products') where.and = [catalogWhere(publicCategories.docs.map(c => c.id))]
      const result = await payload.count({collection, req, overrideAccess: false, where})
      assert.equal(result.totalDocs, keys.length, 'Проверка публикации: ' + collection)
    }
    await db.execute(sql`INSERT INTO payload_kv(key,data) VALUES (${marker}, '{"published":165}'::jsonb) ON CONFLICT (key) DO NOTHING`)
    await payload.db.commitTransaction(transactionID)
    return {status: 'applied', ...report, publishedCategories: 10, publishedProducts: 165}
  } catch (err) {
    await payload.db.rollbackTransaction(transactionID)
    throw err
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  assert.ok(process.env.DATABASE_URL, 'Укажите DATABASE_URL целевой базы.')
  process.env.NODE_ENV = 'production'
  const {getPayload} = await import('payload')
  const {default: config} = await import('../../payload.config.ts')
  const payload = await getPayload({config})
  try { console.log(JSON.stringify(await seedProducts(payload, process.argv.includes('--initial-only')), null, 2)) }
  catch (error) { console.error(error.message, error.data?.errors || ''); process.exitCode = 1 }
  finally { await payload.destroy() }
  process.exit(process.exitCode || 0)
}
