/**
 * The languages of the recap pages, and how the page picks one. Pure: no
 * Vue, no Nuxt, so it is unit tested (tests/lang.test.ts).
 *
 * The page speaks the reader's language. The text to share again comes from
 * the API, in the language the link was sent in: the group's, which can
 * differ from the reader's.
 */
export const LANGS = ['fr', 'en'] as const
export type Lang = (typeof LANGS)[number]

/** Tallyno's market is Francophone Africa: French when nothing says otherwise. */
export const FALLBACK_LANG: Lang = 'fr'

const asLang = (value: unknown): Lang | null => {
  if (typeof value !== 'string') return null
  const base = value.trim().toLowerCase().split(/[-_]/)[0]
  return (LANGS as readonly string[]).includes(base ?? '') ? (base as Lang) : null
}

/**
 * The language to show, in this order: `?lang=` (a link that says it), the
 * `lang` cookie (the choice made on the marketing site), the browser's
 * languages in their order of preference, then French.
 */
export function pickLang(input: {
  query?: unknown
  cookie?: unknown
  acceptLanguage?: string | null
}): Lang {
  const fromQuery = asLang(Array.isArray(input.query) ? input.query[0] : input.query)
  if (fromQuery) return fromQuery
  const fromCookie = asLang(input.cookie)
  if (fromCookie) return fromCookie
  for (const part of (input.acceptLanguage ?? '').split(',')) {
    const lang = asLang(part.split(';')[0])
    if (lang) return lang
  }
  return FALLBACK_LANG
}

/** Pages of the marketing site, which has its English pages under /en/. */
export const MARKETING_PATHS: Record<Lang, { home: string, download: string, terms: string, privacy: string }> = {
  fr: { home: '/', download: '/telecharger/', terms: '/conditions/', privacy: '/confidentialite/' },
  en: { home: '/en/', download: '/en/download/', terms: '/en/terms/', privacy: '/en/privacy/' },
}

/** Intl locales: day before month in both, as the app writes dates. */
export const INTL_LOCALE: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB' }

/** The language a page switches to: the one it is not in. */
export const otherLang = (lang: Lang): Lang => (lang === 'fr' ? 'en' : 'fr')

/**
 * The same page in [lang]: its path and query, with `?lang=` set. The name
 * picked on "my share" (`viewerName`) stays, so the answer does not turn
 * back into the name list. `via` goes: it told where the first visit came
 * from, and a reload would count that arrival twice.
 */
export function langSwitchHref(path: string, query: Record<string, unknown>, lang: Lang): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (key === 'lang' || key === 'via') continue
    for (const item of [value].flat()) {
      if (typeof item === 'string') params.append(key, item)
    }
  }
  params.set('lang', lang)
  return `${path}?${params}`
}
