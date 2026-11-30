import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { sql } from '@payloadcms/db-postgres'
import { routeHref } from '../../src/info/targets.ts'

const initial = JSON.parse(await readFile(new URL('./content.json', import.meta.url), 'utf8'))
const marker = 'ritualgroup24.info.seed.v1'
const published = { _status: { equals: 'published' } }
const faqTitles = ['Какие документы могут понадобиться?', 'Можно ли выбрать только отдельные услуги?', 'Как узнать итоговую стоимость?', 'Можно ли обратиться ночью?']

export async function seedInfo(payload, apply = false) {
  const transactionID = await payload.db.beginTransaction()
  assert.ok(transactionID)
  const req = { transactionID }
  const db = payload.db.sessions[transactionID].db
  const find = async (collection, where, options = {}) => (await payload.find({
    collection, where, depth: 0, pagination: false, req, ...options,
  })).docs
  const create = (collection, data) => payload.create({ collection, data, req, depth: 0 })
  try {
    await db.execute(sql`SELECT pg_advisory_xact_lock(30112026, 24)`)
    await db.execute(sql`SELECT id FROM site_seo WHERE route = '/info' FOR UPDATE`)
    const route = { route: { equals: '/info' } }
    const live = (await find('site-seo', route))[0]
    const settings = (await find('site-seo', route, { draft: true }))[0] || live
    const initialized = (await db.execute(sql`SELECT id FROM payload_kv WHERE key = ${marker}`)).rows.length
    if (initialized || live?.infoInitialized || settings?.infoInitialized || settings?.infoSections?.length) {
      await payload.db.rollbackTransaction(transactionID)
      return { status: 'already-initialized', id: settings?.id }
    }

    const slugs = initial.categories.flatMap(group => group.cards.map(card => card.slug))
    // These lookups share a PostgreSQL transaction and its single connection.
    const pages = await find('pages', { ...published, slug: { in: slugs } }, { select: { slug: true }, overrideAccess: false })
    const services = await find('services', published, { select: { slug: true, page: true }, overrideAccess: false })
    const categories = await find('service-categories', { active: { equals: true } }, { select: { page: true }, overrideAccess: false })
    const cards = await find('info-articles', {})
    const drafts = await find('info-articles', {}, { draft: true })
    const topics = await find('info-categories', {}, { draft: true })
    const questions = await find('faqs', published, { overrideAccess: false })
    const entries = []
    const materialIds = new Map()
    for (const [i, group] of initial.categories.entries()) {
      const { cards: planned, ...fields } = group
      let topic = topics.find(t => t.slug === group.slug)
      if (!topic && apply) topic = await create('info-categories', { ...fields, sortOrder: (i + 1) * 10, _status: 'published' })
      for (const [j, item] of planned.entries()) {
        const { slug, targetType, ...copy } = item
        const page = pages.find(p => p.slug === slug)
        let value
        if (targetType === 'route') value = routeHref('/' + slug)
        else if (targetType === 'page') value = page?.id
        else if (page) {
          const owners = (targetType === 'service' ? services : categories).filter(row => row.page === page.id)
          if (owners.length === 1) value = owners[0].id
        }
        if (!value) {
          entries.push({ slug, status: 'skipped', reason: 'Нет опубликованной цели с однозначной связью с посадочной.' })
          continue
        }
        const matches = row => ((row.targetType || 'page') === targetType && row[targetType] === value && !row.format && !row.situation && !row.heading)
          || (page && (row.targetType || 'page') === 'page' && row.page === page.id)
        const existing = cards.find(matches) || drafts.find(matches)
        if (existing) {
          // Assign only the new association. A pending draft must never be published
          // as a side effect of filing its published legacy card.
          if (apply && !existing.category && existing._status === 'published') {
            await db.execute(sql`UPDATE info_articles SET category_id = ${topic.id} WHERE id = ${existing.id} AND category_id IS NULL`)
            await db.execute(sql`UPDATE _info_articles_v SET version_category_id = ${topic.id}
              WHERE parent_id = ${existing.id} AND latest AND version_category_id IS NULL`)
          }
          materialIds.set(slug, existing.id)
          entries.push({ slug, status: 'reused', id: existing.id })
        } else {
          const doc = apply && await create('info-articles', { ...copy, targetType, [targetType]: value, category: topic.id,
            icon: group.icon, sortOrder: (j + 1) * 10, _status: 'published' })
          if (doc) materialIds.set(slug, doc.id)
          entries.push({ slug, status: apply ? 'created' : 'planned' })
        }
      }
    }
    const sections = structuredClone(initial.sections)
    const faq = sections.find(b => b.blockType === 'infoFaq')
    faq.questions = faqTitles.flatMap(question => {
      const found = questions.find(q => q.question.trim() === question)
      return found ? [{ faq: found.id, material: question === faqTitles[0] ? materialIds.get('kakie-dokumenti-mogut-ponadobitsy') : null }] : []
    })
    const missingFaq = faqTitles.filter(question => !questions.some(q => q.question.trim() === question))
    if (!apply) {
      await payload.db.rollbackTransaction(transactionID)
      return { status: 'dry-run', settingsStatus: settings?._status || 'new', entries, missingFaq }
    }
    const draft = settings?._status === 'draft'
    const data = { infoSections: sections, infoInitialized: true, _status: draft ? 'draft' : 'published' }
    const result = settings ? await payload.update({ collection: 'site-seo', id: settings.id, req, depth: 0, draft, data })
      : await create('site-seo', { ...data, route: '/info', seoTitle: initial.seoTitle, seoDescription: initial.seoDescription })
    await db.execute(sql`INSERT INTO payload_kv(key, data) VALUES (${marker}, 'true'::jsonb)`)
    await payload.db.commitTransaction(transactionID)
    return { status: result._status, id: result.id, entries, missingFaq }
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
  try { console.log(JSON.stringify(await seedInfo(payload, values.apply), null, 2)) }
  catch (error) { console.error(error); process.exitCode = 1 }
  finally { await payload.destroy() }
  process.exit(process.exitCode || 0)
}
