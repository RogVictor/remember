import type { GlobalConfig } from 'payload'
import { isAdminUser } from '../collections/access'

export const CompanySettings: GlobalConfig = {
  slug: 'company-settings',
  label: 'Настройки компании',
  admin: { group: 'Система' },
  access: {
    read: () => true,
    update: ({ req }) => isAdminUser(req.user),
  },
  fields: [
    { name: 'allowIndexing', type: 'checkbox', defaultValue: false, label: 'Разрешить индексацию сайта',
      admin: { description: 'Включайте по решению владельца. Требуется SEO_INDEXING_ENABLED=true на сервере.' } },
    { name: 'legalDetails', label: 'Публичные реквизиты', type: 'group',
      access: { read: ({ req }) => !!req.user || req.context.aboutRendering === true },
      fields: [
        { name: 'confirmed', type: 'checkbox', label: 'Реквизиты проверены и разрешены к публикации', defaultValue: false },
        { name: 'legalName', type: 'text', label: 'Полное юридическое наименование' },
        { name: 'tradeName', type: 'text', label: 'Коммерческое наименование' },
        { name: 'inn', type: 'text', label: 'ИНН индивидуального предпринимателя',
          validate: (v: string | undefined | null) => !v || /^\d{12}$/.test(v) || 'ИНН ИП содержит 12 цифр.' },
        { name: 'ogrnip', type: 'text', label: 'ОГРНИП',
          validate: (v: string | undefined | null) => !v || /^\d{15}$/.test(v) || 'ОГРНИП содержит 15 цифр.' },
        { name: 'registered', type: 'date', label: 'Дата регистрации' },
        { name: 'address', type: 'text', label: 'Публичный адрес для корреспонденции' },
        { name: 'details', type: 'textarea', label: 'Дополнительная юридическая информация' },
      ],
    },
    { name: 'companyName', type: 'text', required: true, defaultValue: 'Ритуальная служба «Память»', label: 'Название компании' },
    { name: 'city', type: 'text', required: true, defaultValue: 'Москва', label: 'Город' },
    { name: 'brandSlogan', type: 'text', defaultValue: 'Ритуальная служба', label: 'Девиз под названием компании' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Логотип компании' },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Изображение первого экрана' },
    { name: 'phone', type: 'text', defaultValue: '+7 (000) 000-00-00', label: 'Основной телефон' },
    { name: 'additionalPhone', type: 'text', defaultValue: '+7 (000) 000-00-01', label: 'Дополнительные телефоны',
      admin: { description: 'Указывайте номера через запятую' } },
    { name: 'email', type: 'email', label: 'Email' },
    { name: 'address', type: 'text', defaultValue: 'Адрес офиса уточняется', label: 'Адрес' },
    { name: 'workingHours', type: 'text', defaultValue: 'Круглосуточно, без выходных', label: 'Режим работы' },
    { name: 'messengerUrl', type: 'text', label: 'Ссылка на мессенджер' },
    {
      name: 'schemaOrganizationType', type: 'select', label: 'Тип организации для Schema.org',
      defaultValue: 'Organization', options: ['Organization', 'FuneralHome'],
      admin: { description: 'Выбирайте FuneralHome, если организация действительно работает как похоронное бюро.' },
    },
    {
      name: 'serviceRegions', type: 'array', label: 'Подтверждённые регионы обслуживания',
      admin: { description: 'В Schema.org используются эти регионы. Если список пуст, используется город компании.' },
      fields: [{ name: 'region', type: 'text', label: 'Регион', required: true }],
    },
  ],
}
