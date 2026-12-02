import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getServiceCatalog, getStaticSeo, relationshipID } from '../lib/cms'
import type { Tariff } from './model'
import type { SiteSeo, PriceItem } from '../../payload-types'

export type PriceSection = NonNullable<SiteSeo['priceSections']>[number]
export const getTariffs = cache(async (serviceIds?: number[]): Promise<Tariff[]> => {
  const payload = await getPayload({ config })
  const [{ docs }, catalog, settings] = await Promise.all([
    payload.find({
      collection: 'price-items',
      overrideAccess: false,
      draft: false,
      depth: 0,
      pagination: false,
      sort: ['sortOrder', 'id'],
      where: { service: serviceIds ? { in: serviceIds } : { exists: true } },
    }),
    getServiceCatalog(),
    getStaticSeo('/prices'),
  ])
  const groups = (settings?.compatibilityGroups || [])
    .filter((group) => group.active && group.rule === 'exclusive')
    .map((group) => ({
      members: (group.members || []).map((m) => Number(relationshipID(m))),
      reason: group.reason,
    }))
  const rows = docs as PriceItem[]
  const includedIds = rows
    .filter((r) => r.priceType === 'included')
    .map((r) => relationshipID(r.includedIn))
    .filter((id) => id != null)
  const includedOffers = includedIds.length
    ? (
        await payload.find({
          collection: 'funeral-offers',
          overrideAccess: false,
          depth: 0,
          pagination: false,
          where: { id: { in: includedIds } },
          select: { title: true },
        })
      ).docs
    : []
  const categoryByService = new Map(catalog.groups.flatMap((g) => g.services.map((s) => [s.id, g] as const)))
  return rows.flatMap((row) => {
    const service = Number(relationshipID(row.service))
    const href = catalog.serviceLinks.get(service),
      group = categoryByService.get(service)
    if (!href || group?.categoryId == null) return []
    const included =
      row.priceType === 'included' && includedOffers.find((o) => o.id === relationshipID(row.includedIn))
    if (row.priceType === 'included' && !included) return []
    return [
      {
        id: row.id,
        service,
        href,
        title: row.title,
        category: group.title,
        categoryId: group.categoryId,
        priceType: row.priceType,
        price: row.priceType === 'fixed' ? row.price : null,
        priceMin: ['from', 'range'].includes(row.priceType) ? row.priceMin : null,
        priceMax: row.priceType === 'range' ? row.priceMax : null,
        unit: row.unit || 'услуга',
        terms: [included && 'Комплекс «' + included.title + '».', row.description, row.terms]
          .filter(Boolean)
          .join(' '),
        approved: row.approved === true,
        calculator: row.calculator !== false,
        showOnService: row.showOnService !== false,
        quantityLimit: row.quantityLimit || 1,
        standalone: !!row.standalone,
        groups: groups.filter((group) => group.members.includes(row.id)),
        includesTariffs: (row.includesTariffs || []).map((m) => Number(relationshipID(m))),
        compositionComplete: !!row.compositionComplete,
        incompatible: (row.incompatible || []).map((r) => Number(relationshipID(r))),
      },
    ]
  })
})
export async function selectedLegacyTariffs(section?: PriceSection) {
  const cards = section?.cards?.filter((card) => card.visible !== false && card.tariff) || []
  if (!cards.length) return []
  const payload = await getPayload({ config })
  const ids = cards.map((c) => relationshipID(c.tariff))
  const { docs } = await payload.find({
    collection: 'price-items',
    depth: 0,
    overrideAccess: false,
    draft: false,
    pagination: false,
    where: { id: { in: ids }, service: { exists: false } },
  })
  return cards.flatMap((card) => {
    const item = (docs as PriceItem[]).find((d) => d.id === relationshipID(card.tariff))
    return item ? [{ card, item }] : []
  })
}
export function calculatorVisible(settings: SiteSeo | null) {
  return Boolean(
    settings?.pricesInitialized &&
    settings.priceSections?.some((b) => b.kind === 'calculator' && b.visible !== false),
  )
}
export async function estimateTariffs(source: string) {
  const [settings, items] = await Promise.all([getStaticSeo('/prices'), getTariffs()])
  if (source === '/prices') return calculatorVisible(settings) ? items.filter((i) => i.calculator) : []
  if (
    !settings?.pricesInitialized ||
    settings.servicePricing?.visible === false ||
    settings.servicePricing?.showExact === false
  )
    return []
  return items.filter((i) => i.href === source && i.showOnService)
}
