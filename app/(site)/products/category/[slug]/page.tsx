import { CatalogPage, catalogMetadata } from '@/products/Presentation'
type Props = {params: Promise<{slug: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}
export async function generateMetadata({params, searchParams}: Props) {
  return catalogMetadata({categorySlug: (await params).slug, query: await searchParams})
}
export default async function Page({params, searchParams}: Props) {
  return CatalogPage({categorySlug: (await params).slug, query: await searchParams})
}
