'use server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { targetIndex } from '../../../../src/info/data'
import { resolveTarget, targetLabels, type Target } from '../../../../src/info/targets'
import { guidePath } from '../../../../src/guide/data'

export async function previewInfoTarget(input: Target) {
  const payload = await getPayload({ config })
  if (!(await payload.auth({ headers: await headers() })).user) return null
  const type = input?.targetType ?? 'page'
  if (typeof type !== 'string' || !Object.hasOwn(targetLabels, type)) return null
  const target: Target = { targetType: type, [type]: input[type as keyof Target], heading: input.heading }
  if (type === 'route' && input.route === guidePath) target.situation = input.situation
  if (type === 'route' && input.route === '/funeral') target.format = input.format
  return resolveTarget(target, await targetIndex([target]))
}
