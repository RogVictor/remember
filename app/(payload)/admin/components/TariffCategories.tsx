import Link from 'next/link'
import type { Payload } from 'payload'
import type { Service, ServiceCategory } from '../../../../payload-types'

export default async function TariffCategories({ payload }: { payload: Payload }) {
  const [{ docs }, services] = await Promise.all([
    payload.find({
      collection: 'service-categories',
      overrideAccess: false,
      pagination: false,
      depth: 0,
      sort: 'title',
      select: { title: true },
    }),
    payload.find({
      collection: 'services',
      depth: 0,
      pagination: false,
      overrideAccess: false,
      select: { serviceCategory: true },
    }),
  ])
  const categoryLink = (id: number) => {
    const query = new URLSearchParams()
    const members = (services.docs as Pick<Service, 'id' | 'serviceCategory'>[]).filter(
      (s) => s.serviceCategory === id,
    )
    if (!members.length) return null
    members.forEach((s, i) => query.set('where[or][0][and][0][service][in][' + i + ']', String(s.id)))
    return '/admin/collections/price-items?' + query
  }
  return (
    <nav
      aria-label="Фильтр прайса по категории"
      style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}
    >
      <Link href="/admin/collections/price-items">Все категории</Link>
      {(docs as Pick<ServiceCategory, 'id' | 'title'>[]).map((c) => {
        const href = categoryLink(c.id)
        return (
          href && (
            <Link key={c.id} prefetch={false} href={href}>
              {c.title}
            </Link>
          )
        )
      })}
    </nav>
  )
}
