import { correctCompatibility, initialBundles } from './compatibility.mjs'
import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { sql } from '@payloadcms/db-postgres'
import {
  categoryIcons,
  sections,
  faqs,
  servicePricing,
  pricePdf,
  specificTerms,
  seoTitle,
  seoDescription,
} from './content.mjs'

const bundle = new URL('../../content-import/RitualGroup24-V4-final/', import.meta.url)
const json = async (url) => JSON.parse(await readFile(url, 'utf8'))
const plan = await json(new URL('./tariffs.json', import.meta.url))
const catalog = await json(new URL('service-catalog.json', bundle))
const manifest = await json(new URL('media-manifest.json', bundle))
const marker = 'ritualgroup24.prices.seed.v1'
const published = { _status: { equals: 'published' } }
export async function seedPrices(payload, apply = false) {
  const transactionID = await payload.db.beginTransaction()
  assert.ok(transactionID)
  const req = { transactionID }
  const db = payload.db.sessions[transactionID].db
  const find = async (collection, where = {}, options = {}) =>
    (await payload.find({ collection, where, req, depth: 0, pagination: false, ...options })).docs
  const create = async (collection, data) => payload.create({ collection, data, req, depth: 0 })
  try {
    await db.execute(sql`SELECT pg_advisory_xact_lock(30112026, 25)`)
    const initialized = (await db.execute(sql`SELECT data FROM payload_kv WHERE key = ${marker}`)).rows[0]
    if (initialized) {
      await payload.db.rollbackTransaction(transactionID)
      return { status: 'already-initialized', marker: true, initial: initialized.data }
    }
    await db.execute(sql`SELECT id FROM site_seo WHERE route='/prices' FOR UPDATE`)
    const route = { route: { equals: '/prices' } }
    const live = (await find('site-seo', route))[0]
    const settings = (await find('site-seo', route, { draft: true }))[0] || live
    const pages = await find('pages', published, { select: { slug: true } })
    const services = await find('services', published, {
      select: { page: true, slug: true, serviceCategory: true },
    })
    const categories = await find('service-categories', { active: { equals: true } })
    const items = await find('price-items')
    const drafts = await find('price-items', {}, { draft: true })
    const versions = (
      await payload.findVersions({
        collection: 'price-items',
        depth: 0,
        pagination: false,
        req,
        select: { parent: true, version: { service: true, linkSlug: true } },
      })
    ).docs
    const records = [...items, ...drafts]
    const faqRows = [...(await find('faqs')), ...(await find('faqs', {}, { draft: true }))]
    const mediaRows = await find('media', {}, { select: { filename: true } })
    const missing = []
    const planned = plan.map((row) => {
      const page = pages.find((p) => p.slug === row.slug)
      const candidates = services.filter((s) => s.slug === row.slug || (page && s.page === page.id))
      const service = candidates.length === 1 ? candidates[0] : null
      const landing = service && pages.find((p) => p.id === service.page)
      const category = categories.find((c) => c.id === service?.serviceCategory)
      if (!landing || !category || !service) missing.push(row.slug)
      const matches = records.filter(
        (r) =>
          r.service === service?.id || (!r.service && (r.linkSlug === row.slug || r.title === row.title)),
      )
      const history = versions.filter(
        (v) => v.version.service === service?.id || v.version.linkSlug === row.slug,
      )
      const ids = new Set([...matches.map((r) => r.id), ...history.map((v) => v.parent)].filter(Boolean))
      if (ids.size > 1 || (ids.size && !matches.length)) missing.push('Проверить связь тарифов: ' + row.slug)
      return { row, service, category, existing: matches[0] }
    })
    const layout = structuredClone(sections)
    const allBlocks = layout.flatMap((b) => [b, ...(b.cards || [])])
    const assets = []
    for (const block of allBlocks) {
      if (block.pageSlug) {
        const target = pages.find((p) => p.slug === block.pageSlug)
        if (!target) missing.push(block.pageSlug)
        block.page = target?.id
        delete block.pageSlug
      }
      if (!block.asset) continue
      const asset = manifest.find((a) => a.slug === block.asset && a.role === 'cover')
      assert.ok(asset)
      const filename = 'v4-' + asset.role + '-' + asset.sha256.slice(0, 16) + '-' + path.basename(asset.file)
      const existing = mediaRows.find((m) => m.filename === filename)
      const file = path.join(payload.collections.media.config.upload.staticDir, filename)
      const onDisk = await access(file).then(
        () => true,
        () => false,
      )
      const bytes = await readFile(new URL(asset.file, bundle))
      if (createHash('sha256').update(bytes).digest('hex') !== asset.sha256 || Boolean(existing) !== onDisk)
        missing.push('Проверить файл ' + filename)
      assets.push({ asset, block, filename, existing, bytes })
      delete block.asset
    }
    const questions = faqs.map(([question, answer, alias]) => ({
      question,
      answer,
      existing: faqRows.find((q) => q.question === question || q.question === alias),
    }))
    const report = {
      services: planned.filter((x) => x.service).length,
      categories: new Set(planned.map((x) => x.category?.id).filter(Boolean)).size,
      existing: items.length,
      create: planned.filter((x) => !x.existing).length,
      reused: planned.filter((x) => x.existing).length,
      from: planned.filter((x) => (x.existing || x.row).priceType === 'from').length,
      individual: planned.filter((x) =>
        ['request', 'on-request', 'external'].includes((x.existing || x.row).priceType),
      ).length,
      unapproved: planned.filter((x) => (x.existing || x.row).priceType === 'from' && !x.existing?.approved)
        .length,
      relationships: planned.filter((x) => x.service && x.category).length,
      mediaReuse: assets.filter((x) => x.existing).length,
      mediaCreate: assets.filter((x) => !x.existing).length,
      faqReuse: questions.filter((x) => x.existing).length,
      faqCreate: questions.filter((x) => !x.existing).length,
      seo: settings?._status || 'new',
      calculator: 'По опубликованным позициям',
      pdf: Boolean(settings?.pricePdf?.enabled),
      marker: false,
      missing,
    }
    if (!apply) {
      await payload.db.rollbackTransaction(transactionID)
      return { status: 'dry-run', ...report }
    }
    assert.equal(missing.length, 0, 'Не разрешены обязательные цели: ' + missing.join(', '))
    // Media and its physical file commit independently. Completed uploads survive a later rollback and are reused on retry.
    for (const { block, asset, filename, existing, bytes } of assets) {
      const media =
        existing ||
        (await payload.create({
          collection: 'media',
          depth: 0,
          overwriteExistingFiles: false,
          data: { alt: asset.alt },
          file: { name: filename, data: bytes, size: bytes.length, mimetype: 'image/webp' },
        }))
      assert.equal(media.filename, filename)
      block.image = media.id
      block.alt = asset.alt
    }
    const tariffIds = new Map()
    for (const [i, { row, service, category, existing }] of planned.entries()) {
      let item = existing
      if (item && !item.service) {
        await db.execute(
          sql`UPDATE price_items SET service_id=${service.id} WHERE id=${item.id} AND service_id IS NULL`,
        )
        await db.execute(
          sql`UPDATE _price_items_v SET version_service_id=${service.id} WHERE parent_id=${item.id} AND latest AND version_service_id IS NULL`,
        )
      }
      if (!item) {
        const { slug, ...fields } = row
        const terms =
          specificTerms[slug] ||
          (category.title === 'Услуги морга'
            ? 'Расчёт касается только дополнительных услуг. Перечень уточняется в учреждении.'
            : 'Состав услуги и дополнительные расходы согласуются до оформления.')
        item = await create('price-items', {
          ...fields,
          service: service.id,
          terms,
          approved: false,
          visible: true,
          showOnService: true,
          calculator: true,
          quantityLimit: row.unit === 'км' ? 20000 : row.unit === 'чел.' ? 1000 : 1,
          standalone: initialBundles.has(slug),
          sortOrder: (i + 1) * 10,
          reviewedOn: '2026-11-30T00:00:00.000Z',
          internalSource: 'Первоначальная сетка владельца · docs/prices/MARKET-RESEARCH.md',
          _status: 'published',
        })
      }
      tariffIds.set(row.slug, item.id)
    }
    for (const b of allBlocks)
      if (b.tariffSlug) {
        b.tariff = tariffIds.get(b.tariffSlug)
        delete b.tariffSlug
      }
    layout.find((b) => b.kind === 'list').categories = catalog.map((group, i) => ({
      category: planned.find((p) => p.row.slug === group.services[0].slug).category.id,
      icon: categoryIcons[i],
    }))
    const questionIds = []
    for (const { question, answer, existing } of questions)
      questionIds.push((existing || (await create('faqs', { question, answer, _status: 'published' }))).id)
    layout.find((b) => b.kind === 'faq').questions = questionIds
    if (!settings?.pricesInitialized && !settings?.priceSections?.length) {
      const draft = settings?._status === 'draft'
      const data = {
        route: '/prices',
        priceSections: layout,
        servicePricing,
        pricePdf,
        pricesInitialized: true,
        _status: draft ? 'draft' : 'published',
        ...(!settings?.seoTitle && { seoTitle }),
        ...(!settings?.seoDescription && { seoDescription }),
        ...(!settings && { ogImage: layout.find((s) => s.kind === 'hero').image }),
      }
      if (settings)
        await payload.update({ collection: 'site-seo', id: settings.id, draft, data, req, depth: 0 })
      else await create('site-seo', data)
    }
    await db.execute(
      sql`INSERT INTO payload_kv(key,data) VALUES (${marker},${JSON.stringify({ ...report, marker: true })}::jsonb)`,
    )
    await payload.db.commitTransaction(transactionID)
    return { status: 'applied', ...report, marker: true }
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    throw error
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { apply: { type: 'boolean' }, 'dry-run': { type: 'boolean' } } })
  assert.ok(!(values.apply && values['dry-run']))
  assert.ok(process.env.DATABASE_URL, 'Явно укажите DATABASE_URL целевой базы.')
  process.env.NODE_ENV = 'production'
  const { getPayload } = await import('payload')
  const { default: config } = await import('../../payload.config.ts')
  const payload = await getPayload({ config })
  try {
    console.log(JSON.stringify(await seedPrices(payload, values.apply), null, 2))
    if (values.apply) console.log('Правила совместимости:', await correctCompatibility(payload))
  } catch (error) {
    console.error(error.message, error.data?.errors)
    process.exitCode = 1
  } finally {
    await payload.destroy()
  }
  process.exit(process.exitCode || 0)
}
