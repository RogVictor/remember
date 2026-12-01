import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'

const groups = [
  {
    title: 'Религиозный формат похорон',
    reason: 'В одном расчёте можно выбрать один основной религиозный формат.',
    note: 'Правило касается основных форматов. Отдельные обряды можно добавлять к расчёту.',
    slugs: ['pravoslavnye-pohorony', 'musulmanskie-pohorony', 'iudeiskie-pohorony', 'katolicheskie-pohorony'],
  },
  {
    title: 'Способ погребения',
    reason: 'В одном расчёте можно выбрать один основной способ погребения.',
    note: 'Группа объединяет захоронение тела и кремацию. Захоронение урны можно выбрать вместе с кремацией.',
    slugs: ['organizaciya-zahoroneniya', 'organizaciya-kremacii'],
  },
]
export const initialBundles = new Set([
  'pohorony-pod-klyuch',
  'socialnye-pohorony',
  'voennye-pohorony',
  ...groups[0].slugs,
])
const marker = 'ritualgroup24.prices.compatibility.v1'
const source = 'Первоначальная сетка владельца · docs/prices/MARKET-RESEARCH.md'

// Only touch compatibility fields. Editing a whole SiteSeo document could publish unrelated drafts.
export async function correctCompatibility(payload) {
  const tx = await payload.db.beginTransaction()
  const db = payload.db.sessions[tx].db
  try {
    await db.execute(sql`SELECT pg_advisory_xact_lock(30112026, 25)`)
    if ((await db.execute(sql`SELECT 1 FROM payload_kv WHERE key = ${marker}`)).rows.length) {
      await payload.db.commitTransaction(tx)
      return 'already-applied'
    }
    const [settings] = (await db.execute(sql`SELECT id FROM site_seo WHERE route='/prices' FOR UPDATE`)).rows
    assert.ok(settings, 'Не найдены настройки /prices')
    const versions = (
      await db.execute(sql`SELECT id FROM _site_seo_v WHERE parent_id=${settings.id}
      AND (latest OR id=(SELECT id FROM _site_seo_v WHERE parent_id=${settings.id}
      AND version__status='published' ORDER BY updated_at DESC, id DESC LIMIT 1)) FOR UPDATE`)
    ).rows
    for (const group of groups) {
      const ids = []
      for (const slug of group.slugs) {
        const matches = (
          await db.execute(sql`SELECT i.id FROM price_items i JOIN services s ON s.id=i.service_id
          LEFT JOIN pages p ON p.id=s.page_id WHERE s.slug=${slug} OR p.slug=${slug}`)
        ).rows
        assert.equal(matches.length, 1, 'Проверьте связь услуги с тарифом: ' + slug)
        ids.push(matches[0].id)
      }
      const uuid = randomBytes(12).toString('hex')
      for (const [parent, version] of [[settings.id, false], ...versions.map((v) => [v.id, true])]) {
        const table = sql.identifier(
          version ? '_site_seo_v_version_compatibility_groups' : 'site_seo_compatibility_groups',
        )
        const rels = sql.identifier(version ? '_site_seo_v_rels' : 'site_seo_rels')
        const existing = (
          await db.execute(sql`SELECT title, _order FROM ${table} WHERE _parent_id=${parent}`)
        ).rows
        if (existing.some((row) => row.title === group.title)) continue
        const index = Math.max(0, ...existing.map((row) => row._order))
        await db.execute(sql`INSERT INTO ${table} (_parent_id,_order,${sql.identifier(version ? '_uuid' : 'id')},title,note,reason)
          VALUES (${parent},${index + 1},${uuid},${group.title},${group.note},${group.reason})`)
        const path = (version ? 'version.' : '') + 'compatibilityGroups.' + index + '.members'
        for (const [i, id] of ids.entries()) {
          await db.execute(sql`INSERT INTO ${rels} (parent_id,path,"order",price_items_id)
            VALUES (${parent},${path},${i + 1},${id})`)
        }
      }
    }
    // These three seed rows inherited the old category-wide standalone flag.
    const correction = sql`SELECT id FROM services WHERE slug IN ('organizaciya-zahoroneniya','organizaciya-kremacii','prizhiznennyi-dogovor')`
    await db.execute(sql`UPDATE price_items SET standalone=false WHERE standalone AND internal_source=${source}
      AND service_id IN (${correction})`)
    await db.execute(sql`UPDATE _price_items_v SET version_standalone=false WHERE latest AND version_standalone
      AND version_internal_source=${source} AND version_service_id IN (${correction})`)
    await db.execute(sql`INSERT INTO payload_kv(key,data) VALUES (${marker}, 'true'::jsonb)`)
    await payload.db.commitTransaction(tx)
    return 'applied'
  } catch (error) {
    await payload.db.rollbackTransaction(tx)
    throw error
  }
}
