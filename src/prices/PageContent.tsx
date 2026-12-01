import { Icon } from '../about/Icon'
import { CallbackButton } from '../about/CallbackButton'
import { getCompanySettings, media, relationshipID } from '../lib/cms'
import { landingPath } from '../seo/routes'
import { DEFAULT_COMPANY_SETTINGS } from '../lib/cms-types'
import { offers, offerPath } from '../funeral/data'
import { displayPrice, groups } from '../funeral/model'
import { type PriceSection, getTariffs, calculatorVisible, selectedLegacyTariffs } from './data'
import { formatTariff, isMarket } from './model'
import { publicDocuments } from './documents'
import { Calculator, PriceSelection, TariffAmount, TariffList } from './Workbench'
import type { Media, Page, SiteSeo } from '../../payload-types'

function href(row: { page?: number | Page | null; route?: string | null }) {
  return typeof row.page === 'object' && row.page?._status === 'published'
    ? landingPath(row.page.slug)
    : row.route
}
function Picture({
  image,
  alt,
  eager = false,
}: {
  image?: number | Media | null
  alt?: string | null
  eager?: boolean
}) {
  if (!image || typeof image === 'number' || !image.mimeType?.startsWith('image/')) return null
  const asset = media(image)
  return (
    asset && (
      <img
        className="price-picture"
        src={asset.src}
        srcSet={asset.srcSet}
        sizes="(max-width:700px) 94vw, 34vw"
        width={image.width || 900}
        height={image.height || 600}
        alt={alt ?? asset.alt}
        loading={eager ? 'eager' : 'lazy'}
      />
    )
  )
}
export async function PriceContent({ settings, initial }: { settings: SiteSeo; initial?: number }) {
  const sections = (settings.priceSections || []).filter((s) => s.visible !== false)
  const [items, docs, company, packages, legacy] = await Promise.all([
    getTariffs(),
    publicDocuments(settings),
    getCompanySettings(),
    sections.some((s) => s.kind === 'offers') ? offers() : [],
    selectedLegacyTariffs(sections.find((s) => s.kind === 'list')),
  ])
  const calculator = calculatorVisible(settings) && items.some((i) => i.calculator)
  const mainDoc = settings.pricePdf?.hero && docs.find((d) => d.primary)
  function body(s: PriceSection) {
    if (s.kind === 'hero')
      return (
        <>
          <div className="price-actions">
            {calculator && s.button && (
              <a className="btn" href="#calculator">
                {s.button}
              </a>
            )}
            {mainDoc && s.secondary && <a href={mainDoc.href}>{s.secondary}</a>}
          </div>
        </>
      )
    if (s.cards?.length && ['benefits', 'formats', 'factors', 'steps'].includes(s.kind)) {
      const cards = s.cards
        .filter((c) => c.visible !== false)
        .flatMap((c) => {
          const tariff = items.find((i) => i.id === relationshipID(c.tariff))
          if (s.kind === 'formats' && !tariff) return []
          const link = tariff?.href || href(c)
          return [
            <article className="price-card" key={c.id}>
              <Picture image={c.image} alt={c.alt} />
              <div>
                <Icon name={c.icon} />
                <h3>{link && !c.button ? <a href={link}>{c.title}</a> : c.title}</h3>
                {tariff && <TariffAmount item={tariff} />}
                <p>{c.description}</p>
                {link && c.button && <a href={link}>{c.button} →</a>}
              </div>
            </article>,
          ]
        })
      return cards.length ? <div className="price-grid">{cards}</div> : null
    }
    if (s.kind === 'list')
      return items.length || legacy.length ? (
        <>
          {items.length > 0 && (
            <TariffList
              allowAdd={calculator}
              icons={Object.fromEntries(
                (s.categories || []).map((c) => [String(relationshipID(c.category)), c.icon || '']),
              )}
              button={s.button || 'Добавить'}
            />
          )}
          {legacy.map(({ item, card }) => (
            <article key={card.id} className="tariff-row">
              <div>
                <h3>{href(card) ? <a href={href(card)!}>{card.title}</a> : card.title}</h3>
                <p>
                  {item.description} {item.terms}
                </p>
              </div>
              <div>
                {formatTariff(item)} {item.unit && ' / ' + item.unit}
                {isMarket({ ...item, approved: !!item.approved }) && <small> · рыночный ориентир</small>}
              </div>
            </article>
          ))}
        </>
      ) : null
    if (s.kind === 'calculator')
      return calculator ? (
        <Calculator exact={s.button || 'Получить точный расчёт'} copy={s.secondary || 'Скопировать расчёт'} />
      ) : null
    if (s.kind === 'offers') {
      const chosen = s.offers?.length
        ? s.offers.flatMap((value) => packages.filter((o) => o.id === relationshipID(value)))
        : packages
      return chosen.length ? (
        <div className="price-grid">
          {chosen.map((o) => (
            <article key={o.id} className="price-card">
              <Picture image={o.cover} />
              <div>
                <h3>{o.title}</h3>
                <p>{o.summary}</p>
                <strong>{displayPrice(o)}</strong>
                {o.included && <p>{o.included}</p>}
                <ul>
                  {o.items
                    ?.filter((i) => i.state === 'included')
                    .map((i) => (
                      <li key={i.id}>
                        {i.label ||
                          (typeof i.reference?.value === 'object' && i.reference.value.title) ||
                          groups[i.group]}
                      </li>
                    ))}
                </ul>
                <a href={offerPath(o)}>{s.button || 'Подробнее'}</a>
              </div>
            </article>
          ))}
        </div>
      ) : null
    }
    if (s.kind === 'support') {
      const link = href(s)
      return link && s.button ? <a href={link}>{s.button} →</a> : s.description ? <></> : null
    }
    if (s.kind === 'note') return s.description ? <></> : null
    if (s.kind === 'faq') {
      const questions = (s.questions || []).filter((q) => typeof q === 'object' && q._status === 'published')
      return questions.length ? (
        <div>
          {questions.map(
            (q) =>
              typeof q === 'object' && (
                <details key={q.id}>
                  <summary>{q.question}</summary>
                  <p>{q.answer}</p>
                </details>
              ),
          )}
        </div>
      ) : null
    }
    if (s.kind === 'documents')
      return settings.pricePdf?.section && docs.length ? (
        <div>
          {docs.map((d) => (
            <article key={d.id}>
              <h3>{d.title}</h3>
              <p>{d.description}</p>
              {d.date && <p>{new Date(d.date).toLocaleDateString('ru-RU')}</p>}
              <a href={d.href}>{d.button || 'Скачать PDF'}</a>
            </article>
          ))}
        </div>
      ) : null
    if (s.kind === 'contact')
      return (
        <div className="price-actions">
          {s.button && <CallbackButton label={s.button} source="/prices" />}
          {company.phone && company.phone !== DEFAULT_COMPANY_SETTINGS.phone && s.secondary && (
            <a href={'tel:' + company.phone.replace(/[^+\d]/g, '')}>
              {s.secondary} · {company.phone}
            </a>
          )}
          <small>{company.workingHours}</small>
        </div>
      )
    return null
  }
  const interactive = calculator || sections.some((s) => s.kind === 'list')
  return (
    <PriceSelection items={interactive ? items : []} initial={calculator ? initial : undefined}>
      {sections.map((s) => {
        const content = body(s)
        if (!content) return null
        return (
          <section
            key={s.id || s.kind}
            id={s.kind === 'calculator' ? 'calculator' : s.kind === 'list' ? 'tariffs' : undefined}
            className={'prices-section prices-' + s.kind}
          >
            {s.kind === 'hero' ? (
              <>
                <div>
                  <Icon name={s.icon} />
                  <h1>{s.title}</h1>
                  {s.subtitle && <strong>{s.subtitle}</strong>}
                  <p>{s.description}</p>
                  {content}
                </div>
                <Picture image={s.image} alt={s.alt} eager />
              </>
            ) : (
              <>
                <Picture image={s.image} alt={s.alt} />
                <div className="price-heading">
                  <Icon name={s.icon} />
                  <h2>{s.title}</h2>
                  {s.subtitle && <strong>{s.subtitle}</strong>}
                  {s.description && <p>{s.description}</p>}
                </div>
                {content}
              </>
            )}
          </section>
        )
      })}
    </PriceSelection>
  )
}
