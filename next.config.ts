import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'
import legacyProducts from './scripts/products/legacy-redirects.json'

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/:path*', has: [{ type: 'host', value: 'www\\.ritualgroup24\\.ru' }],
      destination: 'https://ritualgroup24.ru/:path*', permanent: true },
      ...Object.entries(legacyProducts).map(([slug, category]) => ({
        source: '/products/' + slug, destination: '/products/category/' + category, permanent: true,
      }))]
  },
  async headers() {
    const headers = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
    return ['/admin/:path*', '/api', '/api/:path((?!media/file/).*)', '/legal'].map(source => ({ source, headers }))
  },
  serverExternalPackages: ['undici', 'pdfkit'],
  // Payload Admin/API выполняются на Node.js; приложение не требует edge runtime.
}

export default withPayload(nextConfig)
