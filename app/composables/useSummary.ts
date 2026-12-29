import type { ExpenseRecap, GroupRecap } from '~/types/summary'

/**
 * Fetches recaps through this app's server (server/api), which filters them
 * by token level. Error statuses: 410 expired, 404 unknown, 502 API down.
 */
export function useSummary() {
  /** The viewer is the row picked ([viewerId]), or a name from an older link. */
  const getExpenseSummary = (token: string, viewer: { id?: string | null, name?: string | null } = {}) => {
    const query = viewer.id ? { viewerId: viewer.id } : viewer.name ? { viewerName: viewer.name } : undefined
    return $fetch<ExpenseRecap>(`/api/summary/${token}`, { query })
  }

  const getGroupSummary = (token: string) => $fetch<GroupRecap>(`/api/groups/${token}`)

  return { getExpenseSummary, getGroupSummary }
}
