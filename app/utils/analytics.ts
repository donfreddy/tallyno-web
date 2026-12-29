/**
 * Pure pieces of the page analytics (plugins/analytics.client.ts): what a
 * page may send to PostHog. No cookie, no storage, and never a token nor
 * the number of an attestation.
 */

/**
 * The page as sent: /s/<token>/me becomes /s/me, /g/<token> becomes /g and
 * /a/<number> becomes /a. The key of a page is the first segment after its
 * letter, whatever it looks like.
 */
export function trackedPath(pathname: string): string {
  return pathname.replace(/^\/([sga])\/[^/]+/, '/$1').replace(/\/+$/, '') || '/'
}

/** Where a link written by the app came from: ?via=<code>, else utm_source. */
export function provenance(search: string): string {
  const query = new URLSearchParams(search)
  return (query.get('via') ?? query.get('utm_source') ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 24)
}

/**
 * The site the visitor came from, as a host name only. `$direct` without a
 * referrer, nothing for a page of this same site.
 */
export function referringDomain(referrer: string, host: string): string {
  if (!referrer) return '$direct'
  try {
    const from = new URL(referrer).hostname
    return from === host ? '' : from
  }
  catch {
    return '$direct'
  }
}

/** The link level as sent: one of the three API levels, lower case, else nothing. */
export function trackedLevel(level: unknown): string | null {
  return level === 'SOCIAL' || level === 'DETAILED' || level === 'PRIVATE' ? level.toLowerCase() : null
}

/** One PostHog capture request body. Empty properties are left out. */
export function captureBody(
  key: string,
  event: string,
  id: string,
  properties: Record<string, string | boolean | null | undefined>,
  now: Date = new Date(),
): string {
  const kept: Record<string, string | boolean> = {}
  for (const [name, value] of Object.entries(properties)) {
    if (value !== '' && value !== null && value !== undefined) kept[name] = value
  }
  return JSON.stringify({ api_key: key, event, distinct_id: id, properties: kept, timestamp: now.toISOString() })
}

/**
 * A link to the marketing site that says it comes from a recap page: the
 * pages send no Referer (Referrer-Policy: no-referrer), so the site could
 * not tell otherwise.
 */
export function withProvenance(href: string, via: string): string {
  const url = new URL(href)
  url.searchParams.set('via', via)
  return url.href
}

/**
 * Why a build must stop, or null. A production deploy without the PostHog
 * key would count nothing, silently. Preview and local builds go on.
 */
export function missingAnalyticsKey(env: { key?: string, vercelEnv?: string }): string | null {
  if (env.vercelEnv !== 'production') return null
  if ((env.key ?? '').trim() !== '') return null
  return 'NUXT_PUBLIC_POSTHOG_KEY is empty: set it in Vercel (Production) before deploying, or no recap page is counted.'
}
