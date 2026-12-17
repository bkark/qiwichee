import type { ShareDeepLinkConfig } from './types'

export function buildDeepLink(
  config: ShareDeepLinkConfig,
  params?: Record<string, string>,
  hash?: string,
): string {
  const url = new URL(config.path, config.origin)
  if (params) {
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  }
  if (hash) url.hash = hash.replace(/^#/, '')
  return url.toString()
}

/** Substitution de gabarit — les libellés viennent des messages, pas du code. */
export function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? values[key] : whole,
  )
}
