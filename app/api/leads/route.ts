import { NextResponse } from 'next/server'
import { isIP } from 'node:net'
import config from '@payload-config'
import { getPayload } from 'payload'
import { createLeadAndNotify } from '@/lib/lead-flow'
import {
  sendEmailLeadNotification,
  sendTelegramLeadNotification,
  toLeadForNotification,
} from '@/lib/lead-notifications'
import { LeadValidationError, normalizeLeadSubmission } from '@/lib/lead-validation'
import { checkLeadRateLimit } from '@/lib/lead-rate-limit'
import { productSnapshot, ProductSelectionError } from '@/products/snapshot'
import { displayPrice, formats } from '@/funeral/model'

import { estimateTariffs } from '@/prices/data'
import { calculate, estimateVersion, EstimateError, type Estimate } from '@/prices/model'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = 8192

const errorResponse = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status })

class RequestBodyTooLargeError extends Error {}

const readJsonBody = async (request: Request): Promise<unknown> => {
  const contentLength = request.headers.get('content-length')
  const limit = request.headers.get('x-lead-form') === 'products' ? 131072 : MAX_BODY_BYTES
  if (contentLength && Number(contentLength) > limit) {
    throw new RequestBodyTooLargeError()
  }

  if (!request.body) throw new LeadValidationError('Request body is required')
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) {
        await reader.cancel()
        throw new RequestBodyTooLargeError()
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown
  } catch {
    throw new LeadValidationError('Invalid JSON')
  }
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return errorResponse('Не удалось обработать заявку.', 415)
  }

  const origin = request.headers.get('origin')
  const configuredSiteURL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL
  try {
    if (
      process.env.NODE_ENV === 'production' &&
      (!configuredSiteURL || new URL(configuredSiteURL).protocol !== 'https:')
    ) {
      console.error('[Leads] Request rejected because the canonical HTTPS site URL is not configured.')
      return errorResponse('Форма временно недоступна.', 503)
    }
    const siteURL = configuredSiteURL || request.url
    if (
      (process.env.NODE_ENV === 'production' && !origin) ||
      (origin && new URL(origin).origin !== new URL(siteURL).origin)
    ) {
      return errorResponse('Не удалось обработать заявку.', 403)
    }
  } catch {
    return errorResponse('Не удалось обработать заявку.', 403)
  }

  const clientIP = request.headers.get('x-real-ip')?.trim()
  if (process.env.NODE_ENV === 'production' && (!clientIP || isIP(clientIP) === 0)) {
    console.error('[Leads] Request rejected because the trusted proxy did not provide a valid client IP.')
    return errorResponse('Форма временно недоступна.', 503)
  }
  if (clientIP && isIP(clientIP) !== 0) {
    const rateLimit = checkLeadRateLimit(clientIP)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { success: false, message: 'Слишком много заявок. Попробуйте позже.' },
        { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
      )
    }
  }

  let submission
  let selection:unknown, version:unknown, estimateKey:string | undefined
  let offerId: number | undefined
  let productItems: unknown, productKey: string | undefined
  let displayedPrice: unknown
  try {
    const body = await readJsonBody(request)
    submission = normalizeLeadSubmission(body)
    if (body && typeof body === 'object' && 'productItems' in body) {
      if ('selection' in body || 'offerId' in body || !('productKey' in body) || typeof body.productKey !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.productKey)) throw new LeadValidationError('Invalid selection')
      productItems = body.productItems
      productKey = 'products-' + body.productKey
    }
    if (body && typeof body === 'object' && 'selection' in body) {
      if (!('estimateKey' in body) || typeof body.estimateKey!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.estimateKey) || 'offerId' in body) throw new LeadValidationError('Invalid estimate')
      estimateKey=body.estimateKey
      selection=body.selection
      version='estimateVersion' in body && body.estimateVersion
    }
    if (body && typeof body==='object' && 'offerId' in body) {
      offerId=Number(body.offerId)
      if (!Number.isSafeInteger(offerId) || offerId<=0) throw new LeadValidationError('Invalid offer')
      displayedPrice='displayedPrice' in body ? body.displayedPrice : undefined
    }
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return errorResponse('Размер заявки превышает допустимый предел.', 413)
    }
    return errorResponse(
      error instanceof LeadValidationError
        ? 'Проверьте имя, телефон, email и согласие на обработку данных.'
        : 'Не удалось обработать заявку.',
      400,
    )
  }

  try {
    const payload = await getPayload({ config })
    const receiptKey = productKey || estimateKey
    const priorReceipt = async () => receiptKey && (await payload.count({collection:'leads',where:{estimateKey:{equals:receiptKey}},overrideAccess:true})).totalDocs > 0
    if (await priorReceipt()) return NextResponse.json({success:true})
    const products = productKey ? await productSnapshot(payload, productItems) : undefined
    if (products) {
      submission.requestType = 'product'
      submission.service = 'Подборка ритуальных товаров'
    }
    let estimateSnapshot:Estimate | undefined
    if (estimateKey) {
      const tariffs = await estimateTariffs(submission.source)
      estimateSnapshot = calculate(tariffs,selection,submission.source)
      const currentVersion = estimateVersion(estimateSnapshot)
      if (currentVersion!==version) return NextResponse.json({message:'Условия изменились. Проверьте обновлённый расчёт и подтвердите отправку.',snapshot:estimateSnapshot,version:currentVersion},{status:409})
      submission.requestType='price'
      submission.service=estimateSnapshot.lines.map(l=>l.title).join(', ').slice(0,160)
    }
    let offerSnapshot: string | undefined
    if (offerId !== undefined) {
      const {docs}=await payload.find({collection:'funeral-offers',where:{id:{equals:offerId}},limit:1,overrideAccess:false,depth:0})
      const [offer]=docs as import('../../../payload-types').FuneralOffer[]
      if (!offer || displayedPrice!==displayPrice(offer)) return errorResponse('Условия предложения изменились.',409)
      submission.source='/funeral/'+offer.slug
      submission.service=offer.title.slice(0,160)
      offerSnapshot=['Организация похорон', 'Комплекс №'+offer.id+' · '+offer.title, 'Формат: '+formats[offer.format],
        'Стоимость на момент обращения: '+displayPrice(offer),'Страница: '+new URL(submission.source,configuredSiteURL || request.url).href].join('\n')
    }
    const lead = await createLeadAndNotify(
      () => payload.create({
        collection: 'leads',
        data: {
          ...submission,
          offerSnapshot, estimateSnapshot, estimateKey: receiptKey, productSnapshot: products?.map(p => ({
            ...p, href: '/products/' + encodeURIComponent(p.slug),
          })),
          telegramStatus: 'pending',
          emailStatus: 'pending',
          notificationStatus: 'pending',
        },
        overrideAccess: true,
      }).then((lead) => toLeadForNotification(lead)),
      sendTelegramLeadNotification,
      sendEmailLeadNotification,
      (id, statuses) => payload.update({
        collection: 'leads',
        id,
        data: statuses,
        overrideAccess: true,
      }).then(() => undefined),
      (id) => console.error(`[Leads] Could not store notification results for lead ${id}.`),
    )
    return NextResponse.json({ success: true, id: lead.id }, { status: 201 })
  } catch (error) {
    if (error instanceof ProductSelectionError) return errorResponse(error.message, 409)
    if (error instanceof EstimateError) return errorResponse(error.message,409)
    if (estimateKey || productKey) {
      const payload=await getPayload({config})
      if ((await payload.count({collection:'leads',overrideAccess:true,where:{estimateKey:{equals:productKey || estimateKey}}})).totalDocs) return NextResponse.json({success:true})
    }
    console.error('[Leads] Could not save a new lead.')
    return errorResponse('Не удалось сохранить заявку. Попробуйте отправить её ещё раз.', 500)
  }
}
