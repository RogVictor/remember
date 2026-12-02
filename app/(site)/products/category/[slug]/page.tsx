import { CatalogPage, catalogMetadata } from '@/products/Presentation'
type Props = {params: Promise<{slug: string}>}
export async function generateMetadata({params}: Props) {
  return catalogMetadata({categorySlug: (await params).slug})
}
export default async function Page({params}: Props) {
  return CatalogPage({categorySlug: (await params).slug})
}
