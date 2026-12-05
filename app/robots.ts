import { getCompanySettings } from '../src/lib/cms'
import type { MetadataRoute } from 'next'
import { indexingEnabled, siteOrigin } from '../src/seo/config'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const allow = ['/api/media/file/', '/_next/image', '/_next/static/', '/products/*.webp', '/funeral.webp', '/ritualgroup24_favicon.png']
  if (process.env.SEO_INDEXING_ENABLED !== 'true' || !indexingEnabled((await getCompanySettings()).allowIndexing)) return { rules: { userAgent: '*', allow, disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: ['/', ...allow], disallow: ['/admin', '/api'] },
    sitemap: new URL('/sitemap.xml', siteOrigin()).href,
  }
}
