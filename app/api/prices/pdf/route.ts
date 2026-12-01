import { getStaticSeo, getCompanySettings } from '@/lib/cms'
import { getTariffs } from '@/prices/data'
import { publicDocuments } from '@/prices/documents'
import { renderPricePdf } from '@/prices/pdf.mjs'
export const dynamic = 'force-dynamic'
export async function GET() {
  const docs = await publicDocuments(await getStaticSeo('/prices'))
  if (!docs.some((d) => d.href === '/api/prices/pdf')) return new Response(null, { status: 404 })
  const [items, company] = await Promise.all([getTariffs(), getCompanySettings()])
  const bytes = await renderPricePdf(items, company)
  return new Response(new Uint8Array(bytes as Buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="ritualgroup24-prices.pdf"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
