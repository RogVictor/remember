// Run from the application root. Without --apply the database transaction is read-only.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import pg from 'pg'

const { values } = parseArgs({ options: {
  'dry-run': { type: 'boolean' }, apply: { type: 'boolean' },
  exclude: { type: 'string', multiple: true, default: [] },
} })
assert.ok(!(values.apply && values['dry-run']), 'Choose one mode')
assert.ok(process.env.DATABASE_URL, 'Set DATABASE_URL for the target CMS')
const bundle = JSON.parse(await readFile('content-import/RitualGroup24-V4-final/import-all.json', 'utf8'))
const blocked = row => row.robots_index === false && row.robots_follow === false
const imported = new Map(bundle.filter(({ page }) =>
  page._status === 'draft' && page.robots.index === false && page.robots.follow === false
).map(({ page, kind }) => [page.slug, { keyword: page.focusKeyword, kind }]))
for (const slug of values.exclude) assert.ok(imported.has(slug), 'Unknown V4 exclusion: ' + slug)

const db = new pg.Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
try {
  await db.query(values.apply ? 'BEGIN' : 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
  if (values.apply) {
    // Keep publication, versions and category membership consistent through both updates.
    await db.query("SET LOCAL lock_timeout = '5s'")
    await db.query('LOCK TABLE pages, _pages_v, services, service_categories IN SHARE ROW EXCLUSIVE MODE')
  }
  const { rows: pages } = await db.query(`
    SELECT p.id, p.slug, p._status, p.robots_index, p.robots_follow, p.canonical_override,
      EXISTS (SELECT 1 FROM service_categories c WHERE c.page_id = p.id AND c.active) AS active_category,
      EXISTS (SELECT 1 FROM service_categories c WHERE c.page_id = p.id AND c.active IS NOT TRUE) AS inactive_category,
      EXISTS (SELECT 1 FROM services s JOIN service_categories c ON c.id = s.service_category_id
              WHERE s.page_id = p.id AND s.slug = p.slug AND s._status = 'published' AND c.active) AS public_service
    FROM pages p WHERE p.slug = ANY($1::text[]) ORDER BY p.slug`, [[...imported.keys()]])
  const { rows: versions } = await db.query(`
    SELECT id, parent_id, version_slug AS slug, version_focus_keyword AS keyword,
      version__status AS status, version_robots_index AS robots_index, version_robots_follow AS robots_follow
    FROM _pages_v WHERE parent_id = ANY($1::int[]) ORDER BY updated_at, id`, [pages.map(p => p.id)])

  const targets = [], skipped = []
  for (const page of pages) {
    const source = imported.get(page.slug)
    const history = versions.filter(v => v.parent_id === page.id)
    const publication = history.findLast(v => v.status === 'published')
    // The importer first creates an empty draft with CMS defaults. The populated
    // draft carries the bundle keyword and flags. Preserve later individual choices.
    const seed = history.findIndex(v => v.slug === page.slug && v.keyword === source.keyword)
    let reason
    if (values.exclude.includes(page.slug)) reason = 'explicit exclusion'
    else if (page._status !== 'published' || !blocked(page)) reason = 'draft or different robots'
    else if (page.canonical_override) reason = 'explicit canonical'
    else if ((!page.active_category && page.inactive_category) ||
      !(source.kind === 'category' ? page.active_category : page.public_service)) reason = 'inactive or unlinked'
    else if (seed < 0 || !publication || publication.slug !== page.slug ||
      !blocked(publication) || history.slice(seed).some(v => !blocked(v)) ||
      history.slice(0, seed).some(v => v.status === 'published')) reason = 'review version history'

    if (reason) skipped.push({ slug: page.slug, reason })
    else targets.push({ slug: page.slug, pageId: page.id, versionId: publication.id,
      pendingDraft: history.at(-1).status === 'draft' })
  }

  if (values.apply && targets.length) {
    // Payload stores the live document and its published version separately.
    // Leave every draft and older revision intact, including pending editor changes.
    for (const [sql, ids] of [
      ['UPDATE pages SET robots_index = true, robots_follow = true WHERE id = ANY($1::int[])', targets.map(t => t.pageId)],
      ['UPDATE _pages_v SET version_robots_index = true, version_robots_follow = true WHERE id = ANY($1::int[])', targets.map(t => t.versionId)],
    ]) assert.equal((await db.query(sql, [ids])).rowCount, targets.length)
  }
  await db.query(values.apply ? 'COMMIT' : 'ROLLBACK')
  console.log(JSON.stringify({ mode: values.apply ? 'apply' : 'dry-run', count: targets.length, targets, skipped }, null, 2))
} catch (error) {
  await db.query('ROLLBACK')
  throw error
} finally {
  await db.end()
}
