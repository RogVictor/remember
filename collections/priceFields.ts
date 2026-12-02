import type { Field } from 'payload'

type PriceData = {
  price?: unknown
  priceMax?: unknown
  priceMin?: unknown
  priceType?: unknown
}

const isPriceData = (value: unknown): value is PriceData =>
  typeof value === 'object' && value !== null

const isNonnegativeNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

const validatePriceConfiguration = (
  priceType: unknown,
  siblingData: unknown,
): true | string => {
  if (!isPriceData(siblingData)) return 'Проверьте заполнение цены.'

  if (priceType === 'fixed') {
    return isNonnegativeNumber(siblingData.price)
      ? true
      : 'Укажите неотрицательную фиксированную цену.'
  }

  if (priceType === 'range') {
    if (!isNonnegativeNumber(siblingData.priceMin)) {
      return 'Укажите неотрицательную минимальную цену.'
    }
    if (!isNonnegativeNumber(siblingData.priceMax)) {
      return 'Укажите неотрицательную максимальную цену.'
    }
    if (siblingData.priceMin > siblingData.priceMax) {
      return 'Минимальная цена не может быть выше максимальной.'
    }
    return true
  }

  return priceType === 'on-request' ? true : 'Выберите тип цены.'
}

const validatePriceField = (
  field: 'price' | 'priceMin' | 'priceMax',
  value: unknown,
  siblingData: unknown,
): true | string => {
  if (!isPriceData(siblingData)) return true

  if (field === 'price' && siblingData.priceType === 'fixed') {
    return isNonnegativeNumber(value)
      ? true
      : 'Укажите неотрицательную фиксированную цену.'
  }

  if (field === 'priceMin' && siblingData.priceType === 'range') {
    if (!isNonnegativeNumber(value)) return 'Укажите неотрицательную минимальную цену.'
    if (
      isNonnegativeNumber(siblingData.priceMax) &&
      value > siblingData.priceMax
    ) {
      return 'Минимальная цена не может быть выше максимальной.'
    }
  }

  if (field === 'priceMax' && siblingData.priceType === 'range') {
    if (!isNonnegativeNumber(value)) return 'Укажите неотрицательную максимальную цену.'
    if (
      isNonnegativeNumber(siblingData.priceMin) &&
      siblingData.priceMin > value
    ) {
      return 'Максимальная цена не может быть ниже минимальной.'
    }
  }

  return true
}

const validatePriceTypeField = (
  value: unknown,
  { siblingData }: { siblingData: unknown },
): true | string => validatePriceConfiguration(value, siblingData)

const validatePriceNumberField = (
  field: 'price' | 'priceMin' | 'priceMax',
  value: unknown,
  { siblingData }: { siblingData: unknown },
): true | string => validatePriceField(field, value, siblingData)

const createPriceFieldValidator = (
  field: 'price' | 'priceMin' | 'priceMax',
): ((value: unknown, options: { siblingData: unknown }) => true | string) =>
  (value, options) => validatePriceNumberField(field, value, options)

export const createPriceFields = (tariff = false, product = false): Field[] => [
  {
    name: 'priceType',
    type: 'select',
    required: true,
    defaultValue: product ? 'on_request' : 'on-request',
    label: 'Тип цены',
    options: [
      { label: 'Фиксированная цена', value: 'fixed' },
      { label: 'Диапазон', value: 'range' },
      { label: tariff || product ? 'По запросу (прежний формат)' : 'По запросу', value: 'on-request' },
      ...(product ? [{ label: 'От', value: 'from' }, { label: 'По запросу', value: 'on_request' }] : []),
      ...(tariff ? [
        { label: 'От', value: 'from' }, { label: 'По запросу', value: 'request' },
        { label: 'Бесплатно', value: 'free' }, { label: 'Входит в комплекс', value: 'included' },
        { label: 'Сторонний тариф', value: 'external' },
      ] : []),
    ],
    validate: (value: unknown, options: {siblingData:unknown}) => {
      if (product && value === 'on_request') return true
      if (product && value === 'from') {
        const amount = (options.siblingData as { startingPrice?: unknown }).startingPrice
        return isNonnegativeNumber(amount) && amount > 0 || 'Укажите положительную начальную цену.'
      }
      if (tariff) {
        const row = options.siblingData as PriceData & { includedIn?: unknown }
        const amounts = value === 'fixed' ? [row.price] : value === 'range' ? [row.priceMin,row.priceMax] : value === 'from' ? [row.priceMin] : []
        if (amounts.some(n => typeof n === 'number' && (!Number.isSafeInteger(Math.round(n*100)) || Math.round(n*100)/100 !== n || n>1e8))) return 'Введите сумму до 100 млн ₽ с точностью до копейки.'
        if (value === 'from') return isNonnegativeNumber(row.priceMin) && row.priceMin > 0 || 'Укажите положительную начальную цену.'
        if (value === 'included') return Boolean(row.includedIn) || 'Укажите комплекс.'
        if (['request','external','free'].includes(String(value))) return true
        if (value === 'fixed' && row.price === 0 || value === 'range' && row.priceMin === 0) return 'Для бесплатной услуги выберите тип «Бесплатно».'
      }
      return validatePriceTypeField(value, options)
    },
  },
  {
    name: 'price',
    type: 'number',
    min: 0,
    label: 'Цена, ₽',
    validate: createPriceFieldValidator('price'),
    admin: {
      condition: (_, siblingData) => siblingData?.priceType === 'fixed',
    },
  },
  {
    name: 'priceMin',
    type: 'number',
    min: 0,
    label: 'Цена от, ₽',
    validate: createPriceFieldValidator('priceMin'),
    admin: {
      condition: (_, siblingData) => siblingData?.priceType === 'range' || (tariff && siblingData?.priceType === 'from'),
    },
  },
  {
    name: 'priceMax',
    type: 'number',
    min: 0,
    label: 'Цена до, ₽',
    validate: createPriceFieldValidator('priceMax'),
    admin: {
      condition: (_, siblingData) => siblingData?.priceType === 'range',
    },
  },
]
