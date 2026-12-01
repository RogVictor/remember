import PDFDocument from 'pdfkit'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { formatTariff, isMarket } from './model.ts'
import { DEFAULT_COMPANY_SETTINGS } from '../lib/cms-types.ts'

export async function renderPricePdf(items, company) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 44,
    info: { Title: 'Прайс-лист ритуальных услуг', Author: company.companyName },
  })
  const chunks = []
  const finished = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.once('end', () => resolve(Buffer.concat(chunks)))
    doc.once('error', reject)
  })
  const font =
    process.platform === 'win32'
      ? path.join(process.env.WINDIR || 'C:/Windows', 'Fonts', 'arial.ttf')
      : '/usr/share/fonts/dejavu/DejaVuSans.ttf'
  doc.font(font)
  const fallback = path.join(process.cwd(), 'public', 'ritualgroup24_favicon.png')
  let logo = fallback
  if (company.logo?.url) {
    const url = new URL(company.logo.url, 'https://local.invalid')
    const name = decodeURIComponent(url.pathname.split('/').pop() || '')
    if (url.pathname.startsWith('/api/media/file/') && name && path.basename(name) === name)
      logo = path.join(/* turbopackIgnore: true */ process.env.PAYLOAD_MEDIA_DIR || 'media', name)
  }
  const image = await sharp(await readFile(/* turbopackIgnore: true */ logo).catch(() => readFile(fallback)))
    .resize({ width: 150, height: 100, fit: 'inside' })
    .png()
    .toBuffer()
  doc.image(image, 44, 40, { fit: [62, 45] })
  doc
    .fontSize(15)
    .text('RitualGroup24', 120, 44)
    .fontSize(10)
    .text(
      [company.phone !== DEFAULT_COMPANY_SETTINGS.phone && company.phone, company.email, company.workingHours]
        .filter(Boolean)
        .join(' · '),
    )
  doc.x = 44
  doc.moveDown(2)
  doc.fontSize(21).text('Прайс-лист ритуальных услуг')
  doc
    .fontSize(10)
    .text('Сформирован ' + new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' }))
  doc
    .moveDown()
    .text(
      'Рыночные ориентиры требуют согласования. Итог зависит от состава услуг и условий заказа. Расходы сторонних организаций уточняются отдельно.',
    )
  for (const category of new Set(items.map((i) => i.category))) {
    if (doc.y > doc.page.height - 140) doc.addPage()
    doc.moveDown().fontSize(14).fillColor('#57503f').text(category)
    for (const item of items.filter((i) => i.category === category)) {
      const label =
        item.title +
        ' · ' +
        formatTariff(item) +
        ' / ' +
        item.unit +
        (isMarket(item) ? ' · рыночный ориентир' : '')
      const height = doc.fontSize(11).heightOfString(label) + doc.fontSize(9).heightOfString(item.terms) + 16
      if (doc.y + height > doc.page.height - 44) doc.addPage()
      doc.moveDown(0.55).fontSize(11).fillColor('#292e2b').text(label)
      if (item.terms) doc.fontSize(9).fillColor('#454940').text(item.terms)
    }
  }
  doc.end()
  return finished
}
