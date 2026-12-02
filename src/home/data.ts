import 'server-only'
import config from '@payload-config'
import { getPayload } from 'payload'
import type { InfoArticle, Faq, ProductCategory, SiteSeo } from '../../payload-types'
import { getServiceCatalog, media, relationshipID } from '../lib/cms'
import { categoryCover } from '../products/data'
import { categoryPath } from '../products/model'
import { catalogWhere } from '../products/snapshot'
import { targetIndex } from '../info/data'
import { resolveTarget } from '../info/targets'
import { formatTariff, isMarket } from '../prices/model'
import { getTariffs } from '../prices/data'

const serviceSlugs = [
  'vyzov-ritualnogo-agenta',
  'organizaciya-zahoroneniya',
  'organizaciya-kremacii',
  'zakaz-katafalka',
  'oformlenie-dokumentov-dlya-pohoron',
  'traurnyi-zal',
  'perevozka-umershego',
  'soprovozhdenie-pohoron',
]
const categorySlugs = [
  'groby',
  'venki',
  'traurnye-korziny',
  'kresty-na-mogilu',
  'ritualnyj-tekstil',
  'urny-dlya-praha',
]
const ids = (rows?: unknown[] | null) => (rows ?? []).map(relationshipID).filter((id) => id !== null)
function selected<T extends { id: string | number }>(rows: T[], picks: unknown[] | null | undefined) {
  const byId = new Map(rows.map((row) => [row.id, row]))
  return picks?.length ? ids(picks).flatMap((id) => byId.get(id) ?? []) : rows
}
export async function homeServices(picks: SiteSeo['homeServices'], unified: boolean) {
  const catalog = await getServiceCatalog()
  const rows = catalog.groups.flatMap((group) =>
    group.services.flatMap((service) => {
      const href = catalog.serviceLinks.get(service.id)
      if (!href || (service.serviceCategoryId && group.categoryId == null)) return []
      const label =
        !unified && service.priceType === 'fixed' && service.price != null
          ? service.price.toLocaleString('ru-RU') + ' ₽'
          : !unified && service.priceType === 'range' && service.priceMin != null
            ? 'от ' + service.priceMin.toLocaleString('ru-RU') + ' ₽'
            : 'По запросу'
      return [
        {
          id: service.id,
          href,
          title: service.title,
          summary: (service.summary || service.description || '').slice(0, 240),
          image: service.image ?? group.image,
          label,
        },
      ]
    }),
  )
  const preferred = serviceSlugs.flatMap((slug) => rows.find((row) => row.href === '/' + slug) ?? [])
  const cards = selected(picks?.length ? rows : [...new Set([...preferred, ...rows])], picks).slice(0, 8)
  if (!unified || !cards.length) return cards
  const tariffs = await getTariffs(cards.map((card) => Number(card.id)))
  return cards.map((card) => {
    const tariff = tariffs.find((row) => row.service === Number(card.id) && row.showOnService)
    if (!tariff) return card
    const unit = ['from', 'fixed', 'range'].includes(tariff.priceType) ? ' / ' + tariff.unit : ''
    return { ...card, label: formatTariff(tariff) + unit + (isMarket(tariff) ? ' · рыночный ориентир' : '') }
  })
}
export async function homeCategories(picks: SiteSeo['homeCategories']) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'product-categories',
    depth: 1,
    limit: 6,
    overrideAccess: false,
    draft: false,
    where: picks?.length
      ? { id: { in: ids(picks) } }
      : { or: [{ seedKey: { in: categorySlugs } }, { slug: { in: categorySlugs } }] },
    select: { title: true, slug: true, image: true, seedKey: true },
  })
  const rows = docs as ProductCategory[]
  const categories = picks?.length
    ? selected(rows, picks)
    : categorySlugs.flatMap((slug) => rows.find((row) => row.seedKey === slug || row.slug === slug) ?? [])
  return Promise.all(
    categories.slice(0, 6).map(async (row) => {
      const { totalDocs } = await payload.count({
        collection: 'products',
        overrideAccess: false,
        where: {
          and: [catalogWhere([row.id]), { productCategory: { equals: row.id } }],
        },
      })
      return {
        id: row.id,
        title: row.title,
        href: categoryPath(row.slug),
        image: categoryCover(row),
        count: totalDocs,
      }
    }),
  )
}
export async function homeMaterials(picks: SiteSeo['homeMaterials']) {
  const payload = await getPayload({ config })
  const { docs: categories } = await payload.find({
    collection: 'info-categories',
    depth: 0,
    overrideAccess: false,
    pagination: false,
    select: { id: true },
  })
  const { docs } = await payload.find({
    collection: 'info-articles',
    overrideAccess: false,
    draft: false,
    depth: 1,
    limit: picks?.length ? 4 : 12,
    sort: ['-featured', 'sortOrder', 'id'],
    where: {
      _status: { equals: 'published' },
      visible: { not_equals: false },
      or: [
        { category: { in: categories.map((c) => c.id) } },
        {
          and: [
            { category: { exists: false } },
            { or: [{ targetType: { equals: 'page' } }, { targetType: { exists: false } }] },
          ],
        },
      ],
      ...(picks?.length && { id: { in: ids(picks) } }),
    },
    populate: { pages: { id: true } },
  })
  const rows = selected(docs as InfoArticle[], picks)
  const index = await targetIndex(rows)
  const seen = new Set<string>()
  return rows
    .flatMap((row) => {
      const href = resolveTarget(row, index)
      if (!href || seen.has(href)) return []
      seen.add(href)
      return [
        { id: row.id, href, title: row.title, summary: row.summary, image: media(row.image), icon: row.icon },
      ]
    })
    .slice(0, 4)
}
export async function homeQuestions(picks: SiteSeo['homeQuestions']) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'faqs',
    depth: 0,
    overrideAccess: false,
    draft: false,
    limit: picks?.length || 3,
    sort: ['sortOrder', 'id'],
    where: { _status: { equals: 'published' }, ...(picks?.length && { id: { in: ids(picks) } }) },
    select: { question: true, answer: true, sortOrder: true },
  })
  return selected(docs as Faq[], picks).map((q) => ({
    id: q.id,
    question: q.question,
    answer: q.answer,
    sortOrder: q.sortOrder || 0,
  }))
}
