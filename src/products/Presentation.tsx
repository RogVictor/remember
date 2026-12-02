import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CallbackButton } from '../about/CallbackButton'
import { getFAQs, getCompanySettings } from '../lib/cms'
import { staticSeoInput } from '../seo/public'
import { metadata } from '../seo/metadata'
import { JsonLd } from '../seo/JsonLd'
import { serializeJsonLd, type Breadcrumb } from '../seo/structuredData'
import SiteApp from '../SiteApp'
import { catalogData, type Category } from './data'
import { categoryPath, priceLabel, priceNotice, productPath, type CatalogItem } from './model'
import { Catalog, ProductView } from './Catalog'
import { Photo } from './Photo'
import { guideTitle, guidePath } from '../guide/data'
import { getMaterials } from '../info/data'

const catalogTitle = 'Ритуальные товары и принадлежности'
const intro = 'Подберём необходимые ритуальные принадлежности для организации похорон и проведения церемонии прощания. Поможем выбрать подходящие товары и уточнить стоимость.'
type View = {categorySlug?: string; productSlug?: string}
async function resolve(view: View) {
  const {items, categories} = await catalogData()
  const item = view.productSlug ? items.find(p => p.slug === view.productSlug) : undefined
  const category = view.categorySlug ? categories.find(c => c.slug === view.categorySlug) : categories.find(c => c.id === item?.categoryId)
  if ((view.productSlug && !item) || (view.categorySlug && !category)) notFound()
  const title = item?.title || category?.title || catalogTitle
  const path = item ? productPath(item.slug) : category ? categoryPath(category.slug) : '/products'
  const parents: Breadcrumb[] = item || category ? [{title: 'Ритуальные товары', path: '/products'}] : []
  if (item && category) parents.push({title: category.title, path: categoryPath(category.slug)})
  return {items, categories, item, category, title, path, parents}
}
export async function catalogMetadata(view: View) {
  const [{item, category, path, title}, base] = await Promise.all([resolve(view), staticSeoInput('/products')])
  if (!item && !category) return metadata({...base, title, description: intro})
  const doc = item || category!
  const image = item?.images[0] || category?.ogImage || category?.image || item?.cover
  return metadata({...base, title, path, description: doc.summary, fields: {
    seoTitle: doc.seoTitle, seoDescription: doc.seoDescription, ogImage: image, robots: base.fields?.robots,
  }})
}
function CategoryLinks({categories, items, heading}: {categories: Category[]; items: CatalogItem[]; heading: string}) {
  if (!categories.length) return null
  return <section className="pc-section"><h2>{heading}</h2><div className="pc-categories">{categories.map(c =>
    <Link prefetch={false} key={c.id} href={categoryPath(c.slug)} className="pc-category">
      <img src={c.image.src || c.image.url} alt={c.image.alt} loading="lazy"/><div><small>Позиций · {items.filter(i => i.categoryId === c.id).length}</small>
      <h3>{c.title}</h3><p>{c.summary}</p></div></Link>)}</div></section>
}
function ItemLinks({items, title}: {items: CatalogItem[]; title: string}) {
  if (!items.length) return null
  return <section className="pc-section"><h2>{title}</h2>{items.some(p => p.priceType === 'from') && <p className="pc-notice">{priceNotice}</p>}<div className="pc-related">{items.map(p =>
    <Link prefetch={false} key={p.id} href={productPath(p.slug)}><Photo item={p}/><span>{p.title}</span><small>{priceLabel(p)} →</small></Link>)}</div></section>
}

async function MaterialLinks({category}: {category: Category}) {
  const key = category.seedKey || category.slug
  const match = key === 'urny-dlya-praha' ? /кремац|прах|колумбар/iu :
    ['tablichki-i-portrety','kresty-na-mogilu'].includes(key) ? /памятник|захоронен|кладбищ/iu :
    /прощани|церемони|погребени/iu
  const materials = await getMaterials()
  const cards = [...materials.articles, ...materials.topics.flatMap(t => t.cards)].filter(c =>
    !['/prices','/funeral',guidePath].includes(c.href) && !c.href.startsWith('/products') && match.test(c.title + ' ' + (c.summary || '')))
  const links = [...new Map(cards.map(c => [c.href, c])).values()].slice(0, 3)
  return links.length ? <nav className="pc-section" aria-label="Материалы по теме"><h2>Материалы по теме</h2>
    <div className="pc-related">{links.map(c => <Link key={c.id} href={c.href}>{c.title} →</Link>)}</div></nav> : null
}

export async function CatalogPage(view: View) {
  const [{items, categories, item, category, title, path, parents}, company, base, faqs] = await Promise.all([
    resolve(view), getCompanySettings(), staticSeoInput('/products'), getFAQs(),
  ])
  const scoped = category ? items.filter(p => p.categoryId === category.id) : items
  const similar = category ? categories.filter(c => category.related.includes(c.id) && c.id !== category.id) : []
  const relevantFaq = faqs.data.filter(f => /товар|принадлежност|венк|гроб|ритуальн.{1,4} издел|урн[уы]/iu.test(f.question))
  const questions = category?.faq?.length ? category.faq : relevantFaq.length ? relevantFaq.slice(0,5) : [
    {question: 'Можно ли уточнить несколько товаров в одной заявке?', answer: 'Добавьте товары в «Мою подборку», укажите количество и оставьте телефон. Специалист согласует с вами варианты, наличие и стоимость.'},
  ]
  const absolute = (p: string) => new URL(p, base.origin).href
  const schema = item ? {'@type': 'Product', name: item.title, url: absolute(path), description: item.summary || undefined,
    sku: item.sku || undefined, image: item.images.length ? item.images.map(i => absolute(i.url)) : undefined, ...(item.priceType === 'fixed' && item.amount != null && {offers: {'@type': 'Offer', priceCurrency: 'RUB', price: item.amount, url: absolute(path)}})}
    : {'@type':'ItemList', numberOfItems: scoped.length, itemListElement: scoped.map((p,i) => ({'@type':'ListItem', position:i+1, name:p.title, url:absolute(productPath(p.slug))}))}
  return <SiteApp page="products" cmsTitle={item || category ? title : 'Ритуальные товары'} breadcrumbs={parents}>
    <JsonLd origin={base.origin} company={company} path={path} title={title} breadcrumbs={parents}
      description={item?.summary || category?.summary || intro} type={item ? 'WebPage' : 'CollectionPage'}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: serializeJsonLd({'@context':'https://schema.org', ...schema})}}/>
    {item ? <><ProductView item={item}/><ItemLinks title="Похожие товары" items={scoped.filter(p => p.id !== item.id && p.categoryId === item.categoryId).slice(0,4)}/></> :
      <><header className="pc-hero"><div><h1>{title}</h1><p>{category?.intro || category?.summary || intro}</p>
        <div className="pc-actions"><a className="btn" href="#catalog">Смотреть каталог</a><CallbackButton label="Получить консультацию" secondary source={path+'#callback'}/></div></div>
        <img src={category?.image.src || category?.image.url || '/products/catalog.webp'} alt={category?.image.alt || 'Цветы в зале прощания'}/></header>
      {!category && <CategoryLinks categories={categories} items={items} heading="Категории товаров"/>}
      {!category && <ItemLinks title="Рекомендуемые товары" items={items.filter(p => p.recommended).slice(0,4)}/>}
      {category && <p className="pc-banner">{priceNotice}</p>}
      <Catalog categoryId={category?.id} categories={categories.map(({id,title}) => ({id,title}))}/>
      {category?.seoText && <section className="pc-section pc-prose"><h2>Что учесть при выборе</h2><p>{category.seoText}</p></section>}</>}
    {!!similar.length && <CategoryLinks categories={similar} items={items} heading="Связанные категории"/>}
    {category && !item && <MaterialLinks category={category}/>}
    <section className="pc-section pc-faq"><h2>Вопросы и ответы</h2>{questions.map(q => <details key={q.question}><summary>{q.question}</summary><p>{q.answer}</p></details>)}</section>
    <section className="pc-help"><div><h2>Помощь с выбором</h2><p>Специалист уточнит состав подборки и ответит на вопросы об оформлении.</p></div>
      <CallbackButton label="Получить консультацию" source={path+'#callback'}/></section>
    <nav className="pc-links" aria-label="Связанные разделы">{(category || item) && <Link href="/products">Каталог товаров</Link>}
      <Link href="/funeral">Организация похорон</Link><Link href="/prices">Цены на услуги</Link><Link href="/info">Полезные материалы</Link><Link href={guidePath}>{guideTitle}</Link></nav>
  </SiteApp>
}
