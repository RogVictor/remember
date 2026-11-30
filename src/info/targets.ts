import { guidePath, isSituation } from '../guide/data'
import { formats } from '../funeral/model'
import { isStaticRoute, landingPath } from '../seo/routes'

export const targetLabels = { page: 'Страница', service: 'Услуга', serviceCategory: 'Категория услуг', product: 'Товар', route: 'Раздел сайта' }
export type Target = Partial<Record<keyof typeof targetLabels | 'targetType' | 'situation' | 'format' | 'heading', unknown>>
export const idOf = (value: unknown): number | null => {
  const id = value && typeof value === 'object' && 'id' in value ? value.id : value
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null
}

export function routeHref(route: unknown, situation?: unknown, format?: unknown) {
  if (typeof route !== 'string' || !isStaticRoute(route) || route === '/info') return null
  if (situation) return route === guidePath && !format && isSituation(situation) ? guidePath + '?situation=' + situation + '#situations' : null
  if (format) return route === '/funeral' && typeof format === 'string' && Object.hasOwn(formats, format) ? route + '?format=' + format + '#offers' : null
  return route
}

export function validTarget(target: Target) {
  const type = target.targetType ?? 'page'
  if (typeof type !== 'string' || !Object.hasOwn(targetLabels, type)) return false
  if (Object.keys(targetLabels).some(key => key !== type && target[key as keyof Target] != null && target[key as keyof Target] !== '')) return false
  if (type === 'route') return Boolean(routeHref(target.route, target.situation, target.format))
  return !target.situation && !target.format && idOf(target[type as keyof Target]) !== null
}

export type TargetIndex = {
  pages: Map<number, string>
  reviewed: Map<number, string>
  serviceLinks: ReadonlyMap<string | number, string>
  categoryLinks: ReadonlyMap<string | number, string>
  products: Set<number>
  about: boolean
  headings: Map<string, { title: string; id: string }[]>
  canonicals: Map<string, string>
}
export function resolveTarget(target: Target, index: TargetIndex): string | null {
  if (!validTarget(target)) return null
  const type = target.targetType ?? 'page'
  if (type === 'route') return target.route === '/about' && !index.about ? null : routeHref(target.route, target.situation, target.format)
  const id = idOf(target[type as keyof Target])!
  if (type === 'product') return index.products.has(id) ? '/products#product-' + id : null
  const path = type === 'page' ? index.pages.get(id) : type === 'service' ? index.serviceLinks.get(id) : index.categoryLinks.get(id)
  if (!path || landingPath(path.slice(1)) !== path) return null
  if (typeof target.heading === 'string' && type !== 'page') {
    const expected = target.heading.trim()
    const matches = index.headings.get(path)?.filter(row => row.title === expected)
    if (matches?.length === 1) return path + '#' + matches[0].id
  }
  return path
}
export function materialKey(href: string, index: TargetIndex) {
  const path = href.split(/[?#]/, 1)[0]
  return (index.canonicals.get(path) || path) + href.slice(path.length)
}
