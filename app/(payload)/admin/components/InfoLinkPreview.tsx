'use client'
import { useEffect, useState } from 'react'
import { useFormFields } from '@payloadcms/ui'
import { previewInfoTarget } from './previewInfoTarget'
import type { Target } from '../../../../src/info/targets'

const fieldsToWatch = ['targetType', 'page', 'service', 'serviceCategory', 'product', 'route', 'situation', 'format', 'heading']
const unavailable = {
  page: 'Проверьте публикацию связанной страницы и доступность её адреса.',
  service: 'Проверьте публикацию услуги и связанной посадочной.',
  serviceCategory: 'Проверьте активность категории и публикацию её посадочной.',
  product: 'Для показа товара опубликуйте его и включите флажок доступности в каталоге.',
  route: 'Проверьте выбранный раздел, его публикацию и параметры.',
}
export default function InfoLinkPreview() {
  const serialized = useFormFields(([fields]) => JSON.stringify(Object.fromEntries(fieldsToWatch.map(key => [key, fields[key]?.value]))))
  const [result, setResult] = useState<{ source: string; href: string | null } | null>(null)
  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      try {
        const href = await previewInfoTarget(JSON.parse(serialized) as Target)
        if (active) setResult({ source: serialized, href })
      } catch {
        if (active) setResult({ source: serialized, href: null })
      }
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [serialized])
  const target: Target = JSON.parse(serialized)
  const type = (target.targetType || 'page') as keyof typeof unavailable
  let description = 'Проверяем итоговую ссылку…'
  if (!target[type]) description = 'Выберите назначение и запись или раздел сайта.'
  else if (result?.source === serialized) {
    if (result.href) return <div role="status"><p>Итоговая ссылка · <a href={result.href} target="_blank" rel="noreferrer">{result.href}</a></p>
      {target.heading && ['service', 'serviceCategory'].includes(type) && !result.href.includes('#')
        ? <p>Заголовок отсутствует в оглавлении или повторяется. Ссылка откроет начало страницы.</p> : null}</div>
    description = unavailable[type]
  }
  return <p role="status">{description}</p>
}
