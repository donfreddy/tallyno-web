import type { PublicExpenseSummary } from '../../../app/types/summary'
import {
  UPSTREAM_TIMEOUT_MS,
  describeUpstreamFailure,
  isPlausibleToken,
  publicApiUrl,
  toExpenseRecap,
  upstreamError,
  upstreamStatus,
} from '../../utils/recap'

export default defineEventHandler(async (event) => {
  const { apiBase } = useRuntimeConfig()
  const token = getRouterParam(event, 'token')
  if (!isPlausibleToken(token)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

  const query = getQuery(event)
  const viewerName = typeof query.viewerName === 'string' && query.viewerName ? query.viewerName.slice(0, 80) : null
  const url = publicApiUrl(apiBase, `summary/${encodeURIComponent(token)}`)
  const fail = (e: unknown) => {
    const status = upstreamStatus(e)
    // 404 and 410 are the link's own answer; anything else is ours to fix.
    if (status !== 404 && status !== 410) console.error(describeUpstreamFailure(e, apiBase))
    return createError(upstreamError(e))
  }

  try {
    const raw = await $fetch<PublicExpenseSummary>(url, { query: viewerName ? { viewerName } : undefined, timeout: UPSTREAM_TIMEOUT_MS })
    return toExpenseRecap(raw)
  }
  catch (e) {
    // Unknown name on a PRIVATE link: hand back the list so the page can ask again.
    if (viewerName && upstreamStatus(e) === 400) {
      try {
        return toExpenseRecap(await $fetch<PublicExpenseSummary>(url, { timeout: UPSTREAM_TIMEOUT_MS }), true)
      }
      catch (retry) {
        throw fail(retry)
      }
    }
    throw fail(e)
  }
})
