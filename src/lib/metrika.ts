const counter = 114993668
const origin = 'https://ritualgroup24.ru'
const scriptUrl = 'https://mc.yandex.ru/metrika/tag.js?id=' + counter
type Goal = 'phone_click' | 'messenger_click' | 'lead_success' | 'calculator_complete' |
  'product_add' | 'selection_submit' | 'funeral_order'
type Tag = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number }
declare global {
  interface Window { ym?: Tag }
}

let previousUrl = ''
let pendingTag: Tag | undefined
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid']

export function campaignQuery(search: string) {
  const input = new URLSearchParams(search)
  const allowed = new URLSearchParams()
  for (const key of campaignKeys) {
    const value = input.get(key)
    if (value) allowed.set(key, value)
  }
  return allowed.toString()
}

export function stopMetrika() {
  if (!previousUrl) return
  previousUrl = ''
  try {
    if (pendingTag && window.ym === pendingTag) pendingTag.a?.splice(0)
    window.ym?.(counter, 'destruct')
  } catch { /* The tag may be unavailable. */ }
}

export function pageView(pathname: string, campaign: string) {
  if (window.location.origin !== origin || pathname !== window.location.pathname ||
      /^\/(admin|api)(\/|$)/.test(pathname)) return
  const url = origin + pathname
  if (previousUrl === url) return
  try {
    const referrer = previousUrl || (/^https?:\/\//i.test(document.referrer) ? new URL(document.referrer).origin : '')
    const hitUrl = !previousUrl && campaign ? url + '?' + campaign : url
    if (!previousUrl) {
      if (!window.ym) {
        const queue: Tag = (...args) => { queue.a!.push(args) }
        queue.a = []
        queue.l = Date.now()
        window.ym = queue
        pendingTag = queue
      }
      window.ym(counter, 'init', {
        ssr: true, defer: true, webvisor: false, ecommerce: false,
        clickmap: true, trackLinks: true, accurateTrackBounce: true, url: hitUrl, referrer,
      })
      if (!document.querySelector('script[src="' + scriptUrl + '"]')) {
        const script = document.createElement('script')
        script.async = true
        script.referrerPolicy = 'no-referrer'
        script.src = scriptUrl
        document.head.appendChild(script)
      }
    }
    window.ym?.(counter, 'hit', hitUrl, { referer: referrer })
    previousUrl = url
  } catch { /* Analytics is optional. */ }
}

export function reachGoal(goal: Goal) {
  if (!previousUrl) return
  try { window.ym?.(counter, 'reachGoal', goal) } catch { /* Keep the user action independent. */ }
}

export function trackLink(event: MouseEvent) {
  if (!previousUrl || (event.type === 'auxclick' && event.button !== 1)) return
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
  if (!link) return
  const messenger = link.hasAttribute('data-messenger')
  const phone = link.protocol === 'tel:'
  // Exclude contact details and parameterized destinations from automatic link reporting.
  if (window.location.search || window.location.hash ||
      messenger || phone || !/^https?:$/.test(link.protocol) || link.search || link.hash ||
      link.username || link.password || (link.origin !== origin && link.pathname !== '/'))
    link.classList.add('ym-disable-tracklink')
  if (phone) reachGoal('phone_click')
  else if (messenger) reachGoal('messenger_click')
}
