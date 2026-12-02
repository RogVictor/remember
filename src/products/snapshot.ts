import type { Payload, Where } from 'payload'
import type { Product, ProductCategory } from '../../payload-types'
import { currentPrice, publicGroups, validChoices, validLine, type ProductSnapshot } from './model'

export class ProductSelectionError extends Error {}
export const catalogWhere = (categoryIds: number[]): Where => ({and: [
  { _status: {equals: 'published'} },
  { or: [{isAvailable: {equals: true}}, {and: [{isAvailable: {exists: false}}, {available: {not_equals: false}}]}] },
  { or: [{productCategory: {exists: false}}, ...(categoryIds.length ? [{productCategory: {in: categoryIds}}] : [])] },
]})
export async function productSnapshot(payload: Payload, raw: unknown): Promise<ProductSnapshot[]> {
  if (!Array.isArray(raw) || !raw.length || raw.length > 250 || !raw.every(validLine)) {
    throw new ProductSelectionError('Проверьте позиции и количество в подборке.')
  }
  const categories = await payload.find({collection: 'product-categories', overrideAccess: false, depth: 0,
    pagination: false, select: {id: true}})
  const {docs} = await payload.find({collection: 'products', overrideAccess: false, draft: false, depth: 0, pagination: false,
    where: {and: [catalogWhere((categories.docs as ProductCategory[]).map(c => c.id)), {id: {in: raw.map(l => l.productId)}}]},
    select: {title: true, slug: true, priceType: true, startingPrice: true, price: true, priceMin: true, priceMax: true, optionGroups: true}})
  const byId = new Map((docs as Product[]).map(p => [p.id, p]))
  return raw.map(line => {
    const product = byId.get(line.productId)
    if (!product) throw new ProductSelectionError('Один из товаров снят с публикации. Обновите страницу и отредактируйте подборку.')
    const groups = publicGroups(product)
    if (!validChoices(groups, line.options)) throw new ProductSelectionError('Варианты товара «' + product.title + '» изменились. Обновите страницу и уточните выбор.')
    return {productId: product.id, title: product.title, slug: product.slug, quantity: line.quantity,
      options: groups.flatMap(g => {
        const choice = g.choices.find(v => v.id === line.options[g.id])
        return choice ? [{group: g.label, value: choice.label}] : []
      }), ...currentPrice(product)}
  })
}
