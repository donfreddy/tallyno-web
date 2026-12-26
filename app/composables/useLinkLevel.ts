import type { SummaryLevel } from '~/types/summary'

/**
 * The level of the recap link on screen, set by its page and sent with
 * every analytics event (plugins/analytics.client.ts). Null on an error
 * page or before the summary is read.
 */
export function useLinkLevel() {
  return useState<SummaryLevel | null>('link-level', () => null)
}
