import type { CollectionConfig } from 'payload'
import { isAdminUser } from './access'
import { createPriceFields } from './priceFields'
import { publicProductWhere } from '../src/products/visibility'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Товар', plural: 'Товары' },
  admin: {
    group: 'Каталог',
    useAsTitle: 'title',
    defaultColumns: ['title', 'productCategory', 'priceType', 'startingPrice', 'needsImage', '_status'],
  },
  access: {
    read: ({ req }) =>
      req.user ? true : publicProductWhere,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => isAdminUser(req.user),
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Название' },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, label: 'URL (slug)' },
    { name: 'category', type: 'text', label: 'Категория (прежнее текстовое поле)' },
    { name: 'productCategory', label: 'Категория каталога', type: 'relationship', relationTo: 'product-categories', index: true },
    { name: 'summary', type: 'textarea', label: 'Краткое описание' },
    { name: 'description', type: 'richText', label: 'Описание' },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Изображения',
    },
    {
      name: 'gallery',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Фотографии (ранее использовавшееся поле)',
    },
    { name: 'mainImage', type: 'upload', relationTo: 'media', label: 'Основное изображение' },
    { name: 'needsImage', type: 'checkbox', label: 'Требуется фотография изделия' },
    { name: 'sku', type: 'text', label: 'Артикул' },
    { name: 'recommended', type: 'checkbox', label: 'Рекомендуемый товар' },
    { name: 'seedKey', type: 'text', unique: true, admin: { hidden: true } },
    { name: 'supplierImportKey', type: 'text', unique: true, admin: { readOnly: true }, access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'supplierCatalogSource', label: 'Исходная карточка поставщика', type: 'json', access: { read: ({ req }) => Boolean(req.user) } },
    { name: 'demonstrationNotice', label: 'Предупреждение о демонстрационном образце', type: 'textarea' },
    ...createPriceFields(false, true),
    { name: 'startingPrice', type: 'number', min: 0, label: 'Ориентировочная цена от, ₽',
      admin: { condition: (_, data) => data.priceType === 'from' } },
    { name: 'specifications', type: 'array', label: 'Характеристики', fields: [
      { name: 'label', type: 'text', required: true, label: 'Название' },
      { name: 'value', type: 'text', required: true, label: 'Значение' },
    ] },
    { name: 'optionGroups', type: 'array', label: 'Группы вариантов', admin: { description: 'Перетаскивайте группы и значения, чтобы изменить порядок.' }, fields: [
      { name: 'label', type: 'text', required: true, label: 'Название группы' },
      { name: 'required', type: 'checkbox', label: 'Обязательный выбор' },
      { name: 'visible', type: 'checkbox', defaultValue: true, label: 'Показывать' },
      { name: 'choices', type: 'array', required: true, minRows: 1, label: 'Значения', fields: [
        { name: 'sku', type: 'text', label: 'Артикул варианта' },
        { name: 'startingPrice', type: 'number', min: 0, label: 'Цена варианта от, ₽' },
        { name: 'image', type: 'upload', relationTo: 'media', label: 'Образец варианта' },
        { name: 'label', type: 'text', required: true, label: 'Значение' },
      ] },
    ] },
    { name: 'isAvailable', type: 'checkbox', defaultValue: true, label: 'Показывать в каталоге' },
    { name: 'available', type: 'checkbox', defaultValue: true, label: 'Доступен (ранее использовавшееся поле)' },
    { name: 'sortOrder', type: 'number', defaultValue: 0, label: 'Порядок отображения' },
    { name: 'seoTitle', type: 'text', label: 'SEO title' },
    { name: 'seoDescription', type: 'textarea', label: 'SEO description' },
  ],
}
