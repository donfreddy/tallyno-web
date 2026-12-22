/**
 * Whether the page is read on Android, decided once on the server from the
 * User-Agent so the first HTML already carries the right link.
 */
export function useIsAndroid() {
  return useState<boolean>('is-android', () =>
    isAndroidUserAgent(
      import.meta.server ? useRequestHeaders(['user-agent'])['user-agent'] : navigator.userAgent,
    ),
  )
}
