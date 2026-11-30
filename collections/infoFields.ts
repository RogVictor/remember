import type { Field } from 'payload'
import { aboutIcons } from '../src/about/icons'
import { situations, situationTitles } from '../src/guide/data'

export const infoGroup = 'Полезная информация'
export const visible: Field = { name: 'visible', label: 'Показывать на сайте', type: 'checkbox', defaultValue: true }
export const order: Field = { name: 'sortOrder', label: 'Порядок (меньшее число выше)', type: 'number', defaultValue: 0 }
export const title: Field = { name: 'title', label: 'Заголовок', type: 'text', required: true }
export const description: Field = { name: 'description', label: 'Описание', type: 'textarea' }
export const imageFields: Field[] = [
  { name: 'image', label: 'Изображение', type: 'upload', relationTo: 'media' },
  { name: 'alt', label: 'Описание изображения (alt)', type: 'text' },
]
export const icon: Field = { name: 'icon', label: 'Иконка', type: 'select', options: Object.keys(aboutIcons),
  admin: { components: { Field: '/app/(payload)/admin/components/AboutIconPicker' } } }
export const scenarioOptions = situations.map(value => ({ value, label: situationTitles[value] }))
