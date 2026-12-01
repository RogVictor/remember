import type { NextConfig } from 'next'
import { withPayload } from '@payloadcms/next/withPayload'

const nextConfig: NextConfig = {
  serverExternalPackages: ['undici', 'pdfkit'],
  // Payload Admin/API выполняются на Node.js; приложение не требует edge runtime.
}

export default withPayload(nextConfig)
