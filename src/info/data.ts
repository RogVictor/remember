import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_noStore as noStore } from 'next/cache'
import { getInactiveLandingIds, getServiceCatalog, media } from '../lib/cms'
import { articleSections } from '../lib/article-sections'
import { canonicalURL } from '../seo/model'
import { siteOrigin } from '../seo/config'
import { landingPath, staticRoutes } from '../seo/routes'
import { idOf, materialKey, resolveTarget, type Target, type TargetIndex } from './targets'
import type { InfoArticle, InfoCategory, Page, SiteSeo } from '../../payload-types'

const published = { _status: { equals: 'published' } } as const
const publicRead = { draft: false, depth: 0, overrideAccess: false, pagination: false } as const
export async function targetIndex(targets: Target[]): Promise<TargetIndex> {
  noStore()
  const payload = await getPayload({ config })
  const ids = (key: keyof Target) => targets.flatMap(t => idOf(t[key]) ?? [])
  const serviceIds = ids('service'), categoryIds = ids('serviceCategory')
  const [catalog, services, categories, products, sections, inactive] = await Promise.all([
    getServiceCatalog(),
    serviceIds.length ? payload.find({ ...publicRead, collection: 'services', select: { page: true },
      where: { ...published, id: { in: serviceIds } } }) : { docs: [] },
    categoryIds.length ? payload.find({ ...publicRead, collection: 'service-categories', select: { page: true },
      where: { active: { equals: true }, id: { in: categoryIds } } }) : { docs: [] },
    ids('product').length ? payload.find({ ...publicRead, collection: 'products', select: { id: true, available: true, isAvailable: true },
      where: { ...published, id: { in: ids('product') } } }) : { docs: [] },
    payload.find({ ...publicRead, collection: 'site-seo', select: { route: true, canonicalOverride: true }, where: published }),
    getInactiveLandingIds(),
  ])
  const paths = new Set([...services.docs.map(s => catalog.serviceLinks.get(s.id)), ...categories.docs.map(c => catalog.categoryLinks.get(c.id))])
  const slugs = [...paths].flatMap(path => path && landingPath(path.slice(1)) ? path.slice(1) : [])
  const pageIds = ids('page')
  const { docs } = pageIds.length || slugs.length ? await payload.find({ ...publicRead, collection: 'pages',
    select: { slug: true, canonicalOverride: true, editorial: true, editorialReviewedOn: true },
    where: { ...published, or: [{ id: { in: pageIds } }, { slug: { in: slugs } }] } }) : { docs: [] }
  const pages = new Map<number, string>()
  const reviewed = new Map<number, string>()
  const canonicals = new Map(Object.keys(staticRoutes).map(path => [path, canonicalURL(siteOrigin(), path)]))
  for (const row of sections.docs as Pick<SiteSeo, 'route' | 'canonicalOverride'>[]) canonicals.set(row.route, canonicalURL(siteOrigin(), row.route, row.canonicalOverride))
  for (const page of docs as Pick<Page, 'id' | 'slug' | 'canonicalOverride' | 'editorial' | 'editorialReviewedOn'>[]) {
    const path = landingPath(page.slug)
    if (!path || inactive.has(page.id)) continue
    pages.set(page.id, path)
    if (page.editorial && page.editorialReviewedOn) reviewed.set(page.id, page.editorialReviewedOn)
    canonicals.set(path, canonicalURL(siteOrigin(), path, page.canonicalOverride))
  }
  function verifiedLinks(rows: { id: number | string; page?: unknown }[], links: ReadonlyMap<string | number, string>) {
    const result = new Map<number, string>()
    for (const row of rows) {
      const path = links.get(row.id)
      const page = idOf(row.page)
      if (typeof row.id === 'number' && path && landingPath(path.slice(1)) && canonicals.has(path) && (!page || pages.get(page) === path)) result.set(row.id, path)
    }
    return result
  }
  const serviceLinks = verifiedLinks(services.docs, catalog.serviceLinks)
  const categoryLinks = verifiedLinks(categories.docs, catalog.categoryLinks)
  const headings: TargetIndex['headings'] = new Map()
  const renderedCategories = new Set(catalog.groups.map(group => group.categoryId))
  const wanted = targets.filter(t => t.heading).flatMap(t => {
    const category = idOf(t.serviceCategory)
    const path = category && renderedCategories.has(category) ? categoryLinks.get(category) : serviceLinks.get(idOf(t.service)!)
    return path ? [path.slice(1)] : []
  })
  if (wanted.length) {
    const contents = await payload.find({ ...publicRead, collection: 'pages', select: { slug: true, content: true },
      where: { ...published, slug: { in: wanted } } })
    for (const page of contents.docs as Pick<Page, 'slug' | 'content'>[]) headings.set('/' + page.slug, articleSections(page.content?.root.children ?? []).filter(s => s.id))
  }
  return { pages, reviewed, serviceLinks, categoryLinks, headings, canonicals, about: sections.docs.some(s => s.route === '/about'),
    products: new Set(products.docs.filter(p => p.isAvailable ?? p.available !== false).map(p => Number(p.id))) }
}

function cardData(row: InfoArticle, href: string, reviewedOn?: string) {
  return { id: row.id, title: row.title, summary: row.summary, synonyms: row.synonyms, icon: row.icon, image: media(row.image),
    alt: row.alt, href, reviewedOn }
}
export type PublicCard = ReturnType<typeof cardData>
export type Topic = Pick<InfoCategory, 'id' | 'title' | 'description' | 'icon' | 'alt'> & { image: ReturnType<typeof media>; cards: PublicCard[] }

export async function getMaterials() {
  noStore()
  const payload = await getPayload({ config })
  const options = { ...publicRead, depth: 1, where: published, sort: ['sortOrder', 'id'] }
  const [cards, categories] = await Promise.all([
    payload.find({ ...options, collection: 'info-articles', populate: { pages: { slug: true, _status: true } } }),
    payload.find({ ...options, collection: 'info-categories' }),
  ])
  // Preserve editorial order inside each priority, including records predating the flag.
  const rows = (cards.docs as InfoArticle[]).sort((a, b) => Number(b.featured === true) - Number(a.featured === true))
  const index = await targetIndex(rows)
  const articles: PublicCard[] = []
  const topics = new Map<number, Topic>((categories.docs as InfoCategory[]).map(row => [row.id, { id: row.id, title: row.title, description: row.description,
    icon: row.icon, image: media(row.image), alt: row.alt, cards: [] }]))
  const byId = new Map<number, PublicCard>()
  const seen = new Set<string>()
  for (const row of rows) {
    const href = resolveTarget(row, index)
    const category = idOf(row.category)
    const list = category ? topics.get(category)?.cards : (row.targetType ?? 'page') === 'page' ? articles : undefined
    if (!href || !list || !row.title?.trim() || row.visible === false) continue
    const key = [category, materialKey(href, index)].join('|')
    const card = cardData(row, href, index.reviewed.get(idOf(row.page)!))
    byId.set(row.id, card)
    if (seen.has(key)) continue
    seen.add(key)
    list.push(card)
  }
  return { articles, topics: [...topics.values()].filter(row => row.cards.length), byId }
}
