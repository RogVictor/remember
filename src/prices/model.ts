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
  const lines = chosen.map(({ item, quantity }) => {
    if (chosen.length > 1 && (item.standalone || item.incompatible.some((id) => seen.has(id))))
      throw new EstimateError(
        'Состав этих услуг может пересекаться. Выберите их отдельно или уточните состав у специалиста.',
      )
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
    const low = amount(lower),
      high = amount(upper)
    if (low != null) {
      numeric = true
      min += low
      max += high ?? low
    }
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max))
      throw new EstimateError('Сумма превышает предел расчёта.')
    if (priceType === 'from') open = true
    const subtotal =
      low == null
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
      min: low == null ? null : low / 100,
      max: priceType === 'from' || high == null ? null : high / 100,
    }
  })
  const total = !numeric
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
    min: numeric ? min / 100 : null,
    max: numeric && !open ? max / 100 : null,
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
