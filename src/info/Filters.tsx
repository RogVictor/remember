'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { searchMaterials, type SearchEntry } from './search'

const FilterContext = createContext<{
  matches: Set<string>; query: string; group: string; setQuery: (v: string) => void; setGroup: (v: string) => void
} | null>(null)
export function Filters({ entries, children }: { entries: SearchEntry[]; children: ReactNode }) {
  const [query, setQuery] = useState(''), [group, setGroup] = useState('')
  return <FilterContext.Provider value={{ matches: searchMaterials(entries, query, group), query, group, setQuery, setGroup }}>{children}</FilterContext.Provider>
}
export function Matching({ keys, children }: { keys: string[]; children: ReactNode }) {
  const filter = useContext(FilterContext)
  return !filter || keys.some(key => filter.matches.has(key)) ? children : null
}
export function SearchControls({ title, description, placeholder, empty, groups }: {
  title: string; description?: string | null; placeholder?: string | null; empty?: string | null; groups: { key: string; title: string }[]
}) {
  const filter = useContext(FilterContext)!
  const active = Boolean(filter.query || filter.group)
  return <section className="info-search" aria-label={title}>
    <label htmlFor="info-query">{title}</label>{description && <p>{description}</p>}
    <div className="info-search-row"><input id="info-query" type="search" placeholder={placeholder || undefined}
      value={filter.query} onChange={e => filter.setQuery(e.target.value)} />
      {groups.length > 0 && <select aria-label="Рубрика материалов" value={filter.group} onChange={e => filter.setGroup(e.target.value)}>
        <option value="">Все рубрики</option>{groups.map(g => <option key={g.key} value={g.key}>{g.title}</option>)}</select>}
      {active && <button type="button" className="btn btn-secondary" onClick={() => { filter.setQuery(''); filter.setGroup('') }}>Сбросить</button>}
    </div><div role="status">{active && (filter.matches.size ? 'Найдено материалов: ' + filter.matches.size : empty || 'Материалы не найдены.')}</div>
  </section>
}
