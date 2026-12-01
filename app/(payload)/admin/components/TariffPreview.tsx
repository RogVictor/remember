'use client'
import { useFormFields } from '@payloadcms/ui'
import { formatTariff, type Price } from '@/prices/model'
export default function TariffPreview() {
  const values = useFormFields(([fields]) =>
    ['priceType', 'price', 'priceMin', 'priceMax'].map((key) => fields[key]?.value),
  )
  return (
    <p>
      Публичный формат ·{' '}
      {formatTariff({
        priceType: values[0],
        price: values[1],
        priceMin: values[2],
        priceMax: values[3],
      } as Price)}
    </p>
  )
}
