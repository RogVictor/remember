import type { Field } from 'payload'
import { formats } from '../src/funeral/model'

export const funeralPackages: Field = {
  type: 'collapsible',
  label: 'Комплексы ритуальных услуг',
  admin: { condition: data => data.route === '/funeral' },
  fields: [
    {
      name: 'funeralExpenses', label: 'Пояснение о сторонних расходах', type: 'textarea',
      required: true, admin: { condition: data => data.route === '/funeral' },
    },
    {
      name: 'funeralPackages', label: 'Комплексы в порядке показа', type: 'array',
      labels: { singular: 'Комплекс', plural: 'Комплексы' },
      admin: { initCollapsed: true, description: 'Перетащите карточки, чтобы изменить порядок.' },
      fields: [
        { name: 'format', label: 'Способ погребения', type: 'select', required: true,
          options: Object.entries(formats).map(([value, label]) => ({ value, label })) },
        { name: 'title', label: 'Название', type: 'text', required: true, maxLength: 160 },
        { name: 'description', label: 'Краткое описание', type: 'textarea', required: true },
        { name: 'amount', label: 'Стоимость от, ₽', type: 'number', required: true, min: 1 },
        { name: 'included', label: 'Что включено (по одной позиции на строку)', type: 'textarea', required: true },
        { name: 'optional', label: 'Что можно добавить (по одной позиции на строку)', type: 'textarea' },
        { name: 'recommended', label: 'Рекомендуемый комплекс', type: 'checkbox' },
        { name: 'visible', label: 'Показывать карточку', type: 'checkbox', defaultValue: true },
      ],
    },
  ],
}
