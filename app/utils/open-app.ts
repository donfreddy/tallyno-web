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
