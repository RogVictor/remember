'use client'
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { reachGoal } from '../lib/metrika'
import { Icon } from '../about/Icon'
import { CallbackButton } from '../about/CallbackButton'
import { normalizeSearch } from '../info/search'
import {
  calculate,
  conflictReason,
  type Estimate,
  estimateText,
  estimateVersion,
  formatTariff,
  isMarket,
  type Tariff,
  type Selection,
} from './model'

type Cart = {
  items: Tariff[]
  selection: Selection[]
  change: (next: Selection[]) => void
  reason: (item: Tariff) => string
  estimate: Estimate | null
  message: string
}
const storageKey = 'ritualgroup24.prices.selection.v1'
const subscribeHydration = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false
const Context = createContext<Cart | null>(null)
export function PriceSelection({
  items,
  initial,
  children,
}: {
  items: Tariff[]
  initial?: number
  children: React.ReactNode
}) {
  const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot)
  const [edited, set] = useState<Selection[] | null>(null)
  const [notice, setMessage] = useState<string | null>(null)
  const restored = useMemo(() => {
    if (!hydrated) return { saved: [], message: '' }
    let saved: Selection[] = []
    let message = ''
    try {
      const value: unknown = JSON.parse(sessionStorage.getItem(storageKey) || '[]')
      if (
        Array.isArray(value) &&
        value.length <= 100 &&
        value.every((row) => Number.isSafeInteger(row?.id) && Number.isSafeInteger(row.quantity)) &&
        new Set(value.map((row) => row.id)).size === value.length
      )
        saved = value
      else message = 'Не удалось прочитать сохранённый расчёт. Проверьте выбор услуг.'
    } catch {
      message = 'Сохранённый расчёт недоступен в этой вкладке.'
    }
    const url = new URL(window.location.href)
    if (initial && Number(url.searchParams.get('item')) === initial) {
      if (!saved.some((row) => row.id === initial)) {
        const next = [...saved, { id: initial, quantity: 1 }]
        try {
          calculate(items, next)
          saved = next
        } catch (error) {
          message = (error as Error).message
        }
      }
    }
    return { saved, message }
  }, [hydrated, initial, items])
  const selection = edited ?? restored.saved
  useEffect(() => {
    if (hydrated) {
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(selection))
      } catch {
        /* Storage is optional. */
      }
    }
  }, [hydrated, selection])
  let estimate: Estimate | null = null
  let message = notice ?? restored.message
  try {
    if (selection.length) estimate = calculate(items, selection)
  } catch (error) {
    message = (error as Error).message
  }
  const selected = items.filter((item) => selection.some((row) => row.id === item.id))
  const reason = (item: Tariff) => (selected.includes(item) ? '' : conflictReason(item, selected))
  function change(next: Selection[]) {
    try {
      if (next.length >= selection.length && next.length) calculate(items, next)
      const url = new URL(window.location.href)
      if (url.searchParams.has('item')) {
        url.searchParams.delete('item')
        window.history.replaceState(window.history.state, '', url)
      }
      set(next)
      setMessage('')
    } catch (error) {
      setMessage((error as Error).message)
    }
  }
  return (
    <Context.Provider value={{ items, selection, change, reason, estimate, message }}>
      {children}
    </Context.Provider>
  )
}
export function TariffAmount({ item }: { item: Tariff }) {
  return (
    <div className="tariff-amount">
      <strong>{formatTariff(item)}</strong>
      <span> / {item.unit}</span>
      {isMarket(item) && <small>Рыночный ориентир</small>}
    </div>
  )
}
function matches(row: Tariff, query: string) {
  const hay = normalizeSearch([row.title, row.category, row.terms].join(' '))
  return normalizeSearch(query)
    .split(' ')
    .every((word) => hay.includes(word))
}
export function TariffList({
  icons,
  allowAdd,
  button,
}: {
  icons: Record<string, string>
  allowAdd: boolean
  button: string
}) {
  const { items, selection, change, message, reason } = useContext(Context)!
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState('')
  const groups = Array.from(new Set(items.map((i) => i.category)))
  const filtered = items.filter((i) => (!category || i.category === category) && matches(i, query))
  return (
    <div className="tariff-list">
      <div className="price-controls">
        <label>
          Найти услугу
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Название или условие"
          />
        </label>
        <label>
          Категория
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Все категории</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        {(category || query) && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('')
            }}
          >
            Сбросить фильтры
          </button>
        )}
      </div>
      {groups.map((g, index) => {
        const rows = filtered.filter((i) => i.category === g)
        return (
          rows.length > 0 && (
            <details
              key={g + (query || category ? '-filtered' : '')}
              open={Boolean(query || category || index === 0)}
            >
              <summary>
                <Icon name={icons[rows[0].categoryId]} />
                {g}
                <small>{rows.length}</small>
              </summary>
              {rows.map((i) => {
                const restriction = reason(i)
                return (
                  <article key={i.id} className="tariff-row">
                    <div>
                      <a href={i.href}>{i.title}</a>
                      <p>{i.terms}</p>
                    </div>
                    <TariffAmount item={i} />
                    {allowAdd &&
                      i.calculator &&
                      (selection.some((s) => s.id === i.id) ? (
                        <a href="#calculator">В расчёте ↓</a>
                      ) : (
                        <div>
                          <button
                            type="button"
                            disabled={!!restriction}
                            aria-describedby={restriction ? 'list-rule-' + i.id : undefined}
                            onClick={() => change([...selection, { id: i.id, quantity: 1 }])}
                          >
                            {button}
                          </button>
                          {restriction && (
                            <small className="price-rule" id={'list-rule-' + i.id}>
                              {restriction}
                            </small>
                          )}
                        </div>
                      ))}
                  </article>
                )
              })}
            </details>
          )
        )
      })}
      {!filtered.length && <p role="status">По вашему запросу услуги не найдены.</p>}
      {message && <p role="alert">{message}</p>}
    </div>
  )
}
export function Calculator({ exact, copy }: { exact: string; copy: string }) {
  const { items, selection, change, message, reason, estimate } = useContext(Context)!
  const [query, setQuery] = useState(''),
    [feedback, setFeedback] = useState('')
  const candidates = items.filter((i) => i.calculator && matches(i, query))
  const version = estimate && estimateVersion(estimate)
  const completed = useRef<string | null>(null)
  useEffect(() => { completed.current = null }, [version])
  function complete() {
    if (version && completed.current !== version) {
      completed.current = version
      reachGoal('calculator_complete')
    }
  }
  async function copyEstimate() {
    if (!estimate) return
    try {
      await navigator.clipboard.writeText(estimateText(estimate))
      complete()
      setFeedback('Расчёт скопирован.')
    } catch {
      setFeedback('Не удалось скопировать расчёт.')
    }
  }
  return (
    <div className="price-calculator">
      <div className="calc-catalog">
        <label>
          Найти в калькуляторе
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Например, транспорт"
          />
        </label>
        <div className="calc-options">
          {Array.from(new Set(candidates.map((i) => i.category))).map((g) => (
            <fieldset key={g}>
              <legend>{g}</legend>
              {candidates
                .filter((i) => i.category === g)
                .map((i) => {
                  const checked = selection.some((s) => s.id === i.id)
                  const restriction = reason(i)
                  return (
                    <label key={i.id} className={restriction ? 'price-unavailable' : undefined}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!!restriction}
                        aria-describedby={restriction ? 'calc-rule-' + i.id : undefined}
                        onChange={() =>
                          change(
                            checked
                              ? selection.filter((s) => s.id !== i.id)
                              : [...selection, { id: i.id, quantity: 1 }],
                          )
                        }
                      />
                      <span>
                        {i.title}
                        <small>
                          {formatTariff(i)} / {i.unit}
                          {isMarket(i) && ' · рыночный ориентир'}
                        </small>
                        {restriction && <small id={'calc-rule-' + i.id}>{restriction}</small>}
                      </span>
                    </label>
                  )
                })}
            </fieldset>
          ))}
          {!candidates.length && <p>Услуги не найдены.</p>}
        </div>
      </div>
      <aside className="estimate-summary">
        <h3>Ваш расчёт</h3>
        {message && <p role="alert">{message}</p>}
        {estimate ? (
          <>
            <p>Выбрано позиций · {selection.length}</p>
            <div className="estimate-items">
              {estimate.lines.map((l) => (
                <div key={l.id} className="estimate-line">
                  <strong>{l.title}</strong>
                  <label>
                    Количество ({l.unit})
                    <input
                      type="number"
                      min={1}
                      max={items.find((i) => i.id === l.id)?.quantityLimit}
                      step={1}
                      value={l.quantity}
                      onChange={(e) =>
                        change(
                          selection.map((s) =>
                            s.id === l.id ? { ...s, quantity: e.target.valueAsNumber } : s,
                          ),
                        )
                      }
                    />
                  </label>
                  <span>
                    {l.subtotal}
                    {l.clarification && (
                      <small className="price-rule">Возможно пересечение состава. Требуется уточнение.</small>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => change(selection.filter((s) => s.id !== l.id))}
                    aria-label={'Удалить ' + l.title}
                  >
                    Удалить
                  </button>
                </div>
              ))}
              {estimate.lines.some((l) => l.min === null) && (
                <p>
                  Дополнительно рассчитываются ·{' '}
                  {estimate.lines
                    .filter((l) => l.min === null)
                    .map((l) => l.title)
                    .join(', ')}
                </p>
              )}
            </div>
            <div className="estimate-footer">
              <p>
                Сумма рассчитанных позиций<strong className="estimate-total">{estimate.total}</strong>
              </p>
              {estimate.market && (
                <p>Предварительный расчёт по рыночным ориентирам. Стоимость уточнит специалист.</p>
              )}
              <CallbackButton
                key={version}
                onOpen={complete}
                label={exact}
                source="/prices"
                estimate={{ selection, version: estimateVersion(estimate), total: estimate.total }}
              />
              <div className="price-actions">
                <button type="button" onClick={copyEstimate}>
                  {copy}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    change([])
                    setFeedback('')
                  }}
                >
                  Сбросить расчёт
                </button>
              </div>
              <span role="status">{feedback}</span>
            </div>
          </>
        ) : selection.length ? (
          <div className="estimate-items">
            {selection.map((row) => {
              const title = items.find((i) => i.id === row.id)?.title || 'Тариф №' + row.id
              return (
                <p key={row.id}>
                  {title}{' '}
                  <button
                    type="button"
                    aria-label={'Удалить ' + title}
                    onClick={() => change(selection.filter((s) => s.id !== row.id))}
                  >
                    Удалить
                  </button>
                </p>
              )
            })}
          </div>
        ) : (
          <p>Выберите услуги. Здесь появятся количество и предварительная сумма.</p>
        )}
      </aside>
    </div>
  )
}
