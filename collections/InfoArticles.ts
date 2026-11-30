import { ValidationError, type CollectionConfig, type Field } from 'payload'
import { isAdminUser } from './access'
import { icon, imageFields, infoGroup, order, scenarioOptions, title, visible } from './infoFields'
import { targetLabels, validTarget, type Target } from '../src/info/targets'
import { staticRoutes } from '../src/seo/routes'
import { guidePath } from '../src/guide/data'
import { formats } from '../src/funeral/model'

const relations = { page: 'pages', service: 'services', serviceCategory: 'service-categories', product: 'products' } as const
export const InfoArticles: CollectionConfig = {
  slug: 'info-articles',
  labels: { singular: 'Карточка материала', plural: 'Карточки материалов' },
  admin: { group: infoGroup, useAsTitle: 'title', defaultColumns: ['title', 'category', 'targetType', 'sortOrder', 'visible', '_status'] },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: 'published' }, or: [{ visible: { equals: true } }, { visible: { exists: false } }] },
    create: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user), delete: ({ req }) => isAdminUser(req.user),
  },
  versions: { drafts: true },
  hooks: { beforeValidate: [({ data, originalDoc }) => {
    if (!data) return data
    const target = { ...originalDoc, ...data }
    const type = target.targetType ?? 'page'
    if (originalDoc && type !== (originalDoc.targetType ?? 'page')) {
      for (const key of Object.keys(targetLabels)) if (key !== type) data[key] = null
    }
    if (type !== 'route' || target.route !== guidePath) data.situation = null
    if (type !== 'route' || target.route !== '/funeral') data.format = null
    if (!['service', 'serviceCategory'].includes(type)) data.heading = null
    const resolved = { ...target, ...data } as Target
    const hasMultiple = Object.keys(targetLabels).filter(key => resolved[key as keyof Target] != null && resolved[key as keyof Target] !== '').length > 1
    if (hasMultiple || (target._status !== 'draft' && !validTarget(resolved)))
      throw new ValidationError({ errors: [{ path: 'targetType', message: 'Выберите одну цель и допустимые параметры ссылки.' }] })
    return data
  }] },
  fields: [title, { name: 'summary', type: 'textarea', label: 'Краткая аннотация' },
    { name: 'targetType', label: 'Назначение ссылки', type: 'select', defaultValue: 'page',
      options: Object.entries(targetLabels).map(([value, label]) => ({ label, value })) },
    ...Object.entries(relations).map(([name, relationTo]): Field => ({
      name, relationTo, ...(name === 'page' ? {} : { maxDepth: 0 }), type: 'relationship', label: targetLabels[name as keyof typeof relations],
      admin: { condition: (_, row) => (row.targetType || 'page') === name, allowCreate: false },
      filterOptions: relationTo === 'service-categories' ? { active: { equals: true } } : { _status: { equals: 'published' } },
    })),
    { name: 'route', type: 'select', label: 'Раздел сайта',
      options: Object.entries(staticRoutes).filter(([key]) => key !== '/info').map(([value, label]) => ({ value, label })),
      admin: { condition: (_, row) => row.targetType === 'route' } },
    { name: 'situation', label: 'Сценарий памятки', type: 'select', options: scenarioOptions,
      admin: { condition: (_, row) => row.targetType === 'route' && row.route === guidePath } },
    { name: 'format', label: 'Формат погребения', type: 'select',
      options: Object.entries(formats).map(([value, label]) => ({ value, label })),
      admin: { condition: (_, row) => row.targetType === 'route' && row.route === '/funeral' } },
    { name: 'heading', type: 'text', label: 'Точный заголовок из оглавления посадочной',
      admin: { condition: (_, row) => ['service', 'serviceCategory'].includes(row.targetType),
        description: 'Если раздел исчезнет или станет неоднозначным, ссылка откроет начало страницы.' } },
    { name: 'linkPreview', type: 'ui', admin: { components: { Field: '/app/(payload)/admin/components/InfoLinkPreview' } } },
    { name: 'category', label: 'Основная рубрика', type: 'relationship', relationTo: 'info-categories', maxDepth: 0,
      admin: { description: 'Карточка Page без рубрики появится в самостоятельных материалах. Для остальных назначений выберите рубрику.' } },
    icon, ...imageFields, { name: 'featured', type: 'checkbox', label: 'Рекомендуемый материал (показывать первым)' },
    { name: 'synonyms', type: 'textarea', label: 'Поисковые синонимы' }, order, visible,
  ],
}
