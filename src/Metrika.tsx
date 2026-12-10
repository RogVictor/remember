'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { campaignQuery, pageView, stopMetrika, trackLink } from './lib/metrika'

const storageKey = 'ritualgroup24.analytics-consent.v1'
type Choice = 'accepted' | 'declined'

export function Metrika({ enabled }: { enabled: boolean }) {
  const pathname = usePathname()
  const [choice, setChoice] = useState<Choice | null>(null)
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const campaign = useRef('')
  useEffect(() => {
    campaign.current = campaignQuery(window.location.search)
    function restore() {
      let saved = null
      try { saved = localStorage.getItem(storageKey) } catch { /* Use this tab's choice. */ }
      if (saved !== 'accepted') stopMetrika()
      if (saved === 'declined') campaign.current = ''
      setChoice(saved === 'accepted' || saved === 'declined' ? saved : null)
    }
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) restore()
    }
    function open() {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setSettings(true)
    }
    restore()
    setReady(true)
    window.addEventListener('storage', sync)
    window.addEventListener('cookie-settings', open)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('cookie-settings', open)
    }
  }, [])
  useEffect(() => { if (settings) panel.current?.focus() }, [settings])
  const active = enabled && choice === 'accepted'
  useEffect(() => {
    if (!active) return
    window.addEventListener('click', trackLink, true)
    window.addEventListener('auxclick', trackLink, true)
    return () => {
      window.removeEventListener('click', trackLink, true)
      window.removeEventListener('auxclick', trackLink, true)
    }
  }, [active])
  useEffect(() => {
    if (active) pageView(pathname, campaign.current)
  }, [active, pathname])

  function choose(next: Choice) {
    if (next === 'declined') {
      stopMetrika()
      campaign.current = ''
    }
    try { localStorage.setItem(storageKey, next) } catch { /* Still apply in this tab. */ }
    setChoice(next)
    setSettings(false)
    if (settings) opener.current?.focus()
  }
  if (!ready || (!settings && (!enabled || choice !== null))) return null
  return <section ref={panel} tabIndex={-1} className="cookie-panel" aria-labelledby="cookie-title">
    <strong id="cookie-title">Настройки cookie</strong>
    <p>С вашего согласия мы используем Яндекс Метрику для анализа посещений сайта.{' '}
      <Link href="/legal">Политика конфиденциальности</Link></p>
    {settings && choice && <p>Ваш выбор: {choice === 'accepted' ? 'аналитика разрешена' : 'аналитика отключена'}.</p>}
    <div className="cookie-actions">
      <button type="button" className="btn" onClick={() => choose('accepted')}>Принять</button>
      <button type="button" className="btn btn-secondary" onClick={() => choose('declined')}>Отклонить</button>
    </div>
  </section>
}
