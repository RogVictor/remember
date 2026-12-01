import type { PriceItem } from '../../payload-types'

export type Price = Pick<PriceItem, 'priceType' | 'price' | 'priceMin' | 'priceMax'>
export type Tariff = Price & {
  id: number
  service: number
  title: string
  category: string
  categoryId: number | string
  href: string
  unit: string
  terms: string
  approved: boolean
  calculator: boolean
  showOnService: boolean
  quantityLimit: number
  standalone: boolean
  includesTariffs?: number[]
  compositionComplete?: boolean
  groups?: { members: number[]; reason: string }[]
  incompatible: number[]
}
const rub = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
export const money = (value: number) => rub.format(value) + ' ₽'
export function formatTariff(p: Price) {
  switch (p.priceType) {
    case 'from':
      return p.priceMin == null ? 'Укажите начальную цену' : 'от ' + money(p.priceMin)
    case 'fixed':
      return p.price == null ? 'Укажите фиксированную цену' : money(p.price)
    case 'range':
      return p.priceMin == null || p.priceMax == null
        ? 'Укажите обе границы'
        : money(p.priceMin) + ' – ' + money(p.priceMax)
    case 'free':
      return 'Бесплатно'
    case 'included':
      return 'Входит в комплекс'
    case 'external':
      return 'По тарифам учреждения'
    default:
      return 'По запросу'
  }
}
export const isMarket = (p: Pick<Tariff, 'approved' | 'priceType'>) =>
  !p.approved && ['from', 'fixed', 'range'].includes(p.priceType)
export type Selection = { id: number; quantity: number }
export class EstimateError extends Error {}
export function conflictReason(item: Tariff, selected: Tariff[]) {
  for (const other of selected) {
    if (item.id === other.id) continue
    const group = item.groups?.find((rule) => rule.members.includes(other.id))
    if (group || item.incompatible.includes(other.id) || other.incompatible.includes(item.id)) {
      return 'Недоступно вместе с «' + other.title + '». ' + (group?.reason || 'Эти позиции несовместимы.')
    }
  }
  return ''
}
export function calculate(items: Tariff[], input: unknown, directService?: string) {
  if (!Array.isArray(input) || !input.length || input.length > 100)
    throw new EstimateError('Выберите от одной до ста услуг.')
  const seen = new Set<number>()
  const chosen = input.map((choice: Selection) => {
    const item = items.find((row) => row.id === choice?.id)
    if (
      !item ||
      (!item.calculator && !(input.length === 1 && item.showOnService && item.href === directService))
    )
      throw new EstimateError('Позиция недоступна. Обновите выбор услуг.')
    if (seen.has(item.id)) throw new EstimateError('Измените количество уже выбранной услуги.')
    seen.add(item.id)
    if (!Number.isSafeInteger(choice.quantity) || choice.quantity < 1 || choice.quantity > item.quantityLimit)
      throw new EstimateError('Проверьте количество для услуги «' + item.title + '».')
    return { item, quantity: choice.quantity }
  })
  let min = 0,
    max = 0,
    open = false,
    numeric = false
  const selected = chosen.map(({ item }) => item)
  const bundles = selected.filter((item) => item.standalone)
  const coveredBy = (item: Tariff) =>
    bundles.filter((bundle) => bundle.id !== item.id && bundle.includesTariffs?.includes(item.id))
  // Membership confirms a service, but the CMS has no allowance for additional units.
  const uncertainQuantity = chosen.some(({ item, quantity }) => quantity > 1 && coveredBy(item).length > 0)
  // Resolve nested bundles from the outermost inwards. Unresolved bundles form or depend on a cycle.
  const unresolved = new Set(bundles)
  while (unresolved.size) {
    const roots = [...unresolved].filter((bundle) =>
      coveredBy(bundle).every((parent) => !unresolved.has(parent)),
    )
    if (!roots.length) break
    for (const root of roots) unresolved.delete(root)
  }
  const clarify =
    uncertainQuantity ||
    unresolved.size > 0 ||
    bundles.some((bundle) =>
      selected.some(
        (extra) =>
          extra.id !== bundle.id &&
          !bundle.includesTariffs?.includes(extra.id) &&
          (!bundle.compositionComplete ||
            (extra.standalone && extra.includesTariffs?.some((id) => bundle.includesTariffs?.includes(id)))),
      ),
    )
  const lines = chosen.map(({ item, quantity }) => {
    const conflict = conflictReason(item, selected)
    if (conflict)
      throw new EstimateError('«' + item.title + '». ' + conflict + ' Скорректируйте выбор услуг.')
    const covered = !unresolved.has(item) && coveredBy(item).length > 0
    const { id, service, title, priceType, unit, approved, terms } = item
    const lower =
      priceType === 'fixed'
        ? item.price
        : ['from', 'range'].includes(priceType)
          ? item.priceMin
          : priceType === 'free'
            ? 0
            : null
    const upper = priceType === 'range' ? item.priceMax : lower
    const amount = (value: number | null | undefined) => {
      if (value == null) return null
      const cents = Math.round(value * 100) * quantity
      if (value < 0 || !Number.isSafeInteger(cents))
        throw new EstimateError('Сумма превышает предел расчёта.')
      return cents
    }
    const low = covered ? 0 : amount(lower),
      high = covered ? 0 : amount(upper)
    if (low != null && !covered) {
      numeric = true
      min += low
      max += high ?? low
    }
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max))
      throw new EstimateError('Сумма превышает предел расчёта.')
    if (!covered && priceType === 'from') open = true
    const subtotal = covered
      ? quantity > 1
        ? 'Входит в выбранный комплекс · количество требует уточнения'
        : 'Входит в выбранный комплекс'
      : low == null
        ? formatTariff(item)
        : formatTariff({ priceType, price: low / 100, priceMin: low / 100, priceMax: (high ?? low) / 100 })
    return {
      id,
      service,
      title,
      quantity,
      unit,
      priceType,
      approved,
      terms,
      unitPrice: formatTariff(item),
      subtotal,
      ...(clarify && (!covered || quantity > 1) && { clarification: true }),
      min: low == null ? null : low / 100,
      max: (!covered && priceType === 'from') || high == null ? null : high / 100,
    }
  })
  const total = clarify
    ? 'Требуется уточнение состава комплекса'
    : !numeric
      ? 'По запросу'
      : open
        ? 'от ' + money(min / 100)
        : min === max
          ? money(min / 100)
          : money(min / 100) + ' – ' + money(max / 100)
  return {
    lines,
    total,
    market: chosen.some(({ item }) => isMarket(item)),
    min: numeric && !clarify ? min / 100 : null,
    max: numeric && !clarify && !open ? max / 100 : null,
  }
}
export type Estimate = ReturnType<typeof calculate>
export function estimateText(estimate: Estimate) {
  return [
    ...estimate.lines.map(
      (l) =>
        l.title +
        ' · ' +
        l.unitPrice +
        ' × ' +
        l.quantity +
        ' (' +
        l.unit +
        ') · ' +
        l.subtotal +
        (l.clarification ? ' · возможное пересечение состава, требуется уточнение' : '') +
        (isMarket(l) ? ' · рыночный ориентир' : ''),
    ),
    'Сумма рассчитанных позиций: ' + estimate.total,
    ...estimate.lines.filter((l) => l.min == null).map((l) => 'Дополнительно рассчитывается: ' + l.title),
  ].join('\n')
}
// The confirmation token represents the displayed conditions; the server independently rebuilds the snapshot.
export function estimateVersion(estimate: Estimate) {
  let hash = 2166136261
  for (const char of JSON.stringify(estimate)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(16)
}
