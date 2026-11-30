import type { Page } from '../../payload-types'
import { record } from '../seo/content'

type Content = NonNullable<Page['content']>
type Node = Content['root']['children'][number]
type Section = { title: string; id: string; nodes: Node[]; faq?: boolean }

function headingText(value: unknown): string {
  const node = record(value)
  if (typeof node?.text === 'string') return node.text
  return Array.isArray(node?.children) ? node.children.map(headingText).join('') : ''
}

export function articleSections(nodes: Node[]) {
  const sections: Section[] = [{ title: '', id: '', nodes: [] }]
  for (const node of nodes) {
    const categoryBlock = node.type === 'block' && record(node.fields)?.blockType === 'category-services'
    const title = categoryBlock ? 'Услуги направления' : node.type === 'heading' && node.tag === 'h2' ? headingText(node).trim() : ''
    if (title) sections.push({ title, id: 'section-' + sections.length, nodes: [], faq: /^(частые вопросы|часто задаваемые вопросы|faq)$/i.test(title) })
    sections[sections.length - 1].nodes.push(node)
  }
  return sections
}

export function editorialContent(content: Content, title: string): Content {
  const children = content.root.children
  const first = children[0]
  if (first?.type !== 'heading' || first.tag !== 'h1' || headingText(first).trim() !== title.trim()) return content
  return { ...content, root: { ...content.root, children: children.slice(1) } }
}
