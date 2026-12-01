import type { Field } from 'payload'
import { title, description, visible, icon, imageFields } from './infoFields'

const text = (name: string, label: string): Field => ({ name, label, type: 'text' })
const flag = (name: string, label: string, defaultValue = true): Field => ({
  name,
  label,
  type: 'checkbox',
  defaultValue,
})
const types = {
  hero: 'Первый экран',
  benefits: 'Преимущества',
  formats: 'Основные форматы',
  list: 'Прайс-лист',
  note: 'Пояснение',
  calculator: 'Калькулятор',
  offers: 'Комплексы',
  factors: 'Состав стоимости',
  steps: 'Этапы',
  support: 'Государственная поддержка',
  documents: 'PDF-документы',
  faq: 'Частые вопросы',
  contact: 'Консультация',
}
const sectionIs = (...kinds: string[]) => ({
  condition: (_: unknown, row: { kind?: string }) => kinds.includes(row.kind || ''),
})
const target: Field[] = [
  { name: 'page', label: 'Посадочная страница', type: 'relationship', relationTo: 'pages' },
  {
    name: 'route',
    label: 'Системный раздел',
    type: 'select',
    options: ['/products', '/funeral', '/services', '/prices', '/info'],
  },
]
const protectedRead = {
  read: ({ req }: { req: { user?: unknown; context: Record<string, unknown> } }) =>
    Boolean(req.user || req.context.pricesRendering),
}
export const pricesSettings: Field = {
  type: 'collapsible',
  label: 'Цены и расчёт стоимости',
  admin: { condition: (data) => data.route === '/prices' },
  fields: [
    {
      name: 'pricesInitialized',
      type: 'checkbox',
      admin: { hidden: true },
      hooks: {
        beforeChange: [
          ({ value, data }) => value || Boolean(data?.route === '/prices' && data?.priceSections?.length),
        ],
      },
    },
    {
      name: 'compatibilityGroups',
      label: 'Группы совместимости тарифов',
      type: 'array',
      access: protectedRead,
      fields: [
        { name: 'title', label: 'Название группы', type: 'text', required: true },
        {
          name: 'note',
          label: 'Внутреннее описание',
          type: 'textarea',
          access: { read: ({ req }) => Boolean(req.user) },
        },
        {
          name: 'rule',
          label: 'Тип правила',
          type: 'select',
          required: true,
          defaultValue: 'exclusive',
          options: [{ label: 'Только одна услуга из группы', value: 'exclusive' }],
        },
        flag('active', 'Правило активно'),
        {
          name: 'members',
          label: 'Тарифные позиции',
          type: 'relationship',
          relationTo: 'price-items',
          hasMany: true,
          required: true,
          minRows: 2,
          maxDepth: 0,
        },
        { name: 'reason', label: 'Публичное пояснение', type: 'text', required: true },
      ],
    },
    {
      name: 'priceSections',
      label: 'Секции страницы в порядке показа',
      type: 'array',
      access: protectedRead,
      admin: { initCollapsed: true },
      validate: (rows) =>
        !Array.isArray(rows) ||
        new Set(rows.map((row) => (row as { kind: string }).kind)).size === rows.length ||
        'Каждая секция может быть добавлена один раз.',
      fields: [
        {
          name: 'kind',
          type: 'select',
          label: 'Секция',
          required: true,
          options: Object.entries(types).map(([value, label]) => ({ value, label })),
        },
        visible,
        title,
        text('subtitle', 'Подзаголовок'),
        description,
        icon,
        ...imageFields,
        text('button', 'Подпись основной кнопки'),
        text('secondary', 'Подпись дополнительной кнопки'),
        { type: 'row', admin: sectionIs('support'), fields: target },
        {
          name: 'cards',
          type: 'array',
          label: 'Карточки',
          admin: {
            ...sectionIs('benefits', 'formats', 'factors', 'steps', 'list'),
            description:
              'В прайс-листе можно отдельно выбрать опубликованные обобщённые позиции прежнего прайса.',
          },
          fields: [
            visible,
            title,
            description,
            icon,
            ...imageFields,
            text('button', 'Подпись ссылки'),
            ...target,
            {
              name: 'tariff',
              type: 'relationship',
              relationTo: 'price-items',
              label: 'Тариф основной услуги',
              maxDepth: 0,
            },
          ],
        },
        {
          name: 'categories',
          type: 'array',
          label: 'Иконки категорий',
          admin: sectionIs('list'),
          fields: [
            {
              name: 'category',
              type: 'relationship',
              relationTo: 'service-categories',
              required: true,
              label: 'Категория',
              maxDepth: 0,
            },
            icon,
          ],
        },
        {
          name: 'offers',
          type: 'relationship',
          relationTo: 'funeral-offers',
          hasMany: true,
          maxDepth: 0,
          label: 'Выбранные комплексы (пусто — все)',
          admin: sectionIs('offers'),
        },
        {
          name: 'questions',
          type: 'relationship',
          relationTo: 'faqs',
          hasMany: true,
          label: 'Вопросы по порядку',
          admin: sectionIs('faq'),
        },
      ],
    },
    {
      name: 'servicePricing',
      type: 'group',
      label: 'Блок на страницах услуг',
      access: protectedRead,
      fields: [
        visible,
        text('title', 'Заголовок'),
        description,
        flag('showExact', 'Показывать запрос расчёта'),
        flag('showAdd', 'Показывать добавление'),
        flag('showList', 'Показывать ссылку на прайс'),
        text('exact', 'Кнопка запроса'),
        text('add', 'Кнопка калькулятора'),
        text('list', 'Ссылка на прайс'),
      ],
    },
    {
      name: 'pricePdf',
      type: 'group',
      label: 'PDF-документы',
      access: protectedRead,
      fields: [
        flag('enabled', 'Разрешить скачивание PDF на сайте', false),
        flag('hero', 'Показывать кнопку на первом экране', false),
        flag('section', 'Показывать отдельный блок документов', false),
        {
          name: 'documents',
          type: 'array',
          label: 'Документы в порядке показа',
          validate: (rows) =>
            !Array.isArray(rows) ||
            rows.filter((row) => {
              const d = row as { visible?: boolean; primary?: boolean }
              return d.visible && d.primary
            }).length <= 1 ||
            'Выберите один видимый основной документ.',
          fields: [
            flag('visible', 'Показывать документ', false),
            flag('primary', 'Основной документ первого экрана', false),
            title,
            description,
            text('button', 'Подпись кнопки'),
            { name: 'date', type: 'date', label: 'Дата актуализации' },
            {
              name: 'source',
              type: 'select',
              label: 'Источник',
              required: true,
              options: [
                { value: 'auto', label: 'Из актуальных тарифов' },
                { value: 'upload', label: 'Загруженный PDF' },
              ],
            },
            {
              name: 'file',
              type: 'upload',
              relationTo: 'media',
              label: 'Файл PDF',
              filterOptions: { mimeType: { equals: 'application/pdf' } },
              admin: { condition: (_, row) => row.source === 'upload' },
            },
          ],
        },
      ],
    },
  ],
}
