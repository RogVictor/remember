import SiteApp from '@/SiteApp'
import { getTariffs } from '@/prices/data'
import { formatTariff, isMarket } from '@/prices/model'
import { getStaticSeo } from '@/lib/cms'
import { staticMetadata } from '@/seo/public'
import { getGuideInstructions, getFAQs, getPriceItems, getServices } from '@/lib/cms'

export const dynamic = 'force-dynamic'
export const generateMetadata = staticMetadata('/')

export default async function HomePage() {
  const [services, priceItems, faqs, guideData] = await Promise.all([
    getServices(),
    getPriceItems(),
    getFAQs(),
    getGuideInstructions(),
  ])

  const unified = (await getStaticSeo('/prices'))?.pricesInitialized
  const tariffs = unified ? await getTariffs() : []
  const label = (i: (typeof tariffs)[number]) => formatTariff(i) + (isMarket(i) ? ' · рыночный ориентир' : '')
  const byService = new Map(tariffs.map((i) => [i.service, i]))
  const homepageServices = {
    ...services,
    data: services.data.map((s) => {
      const item = byService.get(Number(s.id))
      return unified ? { ...s, tariffLabel: item ? label(item) + ' / ' + item.unit : 'По запросу' } : s
    }),
  }
  const homepagePrices = unified
    ? {
        error: false,
        data: tariffs.map((i, index) => ({
          id: i.id,
          category: i.category,
          title: i.title,
          description: i.terms,
          linkSlug: i.href.slice(1),
          unit: i.unit,
          tariffLabel: label(i),
          priceType: 'on-request' as const,
          price: null,
          priceMin: null,
          priceMax: null,
          sortOrder: index,
        })),
      }
    : priceItems
  return (
    <SiteApp
      page="home"
      guideData={guideData}
      services={homepageServices}
      priceItems={homepagePrices}
      faqs={faqs}
    />
  )
}
