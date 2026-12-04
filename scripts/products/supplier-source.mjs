import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, realpath } from 'node:fs/promises'
import path from 'node:path'

export const sha = bytes => createHash('sha256').update(bytes).digest('hex')
export const local = path.resolve('.supplier-local')
export const source = path.join(local, 'source')
const read = name => readFile(path.join(source, name), 'utf8')
const json = async name => JSON.parse(await read(name))

async function csv(name) {
  const content = (await read(name)).trim()
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < content.length; i++) {
    const ch = content[i]
    if (ch === '"') {
      if (quoted && content[i + 1] === '"') { field += '"'; i++ }
      else quoted = !quoted
    } else if (!quoted && (ch === ',' || ch === '\n')) {
      row.push(field.replace(/\r$/, ''))
      field = ''
      if (ch === '\n') { rows.push(row); row = [] }
    } else field += ch
  }
  assert.ok(!quoted, name)
  rows.push([...row, field])
  const headers = rows.shift()
  return rows.map(values => {
    assert.equal(values.length, headers.length, name)
    return Object.fromEntries(headers.map((k, i) => [k, values[i]]))
  })
}

const latin = Object.fromEntries([...('абвгдеёжзийклмнопрстуфхцчшщъыьэюя')].map((c,i) =>
  [c,'a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch _ y _ e yu ya'.split(' ')[i]]))
export function slug(p) {
  return (p.supplier_name + '-' + (p.supplier_article || p.import_key)).toLowerCase()
    .replace(/[а-яё]/g, c => latin[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export async function loadSource() {
  const {items} = await json('products.json')
  const categories = await json('categories.json')
  const manifest = await json('manifest.json')
  const quality = await csv('image_quality_report.csv')
  const review = await csv('images_manual_review.csv')
  const specs = await csv('specifications_added.csv')
  const images = items.flatMap(p => p.image_files)
  const byFile = new Map(manifest.images.map(f => [f.file, f]))
  const qa = new Map(quality.map(row => [row.file, row]))
  const byKey = new Map(items.map(p => [p.import_key, p]))
  assert.deepEqual([items.length, byKey.size, categories.length, images.length, byFile.size, qa.size],
    [514, 514, 10, 541, 541, 541])
  assert.deepEqual([manifest.total_items, manifest.total_images, manifest.total_groups], [514,541,11])
  assert.equal(new Set(images.map(f => f.file)).size, 541)
  assert.equal(new Set(categories.map(c => c.slug)).size, 10)
  for (const c of categories) assert.equal(items.filter(p => p.categorySlug === c.slug && c.groups.includes(p.group_key)).length, c.items)
  for (const p of items) {
    assert.ok(categories.some(c => c.slug === p.categorySlug && c.groups.includes(p.group_key)))
    assert.ok(p.review_required && p.supplier_availability === 'not_confirmed' && p.photo_permission === 'not_confirmed')
    const paths = new Set(p.image_files.map(f => f.file))
    assert.ok(paths.has(p.image_file))
    for (const v of [...p.variants ?? [], ...p.color_swatches ?? [], ...p.text_color_examples ?? []]) assert.ok(paths.has(v.image_file))
    for (const f of p.image_files) {
      const q = qa.get(f.file)
      assert.equal(q.import_key, p.import_key)
      assert.equal(q.status, f.qa_status)
      assert.equal(q.sha256, f.sha256)
      assert.equal(byFile.get(f.file)?.sha256, f.sha256)
      const filename = await realpath(path.resolve(source, f.file))
      assert.ok(filename.startsWith(await realpath(source) + path.sep))
      const bytes = await readFile(filename)
      assert.equal(sha(bytes), f.sha256, f.file)
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    }
  }
  for (const r of review) assert.equal(qa.get(r.file)?.status, r.status)
  for (const r of specs) assert.ok(byKey.get(r.import_key)?.specifications.some(s => s.label === r.label && s.value === r.value), r.import_key)
  return {items, categories, images, review, specs, quality}
}

export function groups(p, media) {
  const variants = new Map((p.variants ?? []).map(v => [v.label, v]))
  const result = (p.optionGroups ?? []).map(g => ({label: g.label, required: g.required,
    visible: g.visible ?? true, choices: (g.choices ?? g.options).map(c => ({label: c.label ?? c}))}))
  if (variants.size && !result.some(g => [...variants.keys()].every(k => g.choices.some(c => c.label === k)))) {
    result.push({label: 'Исполнение', required: variants.size > 1, visible: true, choices: [...variants.keys()].map(label => ({label}))})
  }
  for (const group of result) {
    const samples = group.label === 'Цвет ленты' ? p.color_swatches : group.label === 'Цвет текста' ? p.text_color_examples : []
    for (const choice of group.choices) {
      const v = variants.get(choice.label)
      if (v) Object.assign(choice, {sku: v.supplier_article, startingPrice: v.price_from_rub, image: media.get(v.image_file)})
      const sample = samples?.find(s => s.color === choice.label)
      if (sample) choice.image = media.get(sample.image_file)
    }
  }
  return result
}
