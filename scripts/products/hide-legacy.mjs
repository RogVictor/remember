import assert from 'node:assert/strict'
import { sql } from '@payloadcms/db-postgres'
import redirects from './legacy-redirects.json' with { type: 'json' }

const [mode = '--dry-run', ...extra] = process.argv.slice(2)
assert.ok(!extra.length && ['--apply', '--dry-run'].includes(mode), 'Используйте --dry-run или --apply.')
assert.ok(process.env.DATABASE_URL, 'Укажите DATABASE_URL целевой базы.')
process.env.PAYLOAD_DISABLE_SCHEMA_PUSH = '1'
const { getPayload } = await import('payload')
const { default: config } = await import('../../payload.config.ts')
const payload = await getPayload({ config })

// Compare both editorial views after saving, including all product data and array IDs.
function content({ updatedAt, isAvailable, ...fields }) {
  return fields
}

async function run() {
  const apply = mode === '--apply'
  const transactionID = await payload.db.beginTransaction()
  assert.ok(transactionID)
  const req = { transactionID }
  const db = payload.db.sessions[transactionID].db
  const opts = { collection: 'products', req, depth: 0, showHiddenFields: true }
  const where = { slug: { in: Object.keys(redirects) } }
  try {
    if (apply) {
      await db.execute(sql`LOCK TABLE products, _products_v, product_categories IN SHARE ROW EXCLUSIVE MODE`)
    } else {
      await db.execute(sql`SET TRANSACTION READ ONLY`)
    }
    const categories = await payload.find({ collection: 'product-categories', req, overrideAccess: false,
      where: { slug: { in: Object.values(redirects) } }, pagination: false, depth: 0, select: { slug: true } })
    const { docs } = await payload.find({ ...opts, where, pagination: false, draft: false })
    const report = Object.entries(redirects).map(([slug, category]) => {
      const doc = docs.find(row => row.slug === slug)
      return { slug, id: doc?.id, title: doc?.title, status: doc?._status, isAvailable: doc?.isAvailable,
        available: doc?.available, category, targetPublished: categories.docs.some(row => row.slug === category) }
    })
    console.table(report)
    assert.ok(report.every(row => row.targetPublished), 'Целевая категория недоступна.')
    assert.ok(report.every(row => row.status === 'published'), 'Ожидались шесть опубликованных карточек.')
    assert.ok(docs.every(doc => !doc.productCategory), 'У старой карточки появилась категория.')
    let changed = 0
    if (apply) {
      for (const live of docs) {
        const byID = { ...opts, id: live.id }
        const latest = await payload.findByID({ ...byID, draft: true })
        const pending = latest._status === 'draft'
        const publish = live.isAvailable !== false
        const saveDraft = pending && (publish || latest.isAvailable !== false)
        if (!publish && !saveDraft) continue
        const max = payload.collections.products.config.versions.maxPerDoc
        const history = await payload.countVersions({ ...opts, where: { parent: { equals: live.id } } })
        assert.ok(!max || history.totalDocs + Number(publish) + Number(saveDraft) <= max,
          'Сохранение вытеснит старую версию товара ' + live.slug)
        if (publish) await payload.update({ ...byID, draft: false,
          data: { ...(pending ? live : {}), isAvailable: false, _status: 'published' } })
        if (saveDraft) await payload.update({ ...byID, draft: true,
          data: { ...latest, isAvailable: false, _status: 'draft' } })
        for (const [draft, before] of [[false, live], [true, latest]]) {
          const after = await payload.findByID({ ...byID, draft })
          assert.equal(after.isAvailable, false)
          assert.deepEqual(content(after), content(before))
        }
        changed++
      }
      const visible = await payload.count({ ...opts, where, overrideAccess: false })
      assert.equal(visible.totalDocs, 0, 'Старые карточки ещё видны в каталоге.')
    }
    await payload.db.commitTransaction(transactionID)
    console.log('Изменено товаров: ' + changed)
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID)
    throw error
  }
}

try {
  await run()
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  await payload.destroy()
}
process.exit(process.exitCode || 0)
