import type { CollectionConfig, Where } from 'payload'
import { isAdminUser } from './access'
import { createPriceFields } from './priceFields'

export const PriceItems: CollectionConfig = {
  slug: 'price-items',
  labels: { singular: 'Позиция прайса', plural: 'Прайс-лист' },
  admin: {
    group: 'Цены и расчёт стоимости',
    useAsTitle: 'title',
    listSearchableFields: ['title', 'service.title'],
    components: { beforeListTable: ['/app/(payload)/admin/components/TariffCategories'] },
    defaultColumns: ['title', 'service', 'priceType', 'approved', 'visible', '_status'],
  },
  access: {
    read: ({ req }) =>
      req.user
        ? true
        : ({
            _status: { equals: 'published' },
            visible: { equals: true },
            or: [
              { service: { exists: false } },
              {
                'service._status': { equals: 'published' },
                'service.page._status': { equals: 'published' },
                'service.serviceCategory.active': { equals: true },
              },
            ],
          } as Where),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => isAdminUser(req.user),
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Название позиции' },
    {
      name: 'linkSlug',
      type: 'text',
      label: 'Ссылка на страницу (slug)',
      admin: { description: 'Необязательно. Slug опубликованной страницы, например about-us.' },
      validate: (value: string | null | undefined) =>
        value == null || value.trim() === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.trim())
          ? true
          : 'Используйте строчные латинские буквы, цифры и дефисы.',
    },
    {
      name: 'category',
      type: 'text',
      label: 'Категория прежнего прайса',
      admin: { condition: (data) => !data.service },
    },
    { name: 'description', type: 'textarea', label: 'Пояснение' },
    {
      name: 'unit',
      type: 'text',
      label: 'Единица измерения',
      admin: { description: 'Например: услуга, шт., км, час, чел., бригада или мероприятие.' },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      unique: true,
      label: 'Услуга из каталога',
    },
    ...createPriceFields(true),
    {
      name: 'includedIn',
      label: 'Входит в комплекс',
      type: 'relationship',
      relationTo: 'funeral-offers',
      admin: { condition: (data) => data.priceType === 'included' },
    },
    { name: 'terms', label: 'Публичные условия применения', type: 'textarea' },
    { name: 'reviewedOn', label: 'Дата актуализации', type: 'date' },
    {
      name: 'approved',
      label: 'Тариф утверждён владельцем',
      type: 'checkbox',
      defaultValue: false,
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        !value ||
        Boolean(siblingData.unit && siblingData.service && siblingData.terms) ||
        'Для утверждения укажите услугу, единицу измерения и публичные условия.',
      access: { update: ({ req }) => isAdminUser(req.user), create: ({ req }) => isAdminUser(req.user) },
    },
    {
      name: 'internalSource',
      label: 'Внутренний источник',
      type: 'text',
      access: { read: ({ req }) => Boolean(req.user) },
    },
    {
      name: 'internalNote',
      label: 'Примечание редактора',
      type: 'textarea',
      access: { read: ({ req }) => Boolean(req.user) },
    },
    { name: 'visible', label: 'Показывать публично', type: 'checkbox', defaultValue: true },
    { name: 'showOnService', label: 'Показывать на посадочной услуги', type: 'checkbox', defaultValue: true },
    { name: 'calculator', label: 'Доступна в калькуляторе', type: 'checkbox', defaultValue: true },
    {
      name: 'quantityLimit',
      label: 'Максимальное количество',
      type: 'number',
      min: 1,
      max: 100000,
      defaultValue: 1,
      validate: (value: unknown) =>
        (Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 100000) ||
        'Введите целое число от 1 до 100000.',
    },
    { name: 'standalone', label: 'Комплексная услуга', type: 'checkbox' },
    {
      name: 'includesTariffs',
      label: 'Подтверждённые позиции в составе комплекса',
      type: 'relationship',
      relationTo: 'price-items',
      hasMany: true,
      maxDepth: 0,
      admin: { condition: (data) => Boolean(data.standalone) },
    },
    {
      name: 'compositionComplete',
      label: 'Полный состав комплекса подтверждён',
      type: 'checkbox',
      admin: { condition: (data) => Boolean(data.standalone) },
    },
    {
      name: 'incompatible',
      label: 'Несовместимые позиции',
      type: 'relationship',
      relationTo: 'price-items',
      hasMany: true,
      maxDepth: 0,
    },
    {
      name: 'preview',
      type: 'ui',
      admin: { components: { Field: '/app/(payload)/admin/components/TariffPreview' } },
    },
    { name: 'sortOrder', type: 'number', defaultValue: 0, label: 'Порядок отображения' },
  ],
}
