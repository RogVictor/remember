import type { Product } from '../../payload-types'
import type { CMSMedia } from '../lib/cms-types'

export const priceNotice = 'Указана ориентировочная стоимость от. Наличие, комплектация и итоговая стоимость уточняются у специалиста.'
export const productPath = (slug: string) => '/products/' + encodeURIComponent(slug)
export const categoryPath = (slug: string) => '/products/category/' + encodeURIComponent(slug)
export const pageSize = 12
export const catalogPagePath = (path: string, page: number) => page > 1 ? path + '?page=' + page : path
export const quantityLimit = 99
export type Price = { priceType: Product['priceType']; amount: number | null; maximum?: number | null }
export function currentPrice(p: Product): Price {
  return { priceType: p.priceType, amount: (p.priceType === 'from' ? p.startingPrice : p.priceType === 'fixed' ? p.price : p.priceType === 'range' ? p.priceMin : null) ?? null,
    ...(p.priceType === 'range' && { maximum: p.priceMax }) }
}
const rubles = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2})
export function priceLabel(price: Price) {
  if (price.amount == null) return 'По запросу'
  const amount = rubles.format(price.amount)
  if (price.priceType === 'range' && price.maximum != null) return amount + ' – ' + rubles.format(price.maximum) + ' ₽'
  return (price.priceType === 'from' ? 'от ' : '') + amount + ' ₽'
}
export type Group = { id: string; label: string; required: boolean; choices: { id: string; label: string; image?: CMSMedia; startingPrice?: number | null }[] }
export function selectedPrice(base: Price, groups: Group[], options: Choices): Price {
  for (const group of groups) {
    const choice = group.choices.find(c => c.id === options[group.id])
    if (choice?.startingPrice != null) return {priceType: 'from', amount: choice.startingPrice}
  }
  return base
}
export function publicGroups(product: Product): Group[] {
  return (product.optionGroups ?? []).flatMap(g => g.id && g.visible !== false ? [{
    id: g.id, label: g.label, required: !!g.required,
    choices: g.choices.flatMap(v => v.id ? [{ id: v.id, label: v.label, startingPrice: v.startingPrice }] : []),
  }] : [])
}
export type CatalogItem = Price & {
  id: number; slug: string; title: string; summary?: string | null; description?: string | null;
  categoryId: number | null; category: string; sku?: string | null; recommended: boolean;
  images: CMSMedia[]; cover: CMSMedia; groups: Group[]; demonstrationNotice?: string | null; specifications: NonNullable<Product['specifications']>;
  offers: {title: string; href: string}[]
}
export type Choices = Record<string, string>
export type SelectionLine = { productId: number; quantity: number; options: Choices }
export type ProductSnapshot = Price & { productId: number; title: string; slug: string; quantity: number; options: {group: string; value: string}[] }

export function validLine(value: unknown): value is SelectionLine {
  if (!value || typeof value !== 'object') return false
  const row = value as SelectionLine
  return Number.isSafeInteger(row.productId) && row.productId > 0 && Number.isInteger(row.quantity) && row.quantity > 0 && row.quantity <= quantityLimit &&
    !!row.options && typeof row.options === 'object' && !Array.isArray(row.options) && Object.entries(row.options).every(([k,v]) => k.length > 0 && typeof v === 'string' && v.length > 0)
}
export function validChoices(groups: Group[], options: Choices) {
  return groups.every(g => !g.required || Object.hasOwn(options, g.id)) &&
    Object.entries(options).every(([gid, vid]) => groups.find(g => g.id === gid)?.choices.some(v => v.id === vid))
}
