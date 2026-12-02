import type { ReactNode } from 'react'
import { CatalogProvider } from '@/products/Selection'
import { catalogData } from '@/products/data'
import '@/products/catalog.css'
import '@/about/about.css'

export const dynamic = 'force-dynamic'
export default async function Layout({children}: {children: ReactNode}) {
  const {items} = await catalogData()
  return <CatalogProvider items={items}>{children}</CatalogProvider>
}
