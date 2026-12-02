import type { CollectionConfig } from 'payload'
import { isAdminUser } from './access'

export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  labels: { singular: 'Категория товаров', plural: 'Категории товаров' },
  admin: { group: 'Каталог', useAsTitle: 'title', defaultColumns: ['title', 'sortOrder', 'visible', '_status'] },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: 'published' }, visible: { not_equals: false } },
    create: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user), delete: ({ req }) => isAdminUser(req.user),
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Название' },
    { name: 'slug', type: 'text', required: true, unique: true, label: 'URL (slug)',
      validate: (v: unknown) => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || 'Используйте латинские буквы, цифры и дефисы.' },
    { name: 'seedKey', type: 'text', unique: true, admin: { hidden: true } },
    { name: 'summary', type: 'textarea', label: 'Краткое описание' },
    { name: 'intro', type: 'textarea', label: 'Вступление' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Обложка категории' },
    { name: 'sortOrder', type: 'number', defaultValue: 0, label: 'Порядок' },
    { name: 'visible', type: 'checkbox', defaultValue: true, label: 'Показывать в каталоге' },
    { name: 'related', type: 'relationship', hasMany: true, relationTo: 'product-categories', label: 'Похожие категории' },
    { name: 'faq', type: 'array', label: 'Вопросы и ответы', fields: [
      { name: 'question', type: 'text', required: true, label: 'Вопрос' },
      { name: 'answer', type: 'textarea', required: true, label: 'Ответ' },
    ] },
    { name: 'seoText', type: 'textarea', label: 'Текст о выборе товаров' },
    { name: 'seoTitle', type: 'text', label: 'SEO title' },
    { name: 'seoDescription', type: 'textarea', label: 'Meta description' },
    { name: 'ogImage', type: 'upload', relationTo: 'media', label: 'Изображение Open Graph' },
  ],
}
