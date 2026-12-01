import 'server-only'
import path from 'node:path'
import { access } from 'node:fs/promises'
import type { SiteSeo } from '../../payload-types'
import { mediaURL } from '../lib/media-url'
import { getTariffs } from './data'

export async function publicDocuments(settings: SiteSeo | null) {
  const pdf = settings?.pricePdf
  if (!settings?.pricesInitialized || !pdf?.enabled) return []
  const docs = await Promise.all(
    (pdf.documents || [])
      .filter((d) => d.visible)
      .map(async (doc) => {
        let href = '/api/prices/pdf'
        if (doc.source === 'auto' && !(await getTariffs()).length) return null
        if (doc.source === 'upload') {
          const file = doc.file
          if (
            !file ||
            typeof file === 'number' ||
            file.mimeType !== 'application/pdf' ||
            !file.url ||
            !file.filename ||
            path.basename(file.filename) !== file.filename
          )
            return null
          if (
            !(await access(
              path.join(/* turbopackIgnore: true */ process.env.PAYLOAD_MEDIA_DIR || 'media', file.filename),
            ).then(
              () => true,
              () => false,
            ))
          )
            return null
          href = mediaURL(file.url, file.updatedAt)
        }
        return {
          id: doc.id,
          title: doc.title,
          description: doc.description,
          button: doc.button,
          primary: doc.primary,
          href,
          date: doc.date,
        }
      }),
  )
  return docs.filter((d) => d !== null)
}
