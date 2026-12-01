import { notFound } from 'next/navigation'
import SiteApp from '@/SiteApp'
import { getCompanySettings, getStaticSeo, hasSectionConfiguration } from '@/lib/cms'
import { Hub } from '@/info/Hub'
import { getMaterials } from '@/info/data'
import { JsonLd } from '@/seo/JsonLd'
import { staticMetadata, staticSeoInput } from '@/seo/public'
import { resolveSeo } from '@/seo/metadata'
import '@/info/info.css'
import '@/about/about.css'

export const generateMetadata = staticMetadata('/info')

export default async function Page() {
  const [settings, company, input] = await Promise.all([getStaticSeo('/info'), getCompanySettings(), staticSeoInput('/info')])
  if (!settings && await hasSectionConfiguration('/info')) notFound()
  // Keep the pre-migration directory available until a configuration is published.
  const sections = settings?.infoInitialized ? settings.infoSections || [] : [
    { blockType: 'infoArticles' as const, title: 'Полезные материалы' },
  ]
  const needsCards = sections.some(b => b.visible !== false && ['infoArticles', 'infoTopics', 'infoFaq'].includes(b.blockType))
  const materials = needsCards ? await getMaterials() : { articles: [], topics: [], byId: new Map() }
  const hero = sections.find(b => b.blockType === 'infoHero' && b.visible !== false)
  const seo = resolveSeo(input)
  return <SiteApp page="info">
    <JsonLd origin={input.origin} path="/info" canonical={seo.canonical} title={hero?.title || 'Полезная информация'}
      breadcrumbTitle="Полезная информация" description={seo.description} type="CollectionPage" company={company}/>
    <Hub sections={sections} materials={materials} company={company}/>
  </SiteApp>
}
