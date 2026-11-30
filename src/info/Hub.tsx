import type { ReactNode } from 'react'
import type { SiteSeo } from '../../payload-types'
import { Icon } from '../about/Icon'
import { CallbackButton } from '../about/CallbackButton'
import { FaqList } from '../App'
import { guidePath } from '../guide/data'
import { media } from '../lib/cms'
import type { CMSCompanySettings, CMSMedia } from '../lib/cms-types'
import { phoneURL } from '../lib/phone-url'
import type { getMaterials, PublicCard } from './data'
import { Filters, Matching, SearchControls } from './Filters'
import { normalizeSearch, type SearchEntry } from './search'
import { idOf, routeHref } from './targets'

type Section = NonNullable<SiteSeo['infoSections']>[number]
type Materials = Awaited<ReturnType<typeof getMaterials>>
function Photo({ image, alt }: { image: CMSMedia | null; alt?: string | null }) {
  if (!image) return null
  return <img className="info-photo" loading="lazy" width="450" height="260" src={image.src} srcSet={image.srcSet}
    sizes="(max-width: 650px) 92vw, 360px" alt={image.alt === '' && !alt ? '' : alt || image.alt} />
}
function Card({ title, summary, href, icon, image, alt, reviewedOn }: Partial<PublicCard> & { title: string; href: string }) {
  return <a className="info-card" href={href}>
    {image ? <Photo image={image} alt={alt}/> : <Icon name={icon}/>}
    <strong>{title}</strong>{summary && <span>{summary}</span>}
    {reviewedOn && <small>Обновлено <time dateTime={reviewedOn}>{new Date(reviewedOn).toLocaleDateString('ru-RU', { timeZone: 'UTC' })}</time></small>}
    <i aria-hidden="true">↗</i>
  </a>
}
function Heading({ title, description }: Pick<Section, 'title' | 'description'>) {
  return <><h2>{title}</h2>{description && <p className="info-description">{description}</p>}</>
}
export function Hub({ sections, materials, company }: { sections: Section[]; materials: Materials; company: CMSCompanySettings }) {
  const blocks = sections.filter(block => block.visible !== false)
  const entries: SearchEntry[] = []
  const groups: { key: string; title: string }[] = []
  function searchable(key: string, group: string, words: (string | null | undefined)[], child: ReactNode) {
    entries.push({ key, group, text: normalizeSearch(words.filter(Boolean).join(' ')) })
    return <Matching key={key} keys={[key]}>{child}</Matching>
  }
  function cards(rows: PublicCard[], group: string, groupTitle: string) {
    return rows.map(row => searchable('card-' + row.id, group, [row.title, row.summary, row.synonyms, groupTitle], <Card {...row}/>))
  }
  const sectionsByType = new Map<string, ReactNode>()
  for (const block of blocks) {
    let content: ReactNode
    switch (block.blockType) {
      case 'infoHero':
        content = <section className="info-hero"><div><h1>{block.title}</h1>{block.subtitle && <p className="lead">{block.subtitle}</p>}
          {block.description?.split(/\n\s*\n/).map((p,i) => <p key={i}>{p}</p>)}</div><Photo image={media(block.image)} alt={block.alt}/></section>
        break
      case 'infoGuide': {
        const rows = (block.scenarios || []).flatMap(s => {
          const href = routeHref(guidePath, s.situation)
          return s.visible !== false && href ? [{ ...s, href }] : []
        })
        if (!rows.length && !block.button) break
        const key = 'guide', keys = rows.map(s => key + '-' + s.situation)
        groups.push({ key, title: block.title })
        const link = block.button && searchable('guide-main', key, [block.title, block.description, block.button],
          <a className="text-link" href={guidePath}>{block.button} <span aria-hidden="true">→</span></a>)
        if (link) keys.push('guide-main')
        content = <Matching keys={keys}><section className="info-guide"><Photo image={media(block.image)} alt={block.alt}/>
          <Heading {...block}/><div className="info-grid info-scenarios">{rows.map(s => searchable(key + '-' + s.situation, key,
            [block.title, s.title, s.synonyms], <Card title={s.title} href={s.href} icon={s.icon}/>))}</div>{link}</section></Matching>
        break
      }
      case 'infoTopics':
        if (materials.topics.length) content = <Matching keys={materials.topics.flatMap(t => t.cards.map(c => 'card-' + c.id))}>
          <section><Heading {...block}/>{materials.topics.map(topic => {
            const key = 'topic-' + topic.id
            groups.push({ key, title: topic.title })
            return <Matching key={key} keys={topic.cards.map(c => 'card-' + c.id)}><section className="info-topic">
              <Photo image={topic.image} alt={topic.alt}/><h3><Icon name={topic.icon}/>{topic.title}</h3>
              {topic.description && <p>{topic.description}</p>}<div className="info-grid">{cards(topic.cards, key, topic.title)}</div>
            </section></Matching>
          })}</section></Matching>
        break
      case 'infoArticles':
        if (materials.articles.length) {
          groups.push({ key: 'articles', title: block.title })
          content = <Matching keys={materials.articles.map(c => 'card-' + c.id)}><section><Heading {...block}/>
            <div className="info-grid">{cards(materials.articles, 'articles', block.title)}</div></section></Matching>
        }
        break
      case 'infoFaq': {
        const data = (block.questions || []).flatMap(row => {
          const faq = row.faq
          if (!faq || typeof faq !== 'object' || faq._status !== 'published' || !faq.question || !faq.answer) return []
          const card = materials.byId.get(idOf(row.material)!)
          return [{ id: faq.id, question: faq.question, answer: faq.answer, sortOrder: 0,
            href: card?.href || (row.guide ? guidePath : undefined), linkTitle: card?.title || 'Открыть пошаговую инструкцию' }]
        })
        if (data.length) content = <section><Heading {...block}/><FaqList result={{ data, error: false }}/></section>
        break
      }
      case 'infoCta': {
        const phone = phoneURL(company.phone)
        content = <section className="info-cta"><Heading {...block}/><p>{company.workingHours}</p><div className="info-actions">
          {block.callback && <CallbackButton label={block.callback} source="/info"/>}
          {phone && block.call && <a className="btn btn-secondary" href={phone}>{block.call}</a>}
        </div></section>
        break
      }
    }
    if (content) sectionsByType.set(block.blockType, content)
  }
  const search = blocks.find(b => b.blockType === 'infoSearch')
  if (search && entries.length) sectionsByType.set('infoSearch', <SearchControls {...search} groups={groups}/>)
  return <Filters entries={entries}>{!sectionsByType.has('infoHero') && <h1>Полезная информация</h1>}
    {blocks.map(b => sectionsByType.has(b.blockType) && <div className="info-section" key={b.blockType}>{sectionsByType.get(b.blockType)}</div>)}</Filters>
}
