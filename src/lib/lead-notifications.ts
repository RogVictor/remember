import 'server-only'

import nodemailer from 'nodemailer'
import { FormData } from 'undici'
import { estimateText, type Estimate } from '../prices/model'
import type { LeadNotificationStatuses } from './lead-flow'
import { requestTelegram } from './telegram-api.mjs'
import { productPath, priceLabel, type ProductSnapshot } from '../products/model'

export type LeadForNotification = {
  id: number | string
  name: string
  phone: string
  email?: string | null
  service?: string | null
  message?: string | null
  source?: string | null
  offerSnapshot?: string | null
  productSnapshot?: ProductSnapshot[] | null
  estimateSnapshot?: Estimate | null
  createdAt: string
  telegramStatus?: LeadNotificationStatuses['telegramStatus']
  emailStatus?: LeadNotificationStatuses['emailStatus']
}

export const toLeadForNotification = (value: Record<string, unknown>): LeadForNotification => {
  if (
    (typeof value.id !== 'number' && typeof value.id !== 'string') ||
    typeof value.name !== 'string' ||
    typeof value.phone !== 'string' ||
    typeof value.createdAt !== 'string'
  ) {
    throw new Error('Lead is missing notification fields')
  }

  return {
    id: value.id,
    name: value.name,
    phone: value.phone,
    email: typeof value.email === 'string' ? value.email : null,
    service: typeof value.service === 'string' ? value.service : null,
    message: typeof value.message === 'string' ? value.message : null,
    source: typeof value.source === 'string' ? value.source : null,
    createdAt: value.createdAt,
    estimateSnapshot: value.estimateSnapshot && typeof value.estimateSnapshot==='object' && 'lines' in value.estimateSnapshot ? value.estimateSnapshot as Estimate : null,
    offerSnapshot: typeof value.offerSnapshot==='string' ? value.offerSnapshot : null,
    productSnapshot: Array.isArray(value.productSnapshot) ? value.productSnapshot : null,
    telegramStatus: value.telegramStatus === 'sent' || value.telegramStatus === 'failed'
      ? value.telegramStatus
      : 'pending',
    emailStatus: value.emailStatus === 'sent' || value.emailStatus === 'failed'
      ? value.emailStatus
      : 'pending',
  }
}

const escapeHTML = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] ?? character)

const leadDetails = (lead: LeadForNotification): string => lead.estimateSnapshot ? [
  'Новый запрос расчёта стоимости · №'+lead.id, 'Имя: '+lead.name, 'Телефон: '+lead.phone, lead.email, estimateText(lead.estimateSnapshot),
  ...lead.estimateSnapshot.lines.map(l=>'Услуга №'+l.service+' · тариф №'+l.id+' · '+l.title),
  lead.message, 'Источник: '+lead.source, process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL,
  new Date(lead.createdAt).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'})+' МСК',
].filter(Boolean).join('\n') : [
  `${lead.offerSnapshot ? "Новая заявка на организацию похорон" : "Заявка"} №${lead.id}`,
  ...(lead.offerSnapshot ? [lead.offerSnapshot] : []),
  ...(lead.productSnapshot ? ['Подборка ритуальных товаров', ...lead.productSnapshot.map(p => [
    p.title + ' · ' + p.quantity + ' шт. · ' + priceLabel(p) + ' за единицу',
    ...p.options.map(o => o.group + ' — ' + o.value),
    new URL(productPath(p.slug), process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://ritualgroup24.ru').href,
  ].join('\n'))] : []),
  `Имя: ${lead.name}`,
  `Телефон: ${lead.phone}`,
  `Услуга: ${lead.service || 'Не указана'}`,
  `Комментарий: ${lead.message || 'Нет'}`,
  `Дата: ${new Date(lead.createdAt).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })}`,
]
  .join('\n')

const leadAdminURL = (id: string | number): string | undefined => {
  const siteURL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL
  if (!siteURL) return undefined

  try {
    const baseURL = new URL(siteURL)
    if (baseURL.protocol !== 'http:' && baseURL.protocol !== 'https:') return undefined
    return new URL(`/admin/collections/leads/${encodeURIComponent(id)}`, baseURL).toString()
  } catch {
    return undefined
  }
}

const feedbackDetails = (lead: LeadForNotification): string => {
  const site = new URL(process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://ritualgroup24.ru')
  return [
    '🔔 Новая заявка — обратная связь',
    '',
    `👤 Имя: ${lead.name}`,
    `📞 Телефон: ${lead.phone}`,
    ...(lead.email ? [`📧 Email: ${lead.email}`] : []),
    ...(lead.message ? [`💬 Сообщение: ${lead.message}`] : []),
    `📍 Источник: ${site.origin}${lead.source}`,
    `🌐 Сайт: ${site.hostname}`,
    `🕒 Дата и время: ${new Date(lead.createdAt).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' })} МСК`,
    `🆔 Заявка: ${lead.id}`,
  ].join('\n')
}

export const sendTelegramLeadNotification = async (lead: LeadForNotification): Promise<void> => {
  const feedback = !lead.productSnapshot && !lead.estimateSnapshot && !lead.offerSnapshot && /#(?:feedback|callback)$/.test(lead.source ?? '')
  const leadBotConfigured = process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
  const useChatGroup = lead.offerSnapshot || ((feedback || lead.estimateSnapshot || lead.productSnapshot) && !leadBotConfigured)
  const token = useChatGroup ? process.env.TELEGRAM_CHAT_BOT_TOKEN : process.env.TELEGRAM_BOT_TOKEN
  const chatId = useChatGroup ? process.env.TELEGRAM_CHAT_GROUP_ID : process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) throw new Error('Telegram is not configured')

  const details = feedback ? feedbackDetails(lead) : leadDetails(lead)
  const adminURL = leadAdminURL(lead.id)
  if (lead.estimateSnapshot || lead.productSnapshot) {
    const full = details + (adminURL ? '\n'+adminURL : '')
    const attachment = new FormData()
    if (full.length > 4000) {
      attachment.set('chat_id',chatId)
      attachment.set('caption',lead.productSnapshot ? 'Подборка товаров №'+lead.id : 'Запрос расчёта №'+lead.id+' · '+lead.estimateSnapshot?.total)
      attachment.set('document',new Blob([full],{type:'text/plain;charset=utf-8'}),(lead.productSnapshot ? 'products-' : 'estimate-')+lead.id+'.txt')
    }
    const response = full.length > 4000 ? await requestTelegram(token,'sendDocument',attachment)
      : await requestTelegram(token,'sendMessage',{chat_id:chatId,text:full})
    if (!response.ok || !(await response.json() as {ok?:boolean})?.ok) throw new Error('Telegram notification failed')
    return
  }
  const message = `<b>${escapeHTML(details.split('\n')[0])}</b>\n${details
    .split('\n')
    .slice(1)
    .map(escapeHTML)
    .join('\n')}${adminURL ? `\n<a href="${escapeHTML(adminURL)}">Открыть заявку в админке</a>` : ''}`
  const response = await requestTelegram(token, 'sendMessage', {
    chat_id: chatId, text: message, parse_mode: 'HTML',
  })
  const result = await response.json() as { ok?: boolean } | null
  if (!response.ok || result?.ok !== true) throw new Error('Telegram notification failed')
}

export const sendEmailLeadNotification = async (lead: LeadForNotification): Promise<void> => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM, LEADS_EMAIL_TO } = process.env
  const port = Number(SMTP_PORT)
  if (!SMTP_HOST || !Number.isInteger(port) || port < 1 || port > 65535 ||
    !SMTP_USER || !SMTP_PASS || !EMAIL_FROM || !LEADS_EMAIL_TO) {
    throw new Error('Email is not configured')
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  })
  const details = leadDetails(lead)
  await transporter.sendMail({
    from: EMAIL_FROM,
    to: LEADS_EMAIL_TO,
    subject: `Новая заявка №${lead.id}`,
    text: details,
  })
}
