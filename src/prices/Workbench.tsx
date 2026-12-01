'use client'
import { createContext, useContext, useState } from 'react'
import { Icon } from '../about/Icon'
import { CallbackButton } from '../about/CallbackButton'
import { normalizeSearch } from '../info/search'
import {
  calculate,
  estimateText,
  estimateVersion,
  formatTariff,
  isMarket,
  type Tariff,
  type Selection,
} from './model'

type Cart = { items: Tariff[]; selection: Selection[]; change: (next: Selection[]) => void; message: string }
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
  const [selection, set] = useState<Selection[]>(() =>
    items.some((i) => i.calculator && i.id === initial) ? [{ id: initial!, quantity: 1 }] : [],
  )
  const [message, setMessage] = useState('')
  function change(next: Selection[]) {
    try {
      if (next.length) calculate(items, next)
      set(next)
      setMessage('')
    } catch (error) {
      setMessage((error as Error).message)
    }
  }
  return <Context.Provider value={{ items, selection, change, message }}>{children}</Context.Provider>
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
  const { items, selection, change, message } = useContext(Context)!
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
              {rows.map((i) => (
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
                      <button type="button" onClick={() => change([...selection, { id: i.id, quantity: 1 }])}>
                        {button}
                      </button>
                    ))}
                </article>
              ))}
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
  const { items, selection, change, message } = useContext(Context)!
  const [query, setQuery] = useState(''),
    [feedback, setFeedback] = useState('')
  const candidates = items.filter((i) => i.calculator && matches(i, query))
  const estimate = selection.length ? calculate(items, selection) : null
  async function copyEstimate() {
    if (!estimate) return
    try {
      await navigator.clipboard.writeText(estimateText(estimate))
      setFeedback('Расчёт скопирован.')
    } catch {
      setFeedback('Не удалось скопировать расчёт.')
    }
  }
  return (
    <div className="price-calculator">
      <div>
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
                  return (
                    <label key={i.id}>
                      <input
                        type="checkbox"
                        checked={checked}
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
                <span>{l.subtotal}</span>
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
            <p>
              Сумма рассчитанных позиций<strong className="estimate-total">{estimate.total}</strong>
            </p>
            {estimate.market && (
              <p>Предварительный расчёт по рыночным ориентирам. Стоимость уточнит специалист.</p>
            )}
            <CallbackButton
              key={estimateVersion(estimate)}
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
          </>
        ) : (
          <p>Выберите услуги. Здесь появятся количество и предварительная сумма.</p>
        )}
      </aside>
    </div>
  )
}
