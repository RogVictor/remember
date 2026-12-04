import type { CollectionConfig, Where } from 'payload'
import { isAdminUser } from './access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Файл', plural: 'Медиафайлы' },
  admin: { group: 'Система' },
  hooks: {
    beforeChange: [({ data, context }) => {
      if (typeof context.catalogOriginalBytes === 'number') data.filesize = context.catalogOriginalBytes
      return data
    }],
  },
  upload: {
    staticDir: process.env.PAYLOAD_MEDIA_DIR || 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, fit: 'cover' },
      { name: 'card', width: 900, height: 700, fit: 'inside' },
    ],
  },
  access: {
    read: ({ req }): boolean | Where => {
      if (req.user) return true

      const legacy: Where = { supplierSourcePath: { exists: false } }
      const approved: Where = { imageQAStatus: { equals: 'approved' } }

      return { or: [legacy, approved] }
    },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => isAdminUser(req.user),
  },
  fields: [
    { name: 'supplierSourcePath', type: 'text', unique: true, label: 'Исходный путь поставщика' },
    { name: 'imageQAStatus', type: 'select', options: ['approved', 'review_required', 'supplier_photo_required'], label: 'Проверка изображения' },
    { name: 'illustrative', type: 'checkbox', label: 'Сгенерированное иллюстративное изображение' },
    { name: 'importSha256', type: 'text', unique: true, admin: { hidden: true } },
    { name: 'alt', type: 'text', label: 'Alt-текст', admin: { description: 'Опишите содержание изображения. Для декоративного изображения оставьте поле пустым и отметьте его ниже.' } },
    { name: 'decorative', type: 'checkbox', label: 'Декоративное изображение', defaultValue: false },
    { name: 'caption', type: 'text', label: 'Подпись' },
  ],
}
