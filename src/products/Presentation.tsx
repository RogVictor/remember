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
import { catalogPagePath, pageSize, categoryPath, priceLabel, priceNotice, productPath, type CatalogItem } from './model'
import { Catalog, ProductView } from './Catalog'
import { Photo } from './Photo'
import { guideTitle, guidePath } from '../guide/data'
import { getMaterials } from '../info/data'

const catalogTitle = 'Ритуальные товары и принадлежности'
const intro = 'Подберём необходимые ритуальные принадлежности для организации похорон и проведения церемонии прощания. Поможем выбрать подходящие товары и уточнить стоимость.'
const region = 'в Москве и Московской области'
type View = {query?: Record<string, string | string[] | undefined>; categorySlug?: string; productSlug?: string}
async function resolve(view: View) {
  const {items, categories} = await catalogData()
  const item = view.productSlug ? items.find(p => p.slug === view.productSlug) : undefined
  const category = view.categorySlug ? categories.find(c => c.slug === view.categorySlug) : categories.find(c => c.id === item?.categoryId)
  if ((view.productSlug && !item) || (view.categorySlug && !category)) notFound()
  const scoped = category ? items.filter(p => p.categoryId === category.id) : items
  const raw = view.query?.page
  const page = raw === undefined ? 1 : Number(raw)
  if (raw !== undefined && (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw) || page > Math.max(1, Math.ceil(scoped.length / pageSize)))) notFound()
  const name = item?.title || category?.title || catalogTitle
  const sku = item?.sku?.trim() || item?.specifications.find(s => /^артикул(?: по PDF)?$/iu.test(s.label.trim()))?.value.trim()
  const heading = item ? [name, sku && !name.toLowerCase().includes(sku.toLowerCase()) && 'арт. ' + sku].filter(Boolean).join(', ') : name
  const title = item ? heading : heading + ' ' + region
  const facts = item?.specifications.filter(s => s.value !== sku).slice(0, 3).map(s => s.label + ' — ' + s.value).join(', ')
  const description = item ? [heading + (category && category.title !== name ? ' (' + category.title + ')' : '') + ' ' + region + '.', facts || item.summary].filter(Boolean).join(' ')
    : [title + '.', category?.summary || intro, 'Позиций в каталоге: ' + scoped.length + '.'].join(' ')
  const suffix = page > 1 ? ' — страница ' + page : ''
  const path = item ? productPath(item.slug) : category ? categoryPath(category.slug) : '/products'
  const parents: Breadcrumb[] = item || category ? [{title: 'Ритуальные товары', path: '/products'}] : []
  if (item && category) parents.push({title: category.title, path: categoryPath(category.slug)})
  return {items, categories, item, category, scoped, page, description, suffix, title, path, parents, sku}
}
export async function catalogMetadata(view: View) {
  const [{item, category, path, title, description, suffix, page}, base] = await Promise.all([resolve(view), staticSeoInput('/products')])
  const doc = item || category
  const fields = doc ? {seoTitle: doc.seoTitle, seoDescription: doc.seoDescription, robots: base.fields?.robots,
    ogImage: item?.images[0] || category?.ogImage || category?.image || item?.cover} : base.fields
  return metadata({...base, title: (item ? title + ' ' + region : title) + suffix, path: catalogPagePath(path, page), description,
    fields: {...fields, seoTitle: fields?.seoTitle?.trim() ? fields.seoTitle + suffix : undefined,
      ogImage: fields?.ogImage || {url: '/products/catalog.webp'}}})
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
  const [{items, categories, item, category, title, path, parents, page, scoped, description, suffix, sku}, company, base, faqs] = await Promise.all([
    resolve(view), getCompanySettings(), staticSeoInput('/products'), getFAQs(),
  ])
  const similar = category ? categories.filter(c => category.related.includes(c.id) && c.id !== category.id) : []
  const relevantFaq = faqs.data.filter(f => /товар|принадлежност|венк|гроб|ритуальн.{1,4} издел|урн[уы]/iu.test(f.question))
  const questions = category?.faq?.length ? category.faq : relevantFaq.length ? relevantFaq.slice(0,5) : [
    {question: 'Можно ли уточнить несколько товаров в одной заявке?', answer: 'Добавьте товары в «Мою подборку», укажите количество и оставьте телефон. Специалист согласует с вами варианты, наличие и стоимость.'},
  ]
  const absolute = (p: string) => new URL(p, base.origin).href
  const pagePath = catalogPagePath(path, page)
  const visibleItems = scoped.slice((page-1)*pageSize, page*pageSize)
  const schema = item ? {'@type': 'Product', name: item.title, url: absolute(path), description, category: item.category || undefined,
    additionalProperty: item.specifications.map(s => ({'@type': 'PropertyValue', name: s.label, value: s.value})),
    sku: sku || undefined, image: item.images.length ? item.images.map(i => absolute(i.url)) : undefined, ...(item.priceType === 'fixed' && item.amount != null && item.amount > 0 && {offers: {'@type': 'Offer', priceCurrency: 'RUB', price: item.amount, url: absolute(path)}})}
    : {'@type':'ItemList', numberOfItems: visibleItems.length, itemListElement: visibleItems.map((p,i) => ({'@type':'ListItem', position:(page-1)*pageSize+i+1, name:p.title, url:absolute(productPath(p.slug))}))}
  return <SiteApp page="products" cmsTitle={item || category ? title : 'Ритуальные товары'} breadcrumbs={parents}>
    <JsonLd origin={base.origin} company={company} path={pagePath} title={title + suffix} breadcrumbs={parents}
      description={description} type={item ? 'WebPage' : 'CollectionPage'}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: serializeJsonLd({'@context':'https://schema.org', ...schema, mainEntityOfPage: {'@id': absolute(pagePath) + '#webpage'}})}}/>
    {item ? <><ProductView item={item} heading={title}/><ItemLinks title="Похожие товары" items={scoped.filter(p => p.id !== item.id && p.categoryId === item.categoryId).slice(0,4)}/></> :
      <><header className="pc-hero"><div><h1>{title + suffix}</h1><p>{category?.intro || category?.summary || intro}</p>
        <div className="pc-actions"><a className="btn" href="#catalog">Смотреть каталог</a><CallbackButton label="Получить консультацию" secondary source={path+'#callback'}/></div></div>
        <img src={category?.image.src || category?.image.url || '/products/catalog.webp'} alt={category?.image.alt || 'Цветы в зале прощания'}/></header>
      {!category && <CategoryLinks categories={categories} items={items} heading="Категории товаров"/>}
      {!category && <ItemLinks title="Рекомендуемые товары" items={items.filter(p => p.recommended).slice(0,4)}/>}
      {category && <p className="pc-banner">{priceNotice}</p>}
      <Catalog key={pagePath} path={path} initialPage={page} categoryId={category?.id} categories={categories.map(({id,title}) => ({id,title}))}/>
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
