import assert from 'node:assert/strict'
import test from 'node:test'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { Agent } from 'undici'
import '../scripts/payload-cli-loader.mjs'
import { createLeadAndNotify, deliverLeadNotifications } from '../src/lib/lead-flow.ts'
import { normalizeLeadSubmission } from '../src/lib/lead-validation.ts'

const { sendTelegramLeadNotification, toLeadForNotification } = await import('../src/lib/lead-notifications.ts')

test('feedback uses one configured Telegram recipient and retries only failed delivery', async t => {
  const calls = []
  const paths = []
  const telegram = createServer(async (request, response) => {
    let body = ''
    for await (const chunk of request) body += chunk
    calls.push(JSON.parse(body))
    paths.push(request.url)
    response.writeHead(calls.length === 1 ? 503 : 200, { 'content-type': 'application/json' })
    response.end(JSON.stringify({ ok: calls.length > 1 }))
  })
  telegram.listen(0, '127.0.0.1')
  await once(telegram, 'listening')
  t.after(() => telegram.close())
  const dispatch = Agent.prototype.dispatch
  t.mock.method(Agent.prototype, 'dispatch', function (options, handler) {
    assert.equal(String(options.origin), 'https://api.telegram.org')
    return dispatch.call(this, { ...options, origin: `http://127.0.0.1:${telegram.address().port}` }, handler)
  })
  Object.assign(process.env, {
    TELEGRAM_BOT_TOKEN: '111:fixture', TELEGRAM_CHAT_ID: '',
    TELEGRAM_CHAT_BOT_TOKEN: '222:fixture', TELEGRAM_CHAT_GROUP_ID: '-222',
    TELEGRAM_CHAT_PROXY_URL: '', SITE_URL: 'https://ritualgroup24.ru',
  })
  const submission = normalizeLeadSubmission({
    name: 'Анна <А&Б>', phone: '+7 (999) 123-45-67', source: '/guide#feedback',
    requestType: 'callback', personalDataConsent: 'true', website: '',
  })
  let record
  let emails = 0
  const sendEmail = async () => { emails++ }
  await createLeadAndNotify(async () => {
    record = { ...submission, id: 17, createdAt: '2026-01-01T22:15:00Z' }
    return toLeadForNotification(record)
  }, sendTelegramLeadNotification, sendEmail, async (id, statuses) => {
    assert.equal(id, record.id)
    Object.assign(record, statuses)
  }, assert.fail)
  assert.equal(record.notificationStatus, 'partial')
  assert.equal(record.telegramStatus, 'failed')
  assert.equal(record.personalDataConsent, true)
  const retry = () => deliverLeadNotifications(record,
    () => sendTelegramLeadNotification(toLeadForNotification(record)), sendEmail)
  Object.assign(record, await retry())
  assert.equal(record.notificationStatus, 'sent')
  assert.equal((await retry()).notificationStatus, 'sent')
  assert.equal(emails, 1)
  assert.equal(calls.length, 2)
  assert.deepEqual(calls[0], calls[1])
  assert.equal(calls[0].chat_id, '-222')
  assert.equal(calls[0].parse_mode, 'HTML')
  for (const line of [
    '<b>🔔 Новая заявка — обратная связь</b>', '👤 Имя: Анна &lt;А&amp;Б&gt;',
    '📞 Телефон: +79991234567', '📍 Источник: https://ritualgroup24.ru/guide#feedback',
    '🌐 Сайт: ritualgroup24.ru', '02.01.2026, 01:15:00 МСК', '🆔 Заявка: 17',
  ]) assert.ok(calls[0].text.includes(line), line)
  assert.doesNotMatch(calls[0].text, /Email:|Сообщение:/)

  process.env.TELEGRAM_CHAT_ID = '-111'
  await sendTelegramLeadNotification(toLeadForNotification({
    ...record, source: '/contacts#callback', message: '<текст>', email: 'anna@example.org',
  }))
  assert.equal(calls[2].chat_id, '-111')
  assert.match(calls[2].text, /💬 Сообщение: &lt;текст&gt;/)
  assert.match(calls[2].text, /📧 Email: anna@example.org/)
  assert.deepEqual(paths, ['/bot222:fixture/sendMessage', '/bot222:fixture/sendMessage', '/bot111:fixture/sendMessage'])
})
