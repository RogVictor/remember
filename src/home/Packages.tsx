'use client'
import { useState } from 'react'
import { formats, money } from '../funeral/model'
import type { SiteSeo } from '../../payload-types'

export function Packages({ cards }: { cards: NonNullable<SiteSeo['funeralPackages']> }) {
  const choices = (Object.keys(formats) as (keyof typeof formats)[]).filter((key) =>
    cards.some((c) => c.format === key),
  )
  const [format, choose] = useState(choices[0])
  const href = '/funeral?format=' + format + '#offers'
  return (
    <div className="home-packages">
      <div className="home-switch" role="group" aria-label="Способ погребения">
        {choices.map((key) => (
          <button type="button" key={key} aria-pressed={key === format} onClick={() => choose(key)}>
            {formats[key]}
          </button>
        ))}
      </div>
      <div className="home-grid three">
        {cards
          .filter((c) => c.format === format)
          .slice(0, 3)
          .map((c) => (
            <article className="home-card home-package" key={c.id}>
              <h3>{c.title}</h3>
              <strong>от {money(c.amount)}</strong>
              <p>{c.description}</p>
              <ul>
                {c.included
                  .split('\n')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .slice(0, 3)
                  .map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
              </ul>
              <a className="home-link" href={c.id ? '/funeral?format=' + format + '#package-' + c.id : href}>
                Подробный состав →
              </a>
            </article>
          ))}
      </div>
      <a className="btn btn-secondary home-more" href={href}>
        Подробнее о комплексах
      </a>
    </div>
  )
}
