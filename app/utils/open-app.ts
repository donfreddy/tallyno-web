/** The Android package of the Tallyno app (prod flavor). */
export const ANDROID_PACKAGE = 'com.lehmora.tallyno'

/**
 * An Android intent link that opens the Tallyno app when it is installed,
 * whatever its version, and goes to [fallbackUrl] (the download page) when
 * it is not. A plain https link to the store cannot tell the two apart.
 */
export function androidOpenAppUrl(fallbackUrl: string): string {
  return [
    'intent:#Intent',
    'action=android.intent.action.MAIN',
    'category=android.intent.category.LAUNCHER',
    `package=${ANDROID_PACKAGE}`,
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)}`,
    'end',
  ].join(';')
}

export function isAndroidUserAgent(userAgent: string | null | undefined): boolean {
  return /Android/i.test(userAgent ?? '')
}

/**
 * An Android intent link that opens [pageUrl], a recap of this site
 * (`/s/<token>`, `/g/<token>`), in the Tallyno app, on the same expense,
 * round or group. Goes to [fallbackUrl] (the download page) when the app is
 * not installed, or too old to know recap links (before 1.6). A plain link
 * to the same page would stay in the browser: App Links only open the app
 * from another site or app.
 */
export function androidOpenLinkUrl(pageUrl: string, fallbackUrl: string): string {
  const page = new URL(pageUrl)
  return [
    `intent://${page.host}${page.pathname}#Intent`,
    `scheme=${page.protocol.replace(/:$/, '')}`,
    `package=${ANDROID_PACKAGE}`,
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)}`,
    'end',
  ].join(';')
}
