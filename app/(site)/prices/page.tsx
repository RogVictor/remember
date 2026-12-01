import { staticMetadata } from '@/seo/public'
import SiteApp from '@/SiteApp'
import { getPriceItems, getStaticSeo, hasSectionConfiguration } from '@/lib/cms'
import { notFound } from 'next/navigation'
import { PriceContent } from '@/prices/PageContent'
import '@/prices/prices.css'
import '@/about/about.css'

type Props = { searchParams: Promise<{ item?: string }> }
export async function generateMetadata({ searchParams }: Props) {
  const metadata = await staticMetadata('/prices')()
  return (await searchParams).item ? { ...metadata, robots: { index: false, follow: false } } : metadata
}

export const dynamic = 'force-dynamic'

export default async function Page({ searchParams }: Props) {
  const [settings, query] = await Promise.all([getStaticSeo('/prices'), searchParams])
  if (!settings && (await hasSectionConfiguration('/prices'))) notFound()
  if (settings?.pricesInitialized)
    return (
      <SiteApp
        page="prices"
        cmsTitle={settings.priceSections?.find((b) => b.kind === 'hero' && b.visible !== false)?.title}
      >
        <PriceContent settings={settings} initial={Number(query.item)} />
      </SiteApp>
    )
  const priceItems = await getPriceItems()
  return <SiteApp page="prices" priceItems={priceItems} />
}
