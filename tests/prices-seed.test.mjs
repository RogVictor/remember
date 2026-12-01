import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'
import { migrations } from '../migrations/index.ts'
import { correctCompatibility } from '../scripts/prices/compatibility.mjs'
import { seedPrices } from '../scripts/prices/seed.mjs'

test('миграция с прежним прайсом, атомарное наполнение и сохранение редакторских данных', async (t) => {
  const uri = new URL(process.env.PRICES_TEST_DATABASE_URL)
  assert.ok(
    ['localhost', '127.0.0.1'].includes(uri.hostname) &&
      /^\/remember_prices_seed_test(?:_\w+)?$/.test(uri.pathname),
  )
  const media = await mkdtemp(path.join(tmpdir(), 'remember-prices-seed-media-'))
  Object.assign(process.env, {
    DATABASE_URL: uri.href,
    NODE_ENV: 'production',
    PAYLOAD_MEDIA_DIR: media,
    SITE_URL: 'https://example.test',
    PAYLOAD_SECRET: 'isolated-prices-seed-integration-test-only',
  })
  const { default: config } = await import('../payload.config.ts')
  const p = await getPayload({ config })
  t.after(() => p.destroy())
  const db = p.db.drizzle
  assert.equal(
    (await db.execute(sql`SELECT to_regclass('public.pages') AS name`)).rows[0].name,
    null,
    'Требуется новая пустая тестовая БД',
  )
  const before = migrations.findIndex((m) => m.name.endsWith('_prices'))
  assert.ok(before > 0)
  await p.db.migrate({ migrations: migrations.slice(0, before) })
  await db.execute(sql`INSERT INTO price_items(title,price_type,_status) VALUES ('Кремация','on-request','published');
    INSERT INTO _price_items_v(parent_id,version_title,version_price_type,version__status,latest)
      SELECT id,'Ожидает согласования','on-request','draft',true FROM price_items;`)
  await p.db.migrate({ migrations })
  const missing = await seedPrices(p)
  assert.equal(missing.services, 0)
  assert.equal(missing.missing.length > 0, true)
  await assert.rejects(() => seedPrices(p, true), /Не разрешены/)
  assert.equal(await p.kv.has('ritualgroup24.prices.seed.v1'), false)
  const create = (collection, data) =>
    p.create({ collection, depth: 0, data: { ...data, _status: 'published' } })
  const catalog = JSON.parse(
    await readFile(new URL('../content-import/RitualGroup24-V4-final/service-catalog.json', import.meta.url)),
  )
  for (const group of catalog) {
    const page = await create('pages', { slug: group.categorySlug, title: group.category })
    const category = await create('service-categories', {
      title: group.category,
      page: page.id,
      active: true,
    })
    for (const { slug, title } of group.services) {
      const page = await create('pages', { slug, title })
      await create('services', { slug, title, page: page.id, serviceCategory: category.id })
    }
  }
  await create('faqs', {
    question: 'Как узнать итоговую стоимость?',
    answer: 'Существующий редакторский ответ.',
  })
  const dry = await seedPrices(p)
  assert.deepEqual(
    [dry.create, dry.from, dry.individual, dry.categories, dry.mediaCreate, dry.faqReuse],
    [44, 26, 18, 10, 8, 1],
  )
  assert.equal((await p.count({ collection: 'price-items' })).totalDocs, 1)
  const results = await Promise.all([seedPrices(p, true), seedPrices(p, true)])
  assert.deepEqual(results.map((r) => r.status).sort(), ['already-initialized', 'applied'])
  assert.equal(await correctCompatibility(p), 'applied')
  const settings = (
    await p.find({ collection: 'site-seo', where: { route: { equals: '/prices' } }, depth: 0 })
  ).docs[0]
  const groups = settings.compatibilityGroups
  assert.deepEqual(
    groups.map((group) => group.members.length),
    [4, 2],
  )
  assert.deepEqual(
    (await p.findByID({ collection: 'site-seo', id: settings.id, draft: true, depth: 0 }))
      .compatibilityGroups,
    groups,
  )
  await p.update({
    collection: 'site-seo',
    id: settings.id,
    data: {
      compatibilityGroups: groups.map((group) => ({ ...group, active: false })),
      _status: 'published',
    },
  })
  assert.equal(await correctCompatibility(p), 'already-applied')
  assert.ok(
    (await p.findByID({ collection: 'site-seo', id: settings.id, depth: 0 })).compatibilityGroups.every(
      (group) => !group.active,
    ),
  )
  const legacy = (
    await p.find({ collection: 'price-items', where: { title: { equals: 'Кремация' } }, depth: 0 })
  ).docs[0]
  assert.equal(legacy.visible, true)
  assert.equal(
    (await p.findByID({ collection: 'price-items', id: legacy.id, draft: true })).title,
    'Ожидает согласования',
  )
  const item = (
    await p.find({ collection: 'price-items', where: { priceType: { equals: 'from' } }, depth: 0 })
  ).docs[0]
  await p.update({ collection: 'price-items', id: item.id, data: { priceMin: 12345, approved: true } })
  assert.equal((await seedPrices(p, true)).status, 'already-initialized')
  const saved = await p.findByID({ collection: 'price-items', id: item.id, depth: 0 })
  assert.equal(saved.priceMin, 12345)
  assert.equal(saved.approved, true)
  assert.deepEqual(
    await Promise.all(
      ['services', 'pages', 'media', 'price-items', 'faqs'].map(
        async (collection) => (await p.count({ collection })).totalDocs,
      ),
    ),
    [44, 54, 8, 45, 5],
  )
})
