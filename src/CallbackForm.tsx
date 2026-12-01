'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { estimateText, type Estimate, type Selection } from './prices/model'
export type EstimateRequest = {selection:Selection[];version:string;total:string}

export function CallbackForm({ source = '/contacts#callback', id, feedback = false, offer, heading, estimate, description, packageMessage }: {
  description?: string
  packageMessage?: string
  estimate?: EstimateRequest
  source?: string; id?: string; feedback?: boolean; heading?: string; offer?: {id:number;title:string;price:string}
}) {
  const key = useRef('')
  const busy = useRef(false)
  const [revision, setRevision] = useState<{version:string; snapshot:Estimate} | null>(null)
  const [refreshRequired, setRefreshRequired] = useState(false)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const submitLead = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy.current || sent) return
    busy.current = true
    const form = event.currentTarget
    setSubmitting(true)
    setError('')

    try {
      if (estimate && !key.current) key.current = crypto.randomUUID()
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({...Object.fromEntries(new FormData(form)), ...(estimate && {
          selection:estimate.selection, estimateVersion:revision?.version || estimate.version, estimateKey:key.current,
        })}),
      })
      if (estimate && response.status===409) {
        const data = await response.json()
        setRevision(data.snapshot ? data : null)
        setRefreshRequired(!data.snapshot)
        setError(data.message)
        return
      }
      if (offer && response.status===409) {
        setError('Предложение изменилось. Обновите страницу и проверьте стоимость.')
        return
      }
      if (!response.ok) throw new Error('Lead submission failed')
      setSent(true)
      form.reset()
    } catch {
      setError('Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.')
    } finally {
      busy.current = false
      setSubmitting(false)
    }
  }

  return <form id={id} className="callback" onSubmit={submitLead}>
    {offer ? <><h2>Получить расчёт</h2><p>{offer.title} · {offer.price}</p></> : heading ? <h2>{heading}</h2> : feedback ? <h2>Обратная связь</h2> : <><span>Обратная связь</span><h2>Заказать звонок</h2></>}
    <p>{description ?? 'Оставьте номер — специалист свяжется с вами для консультации.'}</p>
    {packageMessage && <><p>{packageMessage}</p><input type="hidden" name="message" value={packageMessage}/></>}
    <label>Ваше имя<input name="name" required maxLength={120} placeholder="Как к вам обращаться"/></label>
    <label>Телефон<input name="phone" type="tel" required maxLength={40} placeholder="+7 (___) ___-__-__"/></label>
    <div className="lead-honeypot" hidden aria-hidden="true">
      <label>Оставьте это поле пустым<input name="website" tabIndex={-1} autoComplete="off"/></label>
    </div>
    {offer && <><label>Дополнительные пожелания<textarea name="message" maxLength={2000}/></label>
      <input type="hidden" name="offerId" value={offer.id}/><input type="hidden" name="displayedPrice" value={offer.price}/></>}
    {estimate && <><p>Предварительная сумма · {revision?.snapshot.total || estimate.total}</p>
      {revision && <p style={{whiteSpace:'pre-line'}}>{estimateText(revision.snapshot)}</p>}
      <label>Email (по желанию)<input name="email" type="email" maxLength={254}/></label>
      <label>Комментарий<textarea name="message" maxLength={2000}/></label></>}
    <input type="hidden" name="requestType" value={offer || estimate || packageMessage?'price':'callback'}/>
    <input type="hidden" name="source" value={source}/>
    <label className="consent"><input type="checkbox" name="personalDataConsent" value="true" required/> <span>Согласен на обработку персональных данных в соответствии с <Link href="/legal">политикой конфиденциальности</Link></span></label>
    <button className="btn" type="submit" disabled={submitting || sent || refreshRequired}>
      {submitting ? 'Отправка…' : sent ? 'Заявка отправлена' : revision ? 'Подтвердить обновлённый расчёт' : offer || estimate || packageMessage !== undefined ? 'Получить расчёт' : 'Заказать звонок'}
    </button>
    {sent && <p className="success" role="status">Спасибо! Заявка сохранена, специалист свяжется с вами.</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {refreshRequired && <button type="button" onClick={() => window.location.reload()}>Обновить услуги и проверить выбор</button>}
  </form>
}
