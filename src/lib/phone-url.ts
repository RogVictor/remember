import { DEFAULT_COMPANY_SETTINGS } from './cms-types'

export function phoneURL(phone: string) {
  const number = phone.replace(/[\s()\-]/g, '')
  return phone !== DEFAULT_COMPANY_SETTINGS.phone && /^\+?\d{7,15}$/.test(number) ? 'tel:' + number : null
}
