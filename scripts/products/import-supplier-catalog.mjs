import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile, writeFile, realpath } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs, isDeepStrictEqual } from 'node:util'
import pg from 'pg'
import { groups, loadSource, local, sha, slug, source } from './supplier-source.mjs'

const {values: flags} = parseArgs({options: {
  'dry-run': {type: 'boolean'}, apply: {type: 'boolean'}, resume: {type: 'boolean'},
  target: {type: 'string'}, report: {type: 'string'},
}})
assert.ok(!(flags.apply && flags['dry-run']))
assert.ok(!flags.apply || flags.target === 'local-test', 'Для записи требуется --apply --target local-test')
const report = {mode: flags.apply ? 'apply' : 'dry-run', resume: Boolean(flags.resume), conflicts: [], categories: [], products: [], media: []}
const defaultReport = path.join(local, flags.target ? report.mode + '.json' : 'source-check.json')
const reportFile = flags.report ?? defaultReport
const save = () => writeFile(reportFile, JSON.stringify(report, null, 2))
const list = (payload, collection, options = {}) => payload.find({collection, depth: 0, pagination: false, ...options}).then(r => r.docs)
const index = (rows, key) => new Map(rows.filter(r => r[key]).map(r => [r[key], r]))
const counts = (rows, key) => Object.fromEntries([...new Set(rows.map(r => r[key]))].map(k => [k, rows.filter(r => r[key] === k).length]))
const identify = p => ({key: p.import_key, title: p.supplier_name})
const catalog = await loadSource()
const {items, images, categories} = catalog
Object.assign(report, {
  source: {products: items.length, categories: categories.length, images: images.length,
    fingerprint: sha(JSON.stringify(catalog)), qa: counts(images,'qa_status'),
    prices: counts(items,'price_confidence'), specificationsAdded: catalog.specs.length},
  missingSKU: items.filter(p => !p.supplier_article).map(identify),
  lowPrices: items.filter(p => p.price_confidence === 'low').map(identify),
  unconfirmedAvailability: items.filter(p => p.supplier_availability === 'not_confirmed').map(identify),
  manualReview: catalog.review, supplierPhotos: catalog.review.filter(f => f.status === 'supplier_photo_required'),
})

async function run() {
  if (!flags.target && !flags.apply) { report.scope = 'source-only'; return }
  assert.equal(flags.target, 'local-test')
  const env = process.env
  for (const key of ['NODE_ENV','VERCEL_ENV','APP_ENV','DEPLOY_ENV','ENVIRONMENT']) assert.ok(!/prod/i.test(env[key] ?? ''), key)
  assert.ok(['test','development'].includes(env.NODE_ENV))
  for (const key of ['SITE_URL','NEXT_PUBLIC_SITE_URL']) assert.ok(!env[key] || ['localhost','127.0.0.1'].includes(new URL(env[key]).hostname))
  const url = new URL(env.DATABASE_URL)
  assert.equal(url.hostname, '127.0.0.1')
  assert.equal(url.pathname, '/rg24_supplier_local_test')
  assert.ok(!url.search && !env.PGOPTIONS && !env.PGHOSTADDR)
  assert.equal(await realpath(env.PAYLOAD_MEDIA_DIR), await realpath(path.join(local,'media')))
  env.PAYLOAD_DISABLE_SCHEMA_PUSH = '1'
  const client = new pg.Client({connectionString: url.href})
  let payload
  try {
    await client.connect()
    const {rows: [db]} = await client.query("select current_database() as name, inet_server_addr()::text as host, inet_server_port() as port, current_setting('data_directory') as directory")
    assert.equal(db.name, url.pathname.slice(1))
    assert.equal(db.host, '127.0.0.1/32')
    assert.equal(await realpath(db.directory), await realpath(path.join(local,'pgdata')))
    report.database = db
    await client.query('select pg_advisory_lock(20261204,514)')
    const {getPayload} = await import('payload')
    payload = await getPayload({config: (await import('../../payload.config.ts')).default})
    const drafts = await list(payload, 'products', {draft:true})
    const live = await list(payload, 'products')
    const catDrafts = await list(payload, 'product-categories', {draft:true})
    const catLive = await list(payload, 'product-categories')
    const media = await list(payload, 'media')
    const keys = index([...live,...drafts], 'supplierImportKey')
    const history = (await payload.findVersions({collection:'products',depth:0,pagination:false,
      select:{parent:true,version:{slug:true,supplierImportKey:true}}})).docs
    const paths = index(media, 'supplierSourcePath')
    const hashes = index(media, 'importSha256')
    const cats = index([...catLive,...catDrafts], 'slug')
    const seen = new Set()
    for (const p of items) {
      const key = p.import_key
      const slugValue = slug(p)
      const match = keys.get(key)
      if (match && !isDeepStrictEqual(match.supplierCatalogSource,p)) report.conflicts.push({key, reason:'import_key'})
      if (seen.has(slugValue) || [...live,...drafts].some(d => d.slug === slugValue && d.id !== match?.id) ||
        history.some(v => v.version.slug === slugValue && v.parent !== match?.id)) report.conflicts.push({key, slug:slugValue, reason:'slug'})
      if (history.some(v => v.version.supplierImportKey === key && v.parent !== match?.id)) report.conflicts.push({key,reason:'historical import_key'})
      seen.add(slugValue)
      report.products.push({...identify(p), slug:match?.slug ?? slugValue, id:match?.id, action:match ? 'reuse' : 'create'})
      for (const f of p.image_files) {
        const m = paths.get(f.file) ?? hashes.get(f.sha256)
        if (m && (m.supplierSourcePath !== f.file || m.importSha256 !== f.sha256 ||
          sha(await readFile(path.join(env.PAYLOAD_MEDIA_DIR,m.filename))) !== f.sha256)) report.conflicts.push({file:f.file, reason:'media'})
        report.media.push({file:f.file, sha256:f.sha256, status:f.qa_status, id:m?.id, action:m ? 'reuse' : 'create'})
      }
    }
    for (const c of categories) {
      const existing = cats.get(c.slug)
      const latest = catDrafts.find(d => d.id === existing?.id)
      if (existing && latest?.slug !== c.slug) report.conflicts.push({slug:c.slug, reason:'category slug changed in draft'})
      report.categories.push({slug:c.slug, title:c.title, id:existing?.id,
        action:!existing ? 'create' : latest?._status === 'draft' ? 'reuse' : 'prepare-draft'})
    }
    if (report.conflicts.length) throw Error('Конфликты перечислены в отчёте')
    const publicRows = async collection => list(payload,collection,{overrideAccess:false, draft:false})
    const old = await publicRows('products')
    const oldCategories = await publicRows('product-categories')
    assert.equal(old.length,165)
    assert.ok(old.every(p => !keys.has(p.supplierImportKey) && !items.some(i => slug(i) === p.slug)))
    report.publicBefore = {products:old.length,categories:oldCategories.length}
    if (!flags.apply) return
    const prior = JSON.parse(await readFile(path.join(local,'dry-run.json'),'utf8'))
    assert.ok(prior.mode === 'dry-run' && prior.success && prior.database?.directory === db.directory &&
      prior.source.fingerprint === report.source.fingerprint && !prior.conflicts.length,
      'Сначала выполните --dry-run --target local-test со стандартным отчётом')
    const backup = path.join(local,'backup-' + Date.now() + '.dump')
    const dump = env.PG_DUMP || (process.platform === 'win32' ? 'C:/Program Files/PostgreSQL/18/bin/pg_dump.exe' : 'pg_dump')
    execFileSync(dump,['-h',url.hostname,'-p',String(db.port),'-U',decodeURIComponent(url.username),'-Fc','-f',backup,db.name],
      {env:{...env, PGPASSWORD:decodeURIComponent(url.password)},stdio:'pipe'})
    report.backup = backup
    for (const [i,c] of categories.entries()) {
      const row = report.categories[i]
      const opts = {collection:'product-categories',depth:0,draft:true}
      if (row.action === 'create') row.id = (await payload.create({...opts,data:{title:c.title,slug:c.slug,visible:false,_status:'draft'}})).id
      if (row.action === 'prepare-draft') await payload.update({...opts,id:row.id,data:{_status:'draft'}})
    }
    const mediaIDs = new Map()
    const mediaPlan = index(report.media,'file')
    for (const [i,p] of items.entries()) {
      for (const f of p.image_files) {
        const row = mediaPlan.get(f.file)
        if (!row.id) {
          const bytes = await readFile(path.join(source,f.file))
          const tx = await payload.db.beginTransaction()
          try {
            const doc = await payload.create({collection:'media',depth:0,req:{transactionID:tx},
              file:{name:'supplier-' + f.sha256 + '.webp',data:bytes,mimetype:'image/webp',size:bytes.length},
              context:{catalogOriginalBytes:bytes.length},data:{alt:p.supplier_name,illustrative:p.illustrative,
                supplierSourcePath:f.file,importSha256:f.sha256,imageQAStatus:f.qa_status}})
            const master = path.join(env.PAYLOAD_MEDIA_DIR,doc.filename)
            if (sha(await readFile(master)) !== f.sha256) await writeFile(master,bytes)
            assert.equal(sha(await readFile(master)),f.sha256)
            await payload.db.commitTransaction(tx)
            row.id = doc.id
          } catch (e) { await payload.db.rollbackTransaction(tx); throw e }
        }
        mediaIDs.set(f.file,row.id)
      }
      const row = report.products[i]
      if (!row.id) {
        const category = report.categories.find(c => c.slug === p.categorySlug)
        const created = await payload.create({collection:'products',draft:true,depth:0,data:{
          title:p.supplier_name,slug:row.slug,sku:p.supplier_article,productCategory:category.id,
          mainImage:mediaIDs.get(p.image_file), images:p.image_files.map(f => mediaIDs.get(f.file)),
          needsImage:p.image_files.some(f => f.qa_status === 'supplier_photo_required'),
          priceType:'from',startingPrice:p.price_from_rub,specifications:p.specifications.map(({label,value}) => ({label,value})),
          optionGroups:groups(p,mediaIDs),supplierImportKey:p.import_key,supplierCatalogSource:p,
          demonstrationNotice:p.demonstration_notice,isAvailable:false,available:false,_status:'draft',
        }})
        row.id = created.id
      }
    }
    assert.deepEqual(await publicRows('products'),old)
    assert.deepEqual(await publicRows('product-categories'),oldCategories)
    const stored = index(await list(payload,'products',{draft:true}),'supplierImportKey')
    assert.equal(stored.size,514)
    for (const p of items) {
      const d = stored.get(p.import_key)
      assert.equal(d._status,'draft')
      assert.deepEqual(d.supplierCatalogSource,p)
      assert.equal(d.mainImage,mediaIDs.get(p.image_file))
      assert.deepEqual(d.images,p.image_files.map(f => mediaIDs.get(f.file)))
      assert.equal(d.productCategory,report.categories.find(c => c.slug === p.categorySlug).id)
      assert.equal(d.startingPrice,p.price_from_rub)
      assert.equal(d.priceType,'from')
      assert.equal(d.sku ?? null,p.supplier_article || null)
      assert.equal(d.demonstrationNotice ?? null,p.demonstration_notice ?? null)
      assert.deepEqual(d.specifications.map(({label,value}) => ({label,value})),p.specifications.map(({label,value}) => ({label,value})))
      const expected = groups(p,mediaIDs)
      assert.deepEqual((d.optionGroups ?? []).map(g => [g.label,g.required,g.visible,g.choices.map(c => [c.label,c.sku??null,c.startingPrice??null,c.image??null])]),
        expected.map(g => [g.label,g.required,g.visible,g.choices.map(c => [c.label,c.sku??null,c.startingPrice??null,c.image??null])]))
    }
    const categoryDrafts = await list(payload,'product-categories',{draft:true})
    assert.ok(report.categories.every(c => categoryDrafts.some(d => d.id === c.id && d._status === 'draft')))
    assert.equal((await publicRows('media')).filter(m => mediaIDs.has(m.supplierSourcePath) || [...mediaIDs.values()].includes(m.id)).length,0)
    report.verified = {products:stored.size,media:mediaIDs.size,publicProducts:old.length,publicNewProducts:0,
      totalProducts:(await list(payload,'products')).length,totalCategories:(await list(payload,'product-categories')).length,
      totalMedia:(await list(payload,'media')).length}
  } finally {
    await client.end()
    if (payload) await payload.destroy()
  }
}
try { await run(); report.success = true }
catch (e) { report.success = false; report.error = String(e.message).replace(/postgres(?:ql)?:\/\/[^\s]+/gi,'[database]'); process.exitCode = 1 }
await save()
if (!flags.apply && flags.target && reportFile !== defaultReport) await writeFile(defaultReport,JSON.stringify(report,null,2))
console.log(reportFile, report.success ? 'OK' : report.error)
process.exit(process.exitCode || 0)
