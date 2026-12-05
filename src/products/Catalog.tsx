'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Options, Quantity, useCatalog } from './Selection'
import { catalogPagePath, pageSize, priceLabel, priceNotice, productPath, selectedPrice, type CatalogItem, type Choices } from './model'

import { Photo } from './Photo'

function Notice({item}: {item: CatalogItem}) {
  return <p className="pc-notice">{item.priceType === 'from' ? priceNotice : 'Наличие, комплектация и итоговая стоимость уточняются у специалиста.'}</p>
}

export function ProductView({item, heading, quick = false}: {item: CatalogItem; heading?: string; quick?: boolean}) {
  const {add, open} = useCatalog()
  const [picture, setPicture] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [options, setOptions] = useState<Choices>({})
  const [result, setResult] = useState('')
  const images = item.images
  const Heading = quick ? 'h2' : 'h1'
  return <div className="pc-detail">
    <div><Photo item={item} index={picture} priority/>
      {images.length > 1 && <div className="pc-thumbs">{images.map((photo, i) => <button type="button" key={photo.url} aria-label={'Фото ' + (i + 1)} aria-pressed={picture === i} onClick={() => setPicture(i)}>
        <img src={photo.src || photo.url} alt=""/></button>)}</div>}
    </div>
    <div className="pc-details-body"><small>{item.category}</small><Heading>{heading || item.title}</Heading>
      {item.sku && <p>Артикул {item.sku}</p>}<p>{item.summary}</p>
      {!quick && item.description && <p className="pc-description">{item.description}</p>}
      {!!item.specifications.length && <dl>{item.specifications.map((s,i) => <div key={s.id || i}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>}
      {item.demonstrationNotice && <p className="pc-notice">{item.demonstrationNotice}</p>}
      <strong className="pc-price">{priceLabel(selectedPrice(item, item.groups, options))}</strong><Notice item={item}/>
      <form className="pc-order" onSubmit={e => {e.preventDefault(); setResult(add(item, options, quantity))}}>
        <Options groups={item.groups} options={options} change={setOptions}/>
        <Quantity value={quantity} change={setQuantity}/><button className="btn" type="submit">Добавить в подборку</button>
      </form>
      {result && <p role="status">{result} · <button className="pc-text" onClick={e => {e.currentTarget.closest('dialog')?.close(); open()}}>Моя подборка</button></p>}
      {quick && <Link href={productPath(item.slug)} className="pc-text" onClick={e => e.currentTarget.closest('dialog')?.close()}>Открыть страницу товара →</Link>}
      {!!item.offers.length && <div><h3>Входит в комплексные предложения</h3>{item.offers.map(o => <Link key={o.href} href={o.href}>{o.title}</Link>)}</div>}
    </div></div>
}
function ProductCard({item, show}: {item: CatalogItem; show(p: CatalogItem): void}) {
  const {add} = useCatalog()
  const [result, setResult] = useState('')
  return <article className="pc-card" id={'product-' + item.id}><Link href={productPath(item.slug)} aria-label={item.title}><Photo item={item}/></Link>
    <div className="pc-card-body"><small>{item.category}</small><h3><Link href={productPath(item.slug)}>{item.title}</Link></h3>
      {item.sku && <small>Артикул {item.sku}</small>}<p>{item.summary}</p>
      {item.offers.map(o => <Link className="pc-text" href={o.href} key={o.href}>{o.title}</Link>)}
      <strong className="pc-price">{priceLabel(item)}</strong><Notice item={item}/>
      <div className="pc-actions"><button className="btn" type="button" onClick={() => item.groups.length ? show(item) : setResult(add(item, {}, 1))}>В подборку</button>
        <button type="button" className="pc-text" aria-haspopup="dialog" onClick={() => show(item)}>Быстрый просмотр</button></div>
      {result && <small role="status">{result}</small>}</div></article>
}
export function Catalog({categoryId, categories, path, initialPage}: {path: string; initialPage: number; categoryId?: number; categories: {id: number; title: string}[]}) {
  const {items} = useCatalog()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [recommended, setRecommended] = useState(false)
  const [sort, setSort] = useState('order')
  const [filteredPage, setPage] = useState(1)
  const [quick, setQuick] = useState<CatalogItem | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function legacyLink() {
      const hit = /^#product-(\d+)$/.exec(window.location.hash)
      const item = hit && items.find(p => p.id === Number(hit[1]))
      if (item) window.location.replace(productPath(item.slug))
    }
    legacyLink()
    window.addEventListener('hashchange', legacyLink)
    return () => window.removeEventListener('hashchange', legacyLink)
  }, [items])
  const needle = query.trim().toLocaleLowerCase('ru')
  const list = items.filter(p => (!categoryId || p.categoryId === categoryId) && (!category || p.categoryId === Number(category)) &&
    (!recommended || p.recommended) && (!maxPrice || (p.amount != null && p.amount <= Number(maxPrice))) &&
    (!needle || [p.title, p.sku, p.category, p.summary].some(s => s?.toLocaleLowerCase('ru').includes(needle))))
  if (sort === 'name') list.sort((a,b) => a.title.localeCompare(b.title, 'ru'))
  if (sort === 'low' || sort === 'high') list.sort((a,b) => a.amount == null ? (b.amount == null ? 0 : 1) : b.amount == null ? -1 : (a.amount - b.amount) * (sort === 'low' ? 1 : -1))
  const pages = Math.ceil(list.length / pageSize)
  const filtered = Boolean(query || category || maxPrice || recommended || sort !== 'order')
  const page = filtered ? filteredPage : initialPage
  function pageLink(next: number, label: string) {
    if (next < 1 || next > pages) return <button disabled>{label}</button>
    if (filtered) return <button onClick={() => move(next)}>{label}</button>
    return <Link prefetch={false} href={catalogPagePath(path, next) + '#catalog'}>{label}</Link>
  }
  function move(next: number) {setPage(next); document.getElementById('catalog')?.scrollIntoView({block: 'start'})}
  return <section id="catalog" className="pc-section"><div className="pc-section-title"><h2>Каталог товаров</h2><span aria-live="polite">Найдено · {list.length}</span></div>
    <div className="pc-filters" onChange={() => setPage(1)}>
      <label className="pc-field pc-search">Поиск<input type="search" placeholder="Название или артикул" value={query} onChange={e => setQuery(e.target.value)}/></label>
      {!categoryId && <label className="pc-field">Категория<select value={category} onChange={e => setCategory(e.target.value)}><option value="">Все категории</option>
        {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>}
      <label className="pc-field">Цена до, ₽<input type="number" min={0} placeholder="Без ограничения" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}/></label>
      <label className="pc-field">Сортировка<select value={sort} onChange={e => setSort(e.target.value)}><option value="order">По порядку</option><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option><option value="name">По названию</option></select></label>
      <label className="pc-check"><input type="checkbox" checked={recommended} onChange={e => setRecommended(e.target.checked)}/> Рекомендуемые товары</label>
    </div>
    {list.length ? <div className="pc-grid">{list.slice((page-1)*pageSize,page*pageSize).map(p => <ProductCard key={p.id} item={p} show={item => {setQuick(item); dialog.current?.showModal()}}/>)}</div> :
      <p>По этим условиям товаров нет. Попробуйте изменить поиск или фильтры.</p>}
    {pages > 1 && <nav className="pc-pages" aria-label="Страницы каталога">{pageLink(page-1, '← Назад')}<span>{page} из {pages}</span>{pageLink(page+1, 'Далее →')}</nav>}
    <dialog className="pc-dialog" aria-label="Быстрый просмотр" ref={dialog} onClose={() => setQuick(null)}>
      <button type="button" className="pc-close" aria-label="Закрыть быстрый просмотр" onClick={() => dialog.current?.close()}>×</button>
      {quick && <ProductView key={quick.id} item={quick} quick/>}</dialog>
  </section>
}
