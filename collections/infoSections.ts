import type { Block, Field } from 'payload'
import { description, icon, imageFields, scenarioOptions, title, visible } from './infoFields'

const text = (name: string, label: string): Field => ({ name, label, type: 'text' })
const section = (slug: string, label: string, fields: Field[]): Block => ({
  slug, labels: { singular: label, plural: label }, fields: [visible, title, description, ...fields],
})
const blocks = [
  section('infoHero', 'Первый экран', [text('subtitle', 'Подзаголовок'), ...imageFields]),
  section('infoSearch', 'Поиск и фильтры', [text('placeholder', 'Подсказка в поле'), text('empty', 'Сообщение без результатов')]),
  section('infoGuide', 'Главная инструкция', [...imageFields, text('button', 'Ссылка на полную инструкцию'),
    { name: 'scenarios', type: 'array', label: 'Сценарии', fields: [visible, title, icon,
      { name: 'situation', type: 'select', label: 'Ситуация', required: true, options: scenarioOptions },
      text('synonyms', 'Синонимы для поиска')],
      validate: rows => !Array.isArray(rows) || new Set(rows.map(r => (r as { situation?: string }).situation)).size === rows.length || 'Выберите каждый сценарий один раз.' }]),
  section('infoTopics', 'Тематические подборки', []),
  section('infoArticles', 'Самостоятельные материалы', []),
  section('infoFaq', 'Частые вопросы', [{ name: 'questions', type: 'array', label: 'Выбранные вопросы', fields: [
    { name: 'faq', label: 'Вопрос', type: 'relationship', relationTo: 'faqs', required: true },
    { name: 'material', label: 'Карточка подробного ответа', type: 'relationship', relationTo: 'info-articles', maxDepth: 0 },
    { name: 'guide', label: 'Ссылка на подробную памятку', type: 'checkbox', admin: { condition: (_, row) => !row.material } },
  ] }]),
  section('infoCta', 'Консультация', [text('callback', 'Кнопка консультации'), text('call', 'Кнопка звонка')]),
]
export const infoSections: Field = {
  type: 'collapsible', label: 'Настройки полезной информации', admin: { condition: data => data.route === '/info' },
  fields: [{ name: 'infoInitialized', type: 'checkbox', admin: { hidden: true },
    hooks: { beforeChange: [({ data, value }) => data?.route === '/info' ? true : value] } },
    { name: 'infoSections', type: 'blocks', label: 'Секции раздела', labels: { singular: 'секцию', plural: 'секции' }, blocks, admin: { initCollapsed: true,
      description: 'Перетащите секции для изменения порядка. Снятый флажок скрывает всю секцию.' },
      access: { read: ({ req }) => Boolean(req.user || req.context.infoRendering) },
      validate: rows => !Array.isArray(rows) || new Set(rows.map(r => r.blockType)).size === rows.length || 'Каждая секция может быть добавлена один раз.' }],
}
