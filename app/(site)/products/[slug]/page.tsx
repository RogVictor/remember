import { CatalogPage, catalogMetadata } from '@/products/Presentation'
type Props = {params: Promise<{slug: string}>}
export async function generateMetadata({params}: Props) {
  return catalogMetadata({productSlug: (await params).slug})
}
export default async function Page({params}: Props) {
  return CatalogPage({productSlug: (await params).slug})
}
