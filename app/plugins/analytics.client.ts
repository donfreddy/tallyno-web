import { captureBody, provenance, referringDomain, trackedLevel, trackedPath } from '~/utils/analytics'

/**
 * Visits and button taps, counted in PostHog without a cookie and without
 * storing anything on the phone: a random id lives as long as the tab, so a
 * visitor counts once per link opened. Off without NUXT_PUBLIC_POSTHOG_KEY,
 * or when the browser asks not to be tracked (Global Privacy Control, Do
 * Not Track). Recap tokens and attestation numbers never leave the page
 * (trackedPath).
 *
 * A tap counts when the element (or a parent) has data-track="<event>",
 * with data-pos and data-target. The marketing site uses the same events.
 * Every event carries the level of the link on screen (useLinkLevel).
 */
export default defineNuxtPlugin((nuxtApp) => {
  const { public: { posthogKey, posthogHost } } = useRuntimeConfig()
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (!posthogKey || nav.globalPrivacyControl || nav.doNotTrack === '1') return

  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  const via = provenance(location.search)
  const referrer = referringDomain(document.referrer, location.hostname)
  const url = `${String(posthogHost).replace(/\/+$/, '')}/i/v0/e/`
  const level = useLinkLevel()

  function send(event: string, extra: Record<string, string | null> = {}) {
    const path = trackedPath(location.pathname)
    const body = captureBody(String(posthogKey), event, id, {
      $current_url: location.origin + path,
      $pathname: path,
      $host: location.hostname,
      $referring_domain: referrer,
      $session_id: id,
      $process_person_profile: false,
      $lib: 'tallyno-recap',
      lang: document.documentElement.lang,
      utm_source: via,
      link_level: trackedLevel(level.value),
      ...extra,
    })
    try {
      if (navigator.sendBeacon?.(url, new Blob([body], { type: 'text/plain' }))) return
    }
    catch {
      // Falls back to fetch below.
    }
    fetch(url, { method: 'POST', body, keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' } })
      .catch(() => {})
  }

  let mounted = false
  nuxtApp.hook('app:mounted', () => {
    mounted = true
    send('$pageview')
  })
  // A recap and "my share" are two pages of the same app: count each.
  useRouter().afterEach((to, from) => {
    if (mounted && to.path !== from.path) send('$pageview')
  })

  document.addEventListener('click', (event) => {
    const el = (event.target as Element | null)?.closest?.('[data-track]')
    if (el) send(el.getAttribute('data-track')!, { position: el.getAttribute('data-pos'), target: el.getAttribute('data-target') })
  }, true)
})
