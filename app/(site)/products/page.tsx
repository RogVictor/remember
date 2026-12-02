import { CatalogPage, catalogMetadata } from '@/products/Presentation'

export const generateMetadata = () => catalogMetadata({})

export const dynamic = 'force-dynamic'

export default async function Page() {
  return CatalogPage({})
}
