import { sql, type MigrateUpArgs } from '@payloadcms/db-postgres'
import packages from './offers.json' with { type: 'json' }

const expenses = 'Стоимость комплексов указана «от». Тарифы кладбища, крематория и морга, предоставление места, копка могилы и другие расходы сторонних организаций уточняются отдельно и не включены в стоимость, если не согласованы явно.'

// Both the public record and the latest editor version need the initial cards.
// Keep pre-existing content, publication status and historical revisions intact.
export async function seedFuneralPackages(db: MigrateUpArgs['db']) {
  await db.execute(sql`
    WITH added AS (
      INSERT INTO site_seo (route, _status) VALUES ('/funeral', 'published')
      ON CONFLICT (route) DO NOTHING RETURNING id, created_at, updated_at
    )
    INSERT INTO _site_seo_v (parent_id, version_route, version__status,
      version_created_at, version_updated_at, latest)
    SELECT id, '/funeral', 'published', created_at, updated_at, true FROM added
  `)
  const rows = sql`jsonb_array_elements(${JSON.stringify(packages)}::jsonb)
    WITH ORDINALITY AS item(card, position)`
  // Stable Payload row ids keep the draft and published arrays aligned.
  const rowId = sql`substr(md5('funeral-package-' || position::text), 1, 24)`
  const fields = sql`card->>'title', card->>'description', (card->>'amount')::numeric,
    card->>'included', card->>'optional', (card->>'recommended')::boolean, true`
  await db.execute(sql`
    WITH initialized AS (
      UPDATE site_seo s SET funeral_expenses = ${expenses}
      WHERE route = '/funeral' AND funeral_expenses IS NULL
        AND NOT EXISTS (SELECT 1 FROM site_seo_funeral_packages p WHERE p._parent_id = s.id)
      RETURNING id
    )
    INSERT INTO site_seo_funeral_packages (_parent_id, _order, id, format, title,
      description, amount, included, optional, recommended, visible)
    SELECT initialized.id, position, ${rowId}, (card->>'format')::enum_site_seo_funeral_packages_format,
      ${fields} FROM initialized CROSS JOIN ${rows}
  `)
  await db.execute(sql`
    WITH initialized AS (
      UPDATE _site_seo_v v SET version_funeral_expenses = ${expenses}
      WHERE version_route = '/funeral' AND latest AND version_funeral_expenses IS NULL
        AND NOT EXISTS (SELECT 1 FROM _site_seo_v_version_funeral_packages p WHERE p._parent_id = v.id)
      RETURNING id
    )
    INSERT INTO _site_seo_v_version_funeral_packages (_parent_id, _order, _uuid, format, title,
      description, amount, included, optional, recommended, visible)
    SELECT initialized.id, position, ${rowId}, (card->>'format')::enum__site_seo_v_version_funeral_packages_format,
      ${fields} FROM initialized CROSS JOIN ${rows}
  `)
}
