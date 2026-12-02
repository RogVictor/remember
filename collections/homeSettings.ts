import type { Field, CollectionSlug } from 'payload'
import { hero, layout, headings, benefits, steps, calculator, contact } from '../src/home/defaults'
import { aboutIcons } from '../src/about/icons'

const copy = (name: string, label: string, defaultValue?: string): Field => ({
  name,
  label,
  type: 'text',
  defaultValue,
})
const picks = (name: string, label: string, relationTo: CollectionSlug, maxRows: number): Field => ({
  name,
  label,
  type: 'relationship',
  relationTo,
  hasMany: true,
  maxRows,
  maxDepth: 0,
  admin: {
    allowCreate: false,
    description: 'Выберите записи в порядке показа. Пустой список использует автоматическую подборку.',
  },
  filterOptions: { _status: { equals: 'published' } },
})
export const homeSettings: Field = {
  type: 'collapsible',
  label: 'Главная страница',
  admin: { condition: (data) => data.route === '/' },
  fields: [
    copy('homeTitle', 'Заголовок первого экрана', hero.title),
    copy('homeIntro', 'Описание первого экрана', hero.intro),
    {
      name: 'homeImage',
      label: 'Изображение первого экрана',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'По умолчанию используется изображение из настроек компании.' },
    },
    copy('homeHelp', 'Кнопка консультации', hero.help),
    copy('homeCalculate', 'Кнопка расчёта', hero.calculate),
    {
      name: 'homeSections',
      label: 'Порядок и видимость секций',
      type: 'array',
      defaultValue: layout,
      admin: {
        components: { RowLabel: '/app/(payload)/admin/components/HomeSectionLabel' },
        initCollapsed: true,
        description: 'Первый экран и памятка закреплены. Остальные секции можно перемещать или скрывать.',
      },
      validate: (value) =>
        !Array.isArray(value) ||
        new Set(value.map((row) => (row && typeof row === 'object' && 'kind' in row ? row.kind : null)))
          .size === value.length ||
        'Каждый раздел можно добавить один раз.',
      fields: [
        {
          name: 'kind',
          label: 'Секция',
          type: 'select',
          required: true,
          options: Object.entries(headings).map(([value, label]) => ({ value, label })),
        },
        copy('heading', 'Заголовок'),
        { name: 'visible', label: 'Показывать', type: 'checkbox', defaultValue: true },
      ],
    },
    picks('homeServices', 'Основные услуги', 'services', 8),
    picks('homeCategories', 'Категории товаров', 'product-categories', 6),
    picks('homeMaterials', 'Полезные материалы', 'info-articles', 4),
    picks('homeQuestions', 'Вопросы', 'faqs', 8),
    copy('homePackageIntro', 'Описание блока комплексов'),
    copy('homeCalculatorIntro', 'Описание калькулятора', calculator.description),
    copy('homeCalculatorButton', 'Кнопка калькулятора', calculator.button),
    copy('homeContactIntro', 'Описание консультации', contact.description),
    copy('homeContactButton', 'Кнопка финальной консультации', contact.button),
    {
      name: 'homeBenefits',
      label: 'Преимущества',
      type: 'array',
      defaultValue: benefits,
      fields: [
        { name: 'icon', label: 'Иконка', type: 'select', options: Object.keys(aboutIcons) },
        copy('title', 'Заголовок'),
        copy('description', 'Описание'),
      ],
    },
    {
      name: 'homeSteps',
      label: 'Этапы работы',
      type: 'array',
      defaultValue: steps,
      fields: [copy('title', 'Название'), copy('description', 'Описание')],
    },
  ],
}
