import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Media, Product, ProductCategory } from '../../payload-types'
import { media, richText, relationshipID } from '../lib/cms'
import { productOfferLinks } from '../funeral/data'
import { currentPrice, publicGroups, type CatalogItem } from './model'
import { catalogWhere } from './snapshot'

function photo(asset: Media | number | null | undefined) {
  return asset && typeof asset === 'object' && (!asset.mimeType || asset.mimeType.startsWith('image/')) ? media(asset) : null
}

export function categoryCover(row: Pick<ProductCategory, 'image' | 'seedKey' | 'title'>) {
  return photo(row.image) ?? {url: row.seedKey ? '/products/' + encodeURIComponent(row.seedKey) + '.webp' : '/products/catalog.webp', alt: 'Обложка категории «' + row.title + '»'}
}

export const catalogCategories = cache(async () => {
  const payload = await getPayload({config})
  const result = await payload.find({collection: 'product-categories', overrideAccess: false, draft: false,
    pagination: false, depth: 1, sort: ['sortOrder', 'id'], populate: { 'product-categories': { slug: true } }})
  return (result.docs as ProductCategory[]).map(row => ({
    ...row, image: categoryCover(row),
    ogImage: photo(row.ogImage), related: (row.related ?? []).map(relationshipID),
  }))
})
export type Category = Awaited<ReturnType<typeof catalogCategories>>[number]

export const catalogData = cache(async () => {
  const [payload, categories, links] = await Promise.all([getPayload({config}), catalogCategories(), productOfferLinks()])
  const {docs} = await payload.find({collection: 'products', overrideAccess: false, draft: false, pagination: false,
    where: catalogWhere(categories.map(c => c.id)), depth: 1, sort: ['sortOrder','id'], populate: {'product-categories': { slug: true }}})
  const items = (docs as Product[]).map(p => {
    const categoryId = Number(relationshipID(p.productCategory)) || null
    const category = categories.find(c => c.id === categoryId)
    const images = [p.mainImage, ...(p.images ?? []), ...(p.gallery ?? [])].map(photo).filter(v => v !== null)
    const item: CatalogItem = {
      id: p.id, title: p.title, slug: p.slug, categoryId, category: category?.title || p.category || '',
      sku: p.sku, summary: p.summary, description: richText(p.description), recommended: !!p.recommended,
      images: [...new Map(images.map(img => [img.url, img])).values()], cover: category?.image ?? { url: '/products/catalog.webp', alt: 'Обложка каталога' },
      groups: publicGroups(p).map(group => {
        const choices = p.optionGroups?.find(g => g.id === group.id)?.choices
        return {...group, choices: group.choices.map(choice => ({
          ...choice, image: photo(choices?.find(c => c.id === choice.id)?.image) ?? undefined,
        }))}
      }), demonstrationNotice: p.demonstrationNotice, specifications: p.specifications ?? [], offers: links.get(p.id) ?? [], ...currentPrice(p),
    }
    return {...item, seoTitle: p.seoTitle, seoDescription: p.seoDescription, updatedAt: p.updatedAt}
  })
  return {categories, items}
})
