import SiteApp from '@/SiteApp'
import { FaqList } from '@/App'
import { CallbackButton } from '@/about/CallbackButton'
import { Icon } from '@/about/Icon'
import { externalLink } from '@/about/links'
import { GuidePreview, GuideShortcut } from '@/guide/GuideControls'
import { getCompanySettings, getGuideInstructions, getStaticSeo, media } from '@/lib/cms'
import type { CMSMedia } from '@/lib/cms-types'
import { phoneURL } from '@/lib/phone-url'
import { calculatorVisible } from '@/prices/data'
import { staticMetadata } from '@/seo/public'
import { settings as funeralSettings } from '@/funeral/data'
import { homeCategories, homeMaterials, homeQuestions, homeServices } from '@/home/data'
import { benefits, calculator, contact, headings, hero, layout, steps, type Section } from '@/home/defaults'
import { Packages } from '@/home/Packages'
import '@/about/about.css'
import '@/home/home.css'

export const dynamic = 'force-dynamic'
export const generateMetadata = staticMetadata('/')

function Photo({ image, sizes }: { image?: CMSMedia | null; sizes: string }) {
  if (!image) return null
  return (
    <figure className="home-photo">
      <img src={image.src || image.url} srcSet={image.srcSet} sizes={sizes} alt={image.alt} loading="lazy" />
      {image.illustrative && <figcaption>Иллюстративное изображение</figcaption>}
    </figure>
  )
}
const cardSizes = '(max-width:600px) 94vw, (max-width:960px) 45vw, 290px'
const more = (href: string, label: string, messenger?: boolean) => (
  <a className="home-link" href={href} data-messenger={messenger}>
    {label} <span aria-hidden="true">→</span>
  </a>
)
export default async function HomePage() {
  const [page, company, guide, prices] = await Promise.all([
    getStaticSeo('/'),
    getCompanySettings(),
    getGuideInstructions(),
    getStaticSeo('/prices'),
  ])
  const sections = (page?.homeSections ?? layout).filter((s) => s.visible !== false)
  const has = (kind: Section) => sections.some((s) => s.kind === kind)
  const [services, categories, materials, questions, funeral, settings] = await Promise.all([
    has('services') ? homeServices(page?.homeServices, !!prices?.pricesInitialized) : [],
    has('products') ? homeCategories(page?.homeCategories) : [],
    has('materials') ? homeMaterials(page?.homeMaterials) : [],
    has('faq') ? homeQuestions(page?.homeQuestions) : [],
    has('packages') ? getStaticSeo('/funeral') : null,
    has('packages') ? funeralSettings() : null,
  ])
  const cards =
    settings?.sections?.length && !settings.sections.some((s) => s.key === 'offers' && s.visible !== false)
      ? []
      : (funeral?.funeralPackages?.filter((c) => c.visible !== false) ?? [])
  const image = media(page?.homeImage) ?? company.heroImage
  const region = company.serviceRegions?.join(', ') || company.contactCity
  const phone = phoneURL(company.phone)
  const messenger = externalLink(company.messengerUrl)
  const priceHref = calculatorVisible(prices) ? '/prices#calculator' : '/prices'
  const title = page?.homeTitle || hero.title
  const content = {
    services: services.length > 0 && (
      <div className="home-grid four">
        {services.map((s) => (
          <a className="home-card service" href={s.href} key={s.id}>
            <Photo image={s.image} sizes={cardSizes} />
            <div>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
              <strong>{s.label}</strong>
            </div>
          </a>
        ))}
      </div>
    ),
    packages: cards.length > 0 && (
      <>
        {page?.homePackageIntro && <p>{page.homePackageIntro}</p>}
        <Packages cards={cards} />
      </>
    ),
    products: categories.length > 0 && (
      <div className="home-grid three categories">
        {categories.map((c) => (
          <a className="home-category" href={c.href} key={c.id}>
            <Photo image={c.image} sizes="(max-width:600px) 42vw, 190px" />
            <div>
              <h3>{c.title}</h3>
              <span>Товаров в каталоге · {c.count}</span>
            </div>
          </a>
        ))}
      </div>
    ),
    calculator: (
      <>
        <Icon name="Calculator" />
        <p>{page?.homeCalculatorIntro || calculator.description}</p>
        <a className="btn" href={priceHref}>
          {page?.homeCalculatorButton || calculator.button}
        </a>
      </>
    ),
    benefits: (
      <div className="home-grid four">
        {(page?.homeBenefits ?? benefits).map((b, i) => (
          <article className="home-feature" key={i}>
            <Icon name={b.icon} />
            <h3>{b.title}</h3>
            <p>{b.description}</p>
          </article>
        ))}
      </div>
    ),
    steps: (
      <ol className="home-grid four home-steps">
        {(page?.homeSteps ?? steps).map((step, i) => (
          <li key={i}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    ),
    materials: materials.length > 0 && (
      <div className="home-grid materials">
        {materials.map((m) => (
          <a className="home-card material" href={m.href} key={m.id}>
            {m.image ? <Photo image={m.image} sizes={cardSizes} /> : <Icon name={m.icon || 'FileText'} />}
            <div>
              <h3>{m.title}</h3>
              <p>{m.summary}</p>
            </div>
          </a>
        ))}
      </div>
    ),
    faq: questions.length > 0 && <FaqList result={{ data: questions, error: false }} />,
    contact: (
      <>
        <p>{page?.homeContactIntro || contact.description}</p>
        <div className="home-actions">
          <CallbackButton source="/" label={page?.homeContactButton || contact.button} />
          {phone && (
            <a className="home-phone" href={phone}>
              {company.phone}
            </a>
          )}
          {messenger && more(messenger, 'Мессенджер', true)}
          {company.email && more('mailto:' + company.email, company.email)}
        </div>
      </>
    ),
  }
  const links: Partial<Record<Section, React.ReactNode>> = {
    services: more('/services', 'Все услуги'),
    products: more('/products', 'Смотреть весь каталог'),
    benefits: more('/about', 'О компании'),
    materials: more('/info', 'Вся полезная информация'),
    faq: more('/faq', 'Все вопросы'),
    contact: more('/contacts', 'Контакты'),
  }
  return (
    <SiteApp page="home" cmsTitle={title} faqs={{ data: questions, error: false }}>
      <main className="home-page">
        <section className="home-hero">
          <div className="container home-hero-grid">
            <div className="home-copy">
              {region && <span className="home-region">{region}</span>}
              <h1>{title}</h1>
              <p>{page?.homeIntro || hero.intro}</p>
              <div className="home-actions">
                <CallbackButton source="/" label={page?.homeHelp || hero.help} />
                <a href={priceHref} className="btn btn-secondary">
                  {page?.homeCalculate || hero.calculate}
                </a>
              </div>
              {phone && (
                <a className="home-phone" href={phone}>
                  {company.phone}
                </a>
              )}
              <GuideShortcut />
            </div>
            <img
              className="home-hero-photo"
              src={image?.src || image?.url || '/funeral.webp'}
              srcSet={image?.srcSet}
              sizes="(max-width:700px) 94vw, (max-width:1240px) 46vw, 560px"
              alt={image?.alt ?? ''}
              fetchPriority="high"
            />
          </div>
        </section>
        <GuidePreview data={guide} />
        {sections.map(({ kind, heading }) => (
          <section key={kind} className={'home-section home-' + kind} hidden={!content[kind] && !links[kind]}>
            <div className="container">
              <div className="home-heading">
                <h2>{heading || headings[kind]}</h2>
                {links[kind]}
              </div>
              {content[kind]}
            </div>
          </section>
        ))}
      </main>
    </SiteApp>
  )
}
