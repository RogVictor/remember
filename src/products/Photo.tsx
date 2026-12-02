import type { CatalogItem } from './model'

export function Photo({item, index = 0, priority = false}: {item: CatalogItem; index?: number; priority?: boolean}) {
  const photo = item.images[index] ?? item.cover
  return <figure className="pc-photo"><img src={photo.src ?? photo.url} srcSet={photo.srcSet}
    sizes="(max-width:600px) 94vw, (max-width:1000px) 46vw, 32vw" loading={priority ? 'eager' : 'lazy'} alt={photo.alt || (item.images.length ? item.title : '')}/>
    {photo.illustrative && <figcaption className="pc-illustration">Изображение носит иллюстративный характер. Внешний вид товара может отличаться</figcaption>}
    {!item.images.length && <figcaption>{item.categoryId ? 'Обложка категории' : 'Обложка каталога'}</figcaption>}</figure>
}
