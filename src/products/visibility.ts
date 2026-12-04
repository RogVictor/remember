import type { Where } from 'payload'

export const publicProductWhere: Where = {
  and: [
    { _status: { equals: 'published' } },
    {
      or: [
        { isAvailable: { equals: true } },
        { and: [{ isAvailable: { exists: false } }, { available: { not_equals: false } }] },
      ],
    },
  ],
}
