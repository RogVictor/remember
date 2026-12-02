'use client'

import { useRowLabel } from '@payloadcms/ui'
import { headings, type Section } from '@/home/defaults'

export default function HomeSectionLabel() {
  const { data } = useRowLabel<{ kind?: Section; heading?: string; visible?: boolean }>()
  const label = data.heading?.trim() || (data.kind && headings[data.kind]) || 'Секция'
  return <span>{label}{data.visible === false && ' · скрыта'}</span>
}
