import type { CollectionConfig } from 'payload'
import { isAdminUser } from './access'
import { description, icon, imageFields, infoGroup, order, title, visible } from './infoFields'

export const InfoCategories: CollectionConfig = {
  slug: 'info-categories',
  labels: { singular: 'Тематическая рубрика', plural: 'Тематические рубрики' },
  admin: { group: infoGroup, useAsTitle: 'title', defaultColumns: ['title', 'sortOrder', 'visible', '_status'] },
  versions: { drafts: true },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: 'published' }, visible: { not_equals: false } },
    create: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user), delete: ({ req }) => isAdminUser(req.user),
  },
  fields: [title, { name: 'slug', label: 'Ключ рубрики', type: 'text', required: true, unique: true,
    validate: (v: unknown) => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || 'Используйте латинские буквы, цифры и дефисы.' },
    description, icon, ...imageFields, order, visible],
}
