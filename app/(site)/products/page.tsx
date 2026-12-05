import { CatalogPage, catalogMetadata } from '@/products/Presentation'

type Props = {searchParams: Promise<Record<string, string | string[] | undefined>>}
export const generateMetadata = async ({searchParams}: Props) => catalogMetadata({query: await searchParams})

export const dynamic = 'force-dynamic'

export default async function Page({searchParams}: Props) {
  return CatalogPage({query: await searchParams})
}
