'use client'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { reachGoal } from '../lib/metrika'
import { Photo } from './Photo'
import { usePathname } from 'next/navigation'
import { CallbackForm, type ProductRequest } from '../CallbackForm'
import { priceLabel, quantityLimit, selectedPrice, validChoices, validLine, type Choices, type Group, type CatalogItem, type SelectionLine } from './model'

type SavedLine = SelectionLine & {title: string; lineId: string}
type Saved = {key: string; lines: SavedLine[]}
const storage = 'ritualgroup24.products.selection.v1'
const blank: Saved = {key: '', lines: []}
function readSaved(fallback: Saved): Saved {
  try {
    const value = localStorage.getItem(storage)
    if (!value) return fallback
    const data = JSON.parse(value)
    if (typeof data.key === 'string' && Array.isArray(data.lines) && data.lines.every((l: SavedLine) =>
      validLine(l) && typeof l.title === 'string' && typeof l.lineId === 'string')) return data
  } catch { /* Storage may be disabled in private browsing. */ }
  return fallback
}
export function Options({groups, options, change}: {groups: Group[]; options: Choices; change(v: Choices): void}) {
  return groups.map(g => <label className="pc-field" key={g.id}>{g.label}{g.required ? ' (обязательно)' : ''}
    <select required={g.required} value={options[g.id] || ''} onChange={e => {
      const next = {...options}
      if (e.target.value) next[g.id] = e.target.value
      else delete next[g.id]
      change(next)
    }}><option value="">{g.required ? 'Выберите вариант' : 'Уточнить позже'}</option>
      {g.choices.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
    {g.choices.filter(c => c.id === options[g.id] && c.image).map(c =>
      <img key={c.id} src={c.image!.src || c.image!.url} width={120} alt={c.label}/>)}</label>)
}
export function Quantity({value, change}: {value: number; change(n: number): void}) {
  return <label className="pc-field">Количество<input type="number" required min={1} max={quantityLimit} step={1}
    value={Number.isNaN(value) ? '' : value} onChange={e => change(e.target.valueAsNumber)}/></label>
}
type CatalogActions = { items: CatalogItem[]; add(p: CatalogItem, options: Choices, quantity: number): string; open(): void }
const CatalogContext = createContext<CatalogActions | null>(null)
export function useCatalog() {
  const value = useContext(CatalogContext)
  if (!value) throw new Error('Catalog provider missing')
  return value
}
export function CatalogProvider({items, children}: {items: CatalogItem[]; children: ReactNode}) {
  const [saved, setSaved] = useState<Saved>(blank)
  const current = useRef(saved)
  const dialog = useRef<HTMLDialogElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (window.matchMedia('(max-width: 680px)').matches && viewport.current) {
      const anchor = document.getElementById(window.location.hash.slice(1))
      if (anchor) anchor.scrollIntoView()
      else viewport.current.scrollTop = 0
    }
  }, [pathname])
  function display(next: Saved) { current.current = next; setSaved(next) }
  useEffect(() => {
    display(readSaved(blank))
    const sync = (e: StorageEvent) => { if (e.key === storage || !e.key) display(readSaved(blank)) }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function update(transform: (prev: SavedLine[]) => SavedLine[], expectedKey?: string) {
    const previous = readSaved(current.current)
    if (expectedKey && previous.key !== expectedKey) { display(previous); return }
    const lines = transform(previous.lines)
    if (lines === previous.lines) return
    const next = {key: crypto.randomUUID(), lines}
    try {localStorage.setItem(storage, JSON.stringify(next))} catch { /* Keep the in-memory selection. */ }
    display(next)
    return true
  }
  function add(p: CatalogItem, options: Choices, quantity: number) {
    if (!validLine({productId: p.id, options, quantity}) || !validChoices(p.groups, options)) return 'Проверьте количество и варианты.'
    let message = 'Добавлено в подборку'
    const added = update(lines => {
      const same = lines.find(l => l.productId === p.id && Object.keys(l.options).length === Object.keys(options).length &&
        Object.entries(options).every(([k,v]) => l.options[k] === v))
      if (same && same.quantity + quantity > quantityLimit) { message = 'В одной позиции можно выбрать до 99 штук.'; return lines }
      if (same) return lines.map(l => l === same ? {...l, quantity: l.quantity + quantity} : l)
      if (lines.length >= 250) {message = 'В подборке уже 250 позиций.'; return lines}
      return [...lines, {productId: p.id, options, quantity, title: p.title, lineId: crypto.randomUUID()}]
    })
    if (added) reachGoal('product_add')
    setSent(false)
    setNotice(message + ' · ' + p.title)
    return message
  }
  function open() {setSent(false); setNotice(''); dialog.current?.showModal()}
  const requestItems: ProductRequest['items'] = []
  const articles = saved.lines.map(line => {
    const p = items.find(p => p.id === line.productId)
    const choices = p ? Object.fromEntries(Object.entries(line.options).filter(([k,v]) => p.groups.some(g => g.id === k && g.choices.some(c => c.id === v)))) : {}
    const stale = Object.keys(choices).length !== Object.keys(line.options).length
    if (p && !stale && validChoices(p.groups, choices)) requestItems.push({productId: p.id, options: choices, quantity: line.quantity,
      title: p.title, slug: p.slug, ...selectedPrice({priceType:p.priceType,amount:p.amount},p.groups,choices)})
    function amend(fields: Partial<SelectionLine>) {
      update(lines => lines.map(l => l.lineId === line.lineId ? {...l, ...fields} : l))
    }
    return <fieldset key={line.lineId} className="pc-line" disabled={busy}><legend>{p?.title || line.title}</legend>
      {p ? <><Photo item={p}/><p>{priceLabel(selectedPrice(p,p.groups,choices))} за единицу</p><Options groups={p.groups} options={choices} change={options => amend({options})}/>
        {stale && <button type="button" onClick={() => amend({options: choices})}>Сбросить устаревшие варианты</button>}
        <Quantity value={line.quantity} change={n => {if (Number.isInteger(n) && n >= 1 && n <= quantityLimit) amend({quantity: n})}}/></> :
        <p>Товар снят с публикации. Удалите его перед отправкой.</p>}
      <button type="button" className="pc-text" onClick={() => update(lines => lines.filter(l => l.lineId !== line.lineId))}>Удалить</button>
    </fieldset>
  })
  return <CatalogContext.Provider value={{items, add, open}}><div className="pc-site" ref={viewport}>{children}</div>
    <div className="pc-dock"><button type="button" aria-haspopup="dialog" onClick={open}>Моя подборка <b>{saved.lines.length}</b></button></div>
    <span role="status" className="pc-sr">{notice}</span>
    <dialog className="pc-dialog pc-selection" ref={dialog} aria-label="Моя подборка" onCancel={e => {if (busy) e.preventDefault()}}>
      <button type="button" className="pc-close" disabled={busy} aria-label="Закрыть подборку" onClick={() => dialog.current?.close()}>×</button>
      <h2>Моя подборка</h2>
      {sent && <p role="status" className="pc-confirm">Заявка отправлена. Специалист свяжется с вами и уточнит наличие и стоимость товаров.</p>}
      {!articles.length && !sent && <p>Подборка пока пуста. Добавьте товары из каталога.</p>}
      {articles}
      {articles.length > 0 && (requestItems.length === articles.length ?
        <CallbackForm heading="Отправить подборку" source="/products#selection" description="Оставьте контакты для согласования состава и стоимости."
          products={{key: saved.key, items: requestItems, onBusy: setBusy, onSent: () => {update(() => [], saved.key); setSent(true)}}}/> :
        <p role="status">Уточните обязательные варианты или удалите недоступные позиции.</p>)}
      <button type="button" disabled={busy} className="pc-text" onClick={() => dialog.current?.close()}>Продолжить просмотр</button>
      {!busy && <Link className="pc-text" href="/products#catalog" onClick={() => dialog.current?.close()}>Вернуться в каталог</Link>}
    </dialog>
  </CatalogContext.Provider>
}
