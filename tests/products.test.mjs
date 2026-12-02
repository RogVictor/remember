import assert from 'node:assert/strict'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { getPayload } from 'payload'
import { seedProducts } from '../scripts/products/seed.mjs'
import catalog from '../scripts/products/catalog.json' with { type: 'json' }
import { productSnapshot, ProductSelectionError } from '../src/products/snapshot.ts'

test('публикация, сохранение правок, идемпотентность и проверка подборки', async t => {
  const db = new URL(process.env.PRODUCTS_TEST_DATABASE_URL)
  assert.ok(['127.0.0.1', 'localhost'].includes(db.hostname) && db.pathname.endsWith('_test'))
  Object.assign(process.env, {DATABASE_URL: db.href, SITE_URL: 'https://integration.invalid', NODE_ENV: 'production',
    PAYLOAD_SECRET: 'local-product-catalog-integration-test-only', PAYLOAD_MEDIA_DIR: await mkdtemp(join(tmpdir(), 'products-media-'))})
  const {default: config} = await import('../payload.config.ts')
  const payload = await getPayload({config})
  t.after(() => payload.destroy())
  const count = async collection => (await payload.count({collection})).totalDocs
  assert.equal(await count('products'), 0, 'Нужна пустая мигрированная тестовая БД')
  const create = data => payload.create({collection:'products', depth:0, data})
  const get = id => payload.findByID({collection:'products', depth:0, id})
  const prices = catalog.flatMap(c => c.products)
  const old = await create({title: prices[0].title, slug: 'editor-model', priceType: 'fixed', price: 12345,
    summary: 'Описание редактора', specifications: [{label:'Отделка', value:'По образцу'}], _status: 'published'})
  await payload.update({collection:'products', id:old.id, draft:true, data:{summary:'Неопубликованный текст', _status:'draft'}})
  const draft = await create({title:prices[1].title, slug:prices[1].slug, priceType:'on-request', _status:'draft'})
  await payload.update({collection:'products', id:draft.id, draft:true, data:{slug:'editor-draft',title:'Черновик редактора',_status:'draft'}})
  const unrelated = await create({title:'Другой товар',slug:'unrelated',priceType:'fixed',price:700,_status:'published'})
  const first = await seedProducts(payload)
  assert.equal(first.categoriesCreated,10)
  assert.equal(first.productsCreated,163)
  assert.equal(first.productsReused,2)
  assert.equal(await count('products'),166)
  assert.equal((await get(draft.id))._status,'published')
  assert.equal((await get(draft.id)).startingPrice,prices[1].startingPrice)
  const live = await get(old.id)
  assert.equal(live.slug,'editor-model')
  assert.equal(live.priceType,'fixed')
  assert.equal(live.price,12345)
  assert.equal(live.summary,'Описание редактора')
  assert.equal(live.specifications[0].value,'По образцу')
  assert.equal((await payload.findByID({collection:'products',id:old.id,draft:true})).summary,'Неопубликованный текст')
  assert.equal((await get(unrelated.id)).updatedAt,unrelated.updatedAt)
  assert.ok(first.preserved.find(p => p.id === old.id)?.fields.includes('priceType'))
  const groups = [{label:'Размер',required:true,choices:[{label:'Выбранный размер'}]},
    {label:'Скрытые',visible:false,choices:[{label:'Внутреннее значение'}]}]
  const edited = await payload.update({collection:'products', id:draft.id, data:{
    title:'Редакторское название',slug:'edited-slug',startingPrice:7654,optionGroups:groups,_status:'published',
  }})
  const beforeVersions = (await payload.findVersions({collection:'products',limit:1})).totalDocs
  const second = await seedProducts(payload)
  assert.equal(second.productsCreated,0)
  assert.equal(second.productsReused,165)
  assert.equal(second.categoriesCreated,0)
  assert.equal(second.categoriesReused,10)
  assert.equal((await get(draft.id)).startingPrice,7654)
  assert.equal((await get(draft.id)).updatedAt,edited.updatedAt)
  assert.equal((await payload.findVersions({collection:'products',limit:1})).totalDocs,beforeVersions)
  assert.equal((await seedProducts(payload,true)).status,'already-initialized')
  const [required, hidden] = edited.optionGroups
  const line = {productId:draft.id, quantity:2, options:{[required.id]:required.choices[0].id}, amount:1, title:'Старое название'}
  const [snapshot] = await productSnapshot(payload,[line])
  assert.deepEqual(snapshot, {productId:draft.id, title:edited.title,slug:edited.slug,quantity:2,priceType:'from',amount:7654,
    options:[{group:'Размер',value:'Выбранный размер'}]})
  for (const change of [{quantity:0},{quantity:100},{quantity:1.5},{options:{}},{options:{[required.id]:'removed'}},
    {options:{...line.options,[hidden.id]:hidden.choices[0].id}},{productId:999999}]) {
    await assert.rejects(() => productSnapshot(payload,[{...line,...change}]),ProductSelectionError)
  }
  await payload.update({collection:'product-categories',id:(await get(draft.id)).productCategory, data:{visible:false,_status:'published'}})
  await assert.rejects(() => productSnapshot(payload,[line]),ProductSelectionError)
})
