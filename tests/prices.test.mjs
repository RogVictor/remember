import test from 'node:test'
import assert from 'node:assert/strict'
import { Agent } from 'undici'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { calculate, formatTariff, estimateVersion } from '../src/prices/model.ts'
import { sendTelegramLeadNotification } from '../src/lib/lead-notifications.ts'

const row = {
  id: 1,
  service: 2,
  title: 'Перевозка',
  href: '/transport',
  priceType: 'from',
  priceMin: 45,
  price: 99999,
  priceMax: 77777,
  approved: false,
  quantityLimit: 20000,
  unit: 'км',
  calculator: true,
  showOnService: true,
  incompatible: [],
  terms: 'По согласованному маршруту.',
}
const choice = (id, quantity = 1) => ({ id, quantity })
test('рубли, количества, разные единицы и актуальные границы', () => {
  const fixed = { ...row, id: 2, priceType: 'fixed', price: 1.25 }
  const range = { ...row, id: 3, priceType: 'range', priceMin: 10, priceMax: 20 }
  const request = { ...row, id: 4, priceType: 'request' }
  const quote = calculate(
    [row, fixed, range, request],
    [choice(1, 100), choice(2, 4), choice(3, 2), choice(4)],
  )
  assert.deepEqual([quote.min, quote.max, quote.market], [4525, null, true])
  assert.match(quote.total, /^от /)
  assert.deepEqual(
    quote.lines.map((l) => l.min),
    [4500, 5, 20, null],
  )
  assert.equal(calculate([fixed], [choice(2, 4)]).total, '5 ₽')
  assert.equal(calculate([range], [choice(3, 2)]).total, '20 ₽ – 40 ₽')
  assert.equal(calculate([request], [choice(4)]).total, 'По запросу')
  assert.equal(formatTariff({ ...row, priceType: 'free' }), 'Бесплатно')
  for (const type of ['external', 'included'])
    assert.equal(calculate([{ ...row, priceType: type }], [choice(1)]).min, null)
  assert.notEqual(estimateVersion(quote), estimateVersion({ ...quote, market: false }))
})
test('совместимость, снятые тарифы, пределы количества, скрытый калькулятор', () => {
  for (const n of [0, -1, 1.1, '2', Infinity, 20001]) assert.throws(() => calculate([row], [choice(1, n)]))
  for (const selection of [[choice(99)], [], [choice(1), choice(1)]])
    assert.throws(() => calculate([row], selection))
  for (const other of [
    { ...row, id: 2, standalone: true },
    { ...row, id: 2, incompatible: [1] },
  ])
    assert.throws(() => calculate([row, other], [choice(1), choice(2)]))
  assert.throws(() => calculate([{ ...row, calculator: false }], [choice(1)]))
  assert.equal(calculate([{ ...row, calculator: false }], [choice(1)], '/transport').min, 45)
})
test('короткий и длинный расчёт доставляются через имитацию существующего Telegram API', async (t) => {
  Object.assign(process.env, {
    TELEGRAM_BOT_TOKEN: '100:local',
    TELEGRAM_CHAT_ID: '123',
    TELEGRAM_CHAT_PROXY_URL: '',
  })
  const calls = []
  const server = createServer(async (req, res) => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    calls.push({ url: req.url, body: Buffer.concat(chunks).toString('utf8') })
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end('{"ok":true}')
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const dispatch = Agent.prototype.dispatch
  t.mock.method(Agent.prototype, 'dispatch', function (options, handler) {
    assert.equal(String(options.origin), 'https://api.telegram.org')
    return dispatch.call(this, { ...options, origin: 'http://127.0.0.1:' + server.address().port }, handler)
  })
  for (const long of [false, true]) {
    const snapshot = calculate(
      [{ ...row, title: long ? 'Перевозка '.repeat(500) : 'Перевозка' }],
      [choice(1, 10)],
    )
    const method = long ? 'sendDocument' : 'sendMessage'
    await sendTelegramLeadNotification({
      id: 17,
      name: '<Проверка>',
      phone: '70000000000',
      source: '/prices',
      createdAt: new Date().toISOString(),
      estimateSnapshot: snapshot,
    })
    const { url, body: received } = calls.at(-1)
    assert.equal(url, '/bot100:local/' + method)
    assert.match(received, /Перевозка/)
    if (!long) {
      const { text } = JSON.parse(received)
      assert.match(text, /рыночный ориентир/)
      assert.match(text, /450 ₽/)
      assert.match(text, /Услуга №2 · тариф №1/)
    }
  }
  assert.equal(calls.length, 2)
})
