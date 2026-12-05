import assert from 'node:assert/strict'
import test from 'node:test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { setTimeout as sleep } from 'node:timers/promises'
import { readFile } from 'node:fs/promises'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'
import { migrations } from '../migrations/index.ts'
import { seedInfo } from '../scripts/info/seed.mjs'
import { editorialContent } from '../src/lib/article-sections.ts'
import { materialKey, resolveTarget, routeHref } from '../src/info/targets.ts'
import { normalizeSearch, searchMaterials } from '../src/info/search.ts'
import { guidePath, situations } from '../src/guide/data.ts'

const initial = JSON.parse(await readFile(new URL('../scripts/info/content.json', import.meta.url)))
test('старые карточки, все назначения и безопасные адреса', () => {
  const index = { pages: new Map([[1,'/doc']]), serviceLinks: new Map([[2,'/service']]), categoryLinks: new Map([[3,'/cat']]),
    products: new Set([4]), about: false, headings: new Map([['/service',[{ title: 'Смета', id: 'section-4' }]]]),
    canonicals: new Map([['/doc','https://example.test/doc'],['/old','https://example.test/doc']]) }
  const resolve = t => resolveTarget(t,index)
  assert.equal(resolve({ page: 1 }), '/doc')
  assert.equal(resolve({ page: 1, targetType: 'page' }), '/doc')
  assert.equal(resolve({ targetType: 'service', service: 2, heading: 'Смета' }), '/service#section-4')
  assert.equal(resolve({ targetType: 'service', service: 2, heading: 'Прежний заголовок' }), '/service')
  assert.equal(resolve({ targetType: 'serviceCategory', serviceCategory: 3 }), '/cat')
  assert.equal(resolve({ targetType: 'product', product: 4 }), '/products#product-4')
  assert.equal(resolve({ targetType: 'route', route: '/prices' }), '/prices')
  for (const t of [{ page: null }, { page: 8 }, { page: 1, product: 4 }, { targetType: 'service', service: 999 },
    { targetType: 'route', route: '/about' }, { targetType: 'serviceCategory', serviceCategory: 99 }, { targetType: 'product', product: 99 }]) assert.equal(resolve(t), null)
  for (const key of situations) assert.equal(routeHref(guidePath,key), guidePath+'?situation='+key+'#situations')
  for (const key of ['burial','cremation']) assert.equal(routeHref('/funeral',null,key),'/funeral?format='+key+'#offers')
  for (const route of ['//outside.test','https://outside.test','javascript:alert(1)','/missing','/prices?x=1','/info','__proto__']) assert.equal(routeHref(route), null)
  assert.equal(routeHref('/funeral',null,'x'),null)
  assert.equal(routeHref('/prices','home'),null)
  assert.equal(routeHref(guidePath,'away&x=1'),null)
  assert.equal(materialKey('/doc',index),materialKey('/old',index))
})
test('поиск по нескольким словам, синониму и рубрике, сброс и пустая выдача', () => {
  const entries = [{ key:'1',group:'a',text:normalizeSearch('Город · Рубрика Документы · Учёт, справка') },
    { key:'2',group:'b',text:normalizeSearch('Память · Могила') }]
  for (const query of ['  УЧЕТ   СПРАВКА ','рубрик докум','УЧЁТ']) assert.deepEqual([...searchMaterials(entries,query,'')],['1'])
  assert.equal(searchMaterials(entries,'справка','b').size,0)
  assert.equal(searchMaterials(entries,'xyz','').size,0)
  assert.deepEqual([...searchMaterials(entries,'','b')],['2'])
  assert.equal(searchMaterials(entries,'','').size,2)
})
test('точный первый H1 удаляется только из представления статьи', () => {
  const body = { root:{ children:[{type:'heading',tag:'h1',children:[{text:'Документы'}]},{type:'heading',tag:'h2'}] } }
  assert.equal(editorialContent(body,'Документы').root.children.length,1)
  assert.equal(editorialContent(body,'Другой'),body)
  assert.equal(body.root.children.length,2)
})

async function server(t, indexing) {
  const socket = createServer().listen(0,'127.0.0.1')
  await once(socket,'listening')
  const port = socket.address().port
  await new Promise(resolve => socket.close(resolve))
  const child = spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{
    windowsHide:true,stdio:'ignore',env:{ ...process.env, SEO_INDEXING_ENABLED:String(indexing), TELEGRAM_BOT_TOKEN:'', TELEGRAM_CHAT_BOT_TOKEN:'', SMTP_HOST:'' },
  })
  t.after(async () => { if (child.exitCode === null && !child.signalCode) { const done = once(child,'exit'); child.kill(); await done } })
  const get = (path, options = {}) => fetch('http://127.0.0.1:'+port+path,{headers:{'User-Agent':'Googlebot'}, ...options})
  for (let i=0;i<100;i++) { if (await get('/api/health').then(r=>r.ok,()=>false)) break; await sleep(150) }
  const html = async (path = '/info') => { const r = await get(path); assert.equal(r.status,200,path); return r.text() }
  return { html, get }
}
test('миграция старых данных, конкурентный seed, публикация, SEO и SSR', async t => {
  const uri = new URL(process.env.INFO_TEST_DATABASE_URL)
  assert.ok(['127.0.0.1','localhost'].includes(uri.hostname) && /^\/remember_info_test(?:_\w+)?$/.test(uri.pathname))
  Object.assign(process.env,{ DATABASE_URL:uri.href, NODE_ENV:'production', SITE_URL:'https://example.test',
    PAYLOAD_SECRET:'local-info-tests-isolated-only-secret-2026' })
  const { default:config } = await import('../payload.config.ts')
  const p = await getPayload({config})
  t.after(()=>p.destroy())
  const db = p.db.drizzle
  assert.equal((await db.execute(sql`SELECT to_regclass('public.pages') AS name`)).rows[0].name,null,'Требуется новая пустая тестовая база')
  const index = migrations.findIndex(m=>m.name.endsWith('_info_hub'))
  assert.ok(index>0)
  await p.db.migrate({migrations:migrations.slice(0,index)})
  const docSlug='kakie-dokumenti-mogut-ponadobitsy', oldSlug='shto-delat-v-pervyu-ochered'
  const lexical = title => ({ root:{type:'root',version:1,format:'',direction:null,indent:0,children:[{type:'heading',tag:'h1',version:1,
    children:[{type:'text',text:title,version:1,format:0,mode:'normal',style:'',detail:0}]}]} })
  for (const [slug,title] of [[docSlug,'Какие документы могут понадобиться'],[oldSlug,'Что делать в первую очередь']]) {
    await db.execute(sql`INSERT INTO pages (slug,title,content,_status) VALUES (${slug},${title},${JSON.stringify(lexical(title))}::jsonb,'published');
    `)
    await db.execute(sql`INSERT INTO info_articles (title,page_id,summary,_status) SELECT title,id,'Прежняя аннотация','published' FROM pages WHERE slug=${slug}`)
  }
  await db.execute(sql`INSERT INTO _pages_v(parent_id,version_title,version_slug,version_content,version__status,version_created_at,version_updated_at,latest)
    SELECT id,title,slug,content,'published',created_at,updated_at,true FROM pages;
    INSERT INTO _info_articles_v(parent_id,version_title,version_page_id,version_summary,version__status,version_created_at,version_updated_at,latest)
    SELECT id,title,page_id,'Незавершённая редакция','draft',created_at,updated_at,true FROM info_articles;`)
  await p.db.migrate({migrations})
  const create=(collection,data)=>p.create({collection,depth:0,data:{...data,_status:'published'}})
  const update=(collection,id,data,draft=false)=>p.update({collection,id,data,depth:0,draft})
  const docs=async(collection,where={})=>(await p.find({collection,where,depth:0,pagination:false})).docs
  const counts=async()=>Promise.all(['pages','services','media','faqs'].map(async collection=>(await p.count({collection})).totalDocs))
  const legacy=(await docs('pages',{slug:{equals:docSlug}}))[0]
  const original=(await docs('info-articles',{page:{equals:legacy.id}}))[0]
  assert.equal(legacy.editorial,true)
  assert.equal(legacy.legacyArticleSummary,original.summary)
  assert.deepEqual(legacy.content,lexical(legacy.title))
  const sparse=await seedInfo(p)
  assert.equal(sparse.entries.filter(e=>e.status==='skipped').length,12)
  for(const group of initial.categories) for(const item of group.cards) {
    if(!['service','serviceCategory'].includes(item.targetType)) continue
    const page=await create('pages',{title:item.title,slug:item.slug})
    await create(item.targetType==='service'?'services':'service-categories',{title:item.title,slug:item.slug,page:page.id,active:true})
  }
  for(const question of ['Какие документы могут понадобиться?','Можно ли выбрать только отдельные услуги?','Как узнать итоговую стоимость?','Можно ли обратиться ночью?'])
    await create('faqs',{question,answer:'Ответ редактора для проверки.'})
  await p.updateGlobal({slug:'company-settings',data:{allowIndexing:true,companyName:'Ритуал Групп 24',phone:'+7 (000) 000-00-42'}})
  const before=await counts()
  const plan=await seedInfo(p)
  assert.equal(plan.entries.length,15)
  assert.equal(plan.entries.filter(e=>e.status==='planned').length,14)
  assert.equal((await docs('info-categories')).length,0)
  const results=await Promise.all([seedInfo(p,true),seedInfo(p,true)])
  assert.deepEqual(results.map(r=>r.status).sort(),['already-initialized','published'])
  assert.deepEqual(await counts(),before)
  const [hub]=await docs('site-seo',{route:{equals:'/info'}})
  const topics=await docs('info-categories')
  const all=await docs('info-articles')
  assert.equal(topics.length,4)
  assert.equal(all.length,16)
  const readCard=draft=>p.findByID({collection:'info-articles',id:original.id,depth:0,draft})
  assert.equal((await readCard(false)).page,legacy.id)
  assert.equal((await readCard(false)).category,topics.find(r=>r.slug==='documents').id)
  assert.equal((await readCard(true)).summary,'Незавершённая редакция')
  const {html,get}=await server(t,false)
  const {html:open}=await server(t,true)
  const exposed=await (await get('/api/site-seo/'+hub.id+'?depth=3&draft=true')).json()
  assert.equal(exposed.infoSections?.length ?? 0,0)
  const legacyPublic=await (await get('/api/info-articles/'+original.id+'?depth=1')).json()
  assert.equal(legacyPublic.page.slug,docSlug)
  const lead=await get('/api/leads',{method:'POST',headers:{'Content-Type':'application/json',origin:process.env.SITE_URL,'x-real-ip':'192.0.2.24'},
    body:JSON.stringify({name:'Проверка раздела',phone:'+70000000042',personalDataConsent:true,requestType:'callback',source:'/info'})})
  assert.equal(lead.status,201,await lead.text())
  assert.equal((await docs('leads',{source:{equals:'/info'}})).length,1)
  const initialHtml=await html()
  const main=markup=>markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || ''
  assert.equal((main(initialHtml).match(/<h1\b/g)||[]).length,1)
  assert.ok(initialHtml.includes('<title>'+initial.seoTitle+'</title>'))
  assert.ok(initialHtml.includes('name="description" content="'+initial.seoDescription+'"'))
  assert.ok(initialHtml.includes('rel="canonical" href="https://example.test/info"'))
  assert.ok(initialHtml.includes('property="og:title" content="'+initial.seoTitle+'"'))
  assert.match(initialHtml,/noindex, nofollow/)
  assert.match(await html('/robots.txt'),/Disallow: \/\s/)
  assert.ok(!(await html('/sitemap.xml')).includes('<loc>'))
  assert.match(await open(),/index, follow/)
  const sitemap=await open('/sitemap.xml')
  assert.equal(sitemap.split('https://example.test/info</loc>').length-1,1)
  assert.ok(!/situation=|#product-|\/info\//.test(sitemap))
  const graph=JSON.parse(initialHtml.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph']
  assert.ok(graph.some(n=>n['@type']==='CollectionPage'))
  assert.equal(graph.filter(n=>n['@type']==='Organization').length,1)
  assert.deepEqual(graph.find(n=>n['@type']==='BreadcrumbList').itemListElement.map(i=>i.name),['Главная','Полезная информация'])
  for(const c of initial.categories.flatMap(g=>g.cards)) assert.ok(main(initialHtml).includes('href="/'+c.slug+'"'),c.slug)
  for(const key of situations) {
    const href=routeHref(guidePath,key)
    assert.ok(main(initialHtml).includes('href="'+href+'"'))
    assert.ok((await html(href)).includes('id="situations"'))
  }
  for(const slug of [docSlug,oldSlug]) assert.equal((main(await html('/'+slug)).match(/<h1\b/g)||[]).length,1)
  assert.ok(!initialHtml.includes('Незавершённая редакция'))
  assert.ok((await html('/'+docSlug)).includes('name="description" content="Прежняя аннотация"'))
  const service=(await docs('services'))[0], originalPage=await p.findByID({collection:'pages',id:service.page})
  await update('pages',originalPage.id,{slug:'updated-landing'})
  assert.ok(main(await html()).includes('href="/updated-landing"'))
  await update('services',service.id,{_status:'draft'})
  assert.ok(!main(await html()).includes('href="/updated-landing"'))
  await update('pages',originalPage.id,{slug:originalPage.slug})
  await update('services',service.id,{_status:'published'})
  const navCard=all.find(c=>c.service===service.id)
  const headings=(...titles)=>({root:{...lexical('x').root,children:titles.map(title=>({...lexical(title).root.children[0],tag:'h2'}))}})
  await update('pages',originalPage.id,{content:headings('Смета','Сроки')})
  await update('info-articles',navCard.id,{heading:'Смета'})
  assert.ok(main(await html()).includes('href="/'+originalPage.slug+'#section-1"'))
  await update('pages',originalPage.id,{content:headings('Сроки','Смета')})
  assert.ok(main(await html()).includes('href="/'+originalPage.slug+'#section-2"'))
  assert.ok(main(await html('/'+originalPage.slug)).includes('id="section-2"'))
  await update('pages',originalPage.id,{content:originalPage.content || null})
  assert.ok(main(await html()).includes('href="/'+originalPage.slug+'"'))
  await update('info-articles',navCard.id,{heading:null})
  const topic=topics.find(t=>t.slug==='documents')
  await update('info-categories',topic.id,{visible:false})
  assert.ok(!main(await html()).includes('href="/'+docSlug+'"'))
  await update('info-categories',topic.id,{title:'Изменённая рубрика',visible:true,sortOrder:-5})
  assert.ok(main(await html()).includes('Изменённая рубрика'))
  await update('info-categories',topic.id,{title:topic.title,sortOrder:topic.sortOrder})
  const category=(await docs('service-categories'))[0]
  const categoryPage=await p.findByID({collection:'pages',id:category.page})
  await update('service-categories',category.id,{active:false})
  assert.ok(!main(await html()).includes('href="/'+categoryPage.slug+'"'))
  await update('service-categories',category.id,{active:true})
  await update('pages',legacy.id,{_status:'draft'})
  assert.ok(!main(await html()).includes('href="/'+docSlug+'"'))
  await update('pages',legacy.id,{_status:'published'})
  const faq=(await docs('faqs'))[0]
  await update('faqs',faq.id,{answer:'Отредактированный опубликованный ответ'})
  assert.ok(main(await html()).includes('Отредактированный опубликованный ответ'))
  await update('faqs',faq.id,{answer:faq.answer})
  await p.updateGlobal({slug:'company-settings',data:{workingHours:'Расписание тестового стенда'}})
  assert.ok(main(await html()).includes('Расписание тестового стенда'))
  await p.updateGlobal({slug:'company-settings',data:{workingHours:'Круглосуточно, без выходных'}})
  const product=await create('products',{title:'Проверочный товар',slug:'urn-test',isAvailable:true})
  const card=await create('info-articles',{title:'Карточка товара',targetType:'product',product:product.id,icon:'House',category:topic.id})
  assert.ok(main(await html()).includes('href="/products#product-'+product.id+'"'))
  assert.ok(main(await html('/products')).includes('id="product-'+product.id+'"'))
  await update('products',product.id,{isAvailable:false})
  assert.ok(!main(await html()).includes('Карточка товара'))
  await update('info-articles',card.id,{targetType:'route',route:'/prices',category:all.find(c=>c.route==='/prices').category})
  assert.equal(main(await html()).split('href="/prices"').length-1,1)
  await update('info-articles',card.id,{route:'/legal',visible:false})
  assert.ok(!main(await html()).includes('Карточка товара'))
  await p.delete({collection:'info-articles',id:card.id})
  const imageFile=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXioAAAAASUVORK5CYII=','base64')
  const image=await p.create({collection:'media',data:{alt:'Проверочная обложка'},file:{name:'info-check.png',data:imageFile,size:imageFile.length,mimetype:'image/png'}})
  const serviceCard=all.find(c=>c.targetType==='service')
  await update('info-articles',serviceCard.id,{image:image.id,icon:'Plane'})
  assert.ok(main(await html()).includes('alt="Проверочная обложка"'))
  await update('media',image.id,{alt:'Новое описание обложки'})
  assert.ok(main(await html()).includes('alt="Новое описание обложки"'))
  await update('info-articles',serviceCard.id,{image:null,icon:serviceCard.icon})
  await update('pages',legacy.id,{editorialReviewedOn:'2026-11-29T00:00:00.000Z'})
  assert.match(main(await html()),/<time dateTime="2026-11-29/i)
  await update('pages',legacy.id,{editorialReviewedOn:null})
  const changed=structuredClone(hub.infoSections)
  changed.find(b=>b.blockType==='infoHero').title='Редакторский первый экран'
  changed.find(b=>b.blockType==='infoGuide').visible=false
  changed.reverse()
  await update('site-seo',hub.id,{infoSections:changed,_status:'draft'},true)
  assert.ok(!(await html()).includes('Редакторский первый экран'))
  await update('site-seo',hub.id,{infoSections:changed,_status:'published'})
  const edited=main(await html())
  assert.ok(edited.includes('Редакторский первый экран')&&!edited.includes('?situation='))
  assert.ok(edited.indexOf('<h2>Не нашли ответ')<edited.indexOf('<h1>Редакторский первый экран'))
  assert.equal((await seedInfo(p,true)).status,'already-initialized')
  assert.equal((await docs('info-articles')).length,16)
  await update('site-seo',hub.id,{infoSections:[],seoTitle:'Выбор редактора'})
  await seedInfo(p,true)
  const cleared=main(await html())
  assert.ok(cleared.includes('<h1>Полезная информация</h1>')&&!cleared.includes('<section'))
  assert.ok((await html()).includes('<title>Выбор редактора</title>'))
  await update('site-seo',hub.id,{infoSections:hub.infoSections,seoTitle:hub.seoTitle})
  const removed=all.find(c=>c.route==='/prices')
  await p.delete({collection:'info-articles',id:removed.id})
  assert.equal((await seedInfo(p,true)).status,'already-initialized')
  assert.ok(!main(await html()).includes('href="/prices"'))
  // Keep the final visual fixture complete after checking an intentional deletion.
  await create('info-articles',{title:removed.title,summary:removed.summary,category:removed.category,targetType:'route',route:'/prices',icon:removed.icon,sortOrder:removed.sortOrder})
  await update('site-seo',hub.id,{_status:'draft'})
  assert.equal((await get('/info')).status,404)
  const unavailable=await open('/sitemap.xml')
  assert.ok(!unavailable.includes('/info</loc>'))
  await update('site-seo',hub.id,{_status:'published'})
  await p.db.migrate({migrations})
})
