import type { MetadataRoute } from 'next'
import { offerIndex, offerPath } from '../src/funeral/data'
import { catalogData } from '../src/products/data'
import { categoryPath, productPath } from '../src/products/model'
import { getCompanySettings, getInactiveLandingIds, getPublicSeoEntries } from '../src/lib/cms'
import { indexingEnabled, siteOrigin } from '../src/seo/config'
import { canonicalURL } from '../src/seo/model'
import { landingPath, staticRoutes } from '../src/seo/routes'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.SEO_INDEXING_ENABLED !== 'true' || !indexingEnabled((await getCompanySettings()).allowIndexing)) return []
  const origin = siteOrigin()
  const [{ pages, sections }, inactive, catalog] = await Promise.all([getPublicSeoEntries(), getInactiveLandingIds(), catalogData()])
  const publishedSections = new Map(sections.map(section => [section.route, section]))
  const entries = [
    ...catalog.categories.map(c => ({path: categoryPath(c.slug), fields: {updatedAt:c.updatedAt, robots:publishedSections.get('/products')?.robots, canonicalOverride:undefined}})),
    ...catalog.items.map(p => ({path: productPath(p.slug), fields: {updatedAt:p.updatedAt, robots:publishedSections.get('/products')?.robots, canonicalOverride:undefined}})),
    ...(await offerIndex()).map(o=>({path:offerPath(o),fields:{updatedAt:o.updatedAt,robots:undefined,canonicalOverride:undefined}})),
    ...Object.keys(staticRoutes).filter(path => path !== '/legal').filter(path => (path !== '/about' && path !== '/info') || publishedSections.has(path))
      .map(path => ({ path, fields: publishedSections.get(path as keyof typeof staticRoutes) })),
    ...pages.filter(page => !inactive.has(page.id)).map(page => ({ path: landingPath(page.slug), fields: page })),
  ]
  return entries.flatMap(({ path, fields }) => {
    if (!path || fields?.robots?.index === false) return []
    const url = canonicalURL(origin, path)
    if (canonicalURL(origin, path, fields?.canonicalOverride) !== url) return []
    return [{ url, lastModified: fields?.updatedAt }]
  })
}
