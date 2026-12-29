import type { PublicGroupSummary } from '../../../app/types/summary'
import { UPSTREAM_TIMEOUT_MS, describeUpstreamFailure, isPlausibleToken, publicApiUrl, toGroupRecap, upstreamError, upstreamStatus } from '../../utils/recap'

export default defineEventHandler(async (event) => {
  const { apiBase } = useRuntimeConfig()
  const token = getRouterParam(event, 'token')
  if (!isPlausibleToken(token)) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

  try {
    const raw = await $fetch<PublicGroupSummary>(publicApiUrl(apiBase, `groups/${encodeURIComponent(token)}`), { timeout: UPSTREAM_TIMEOUT_MS })
    return toGroupRecap(raw)
  }
  catch (e) {
    const status = upstreamStatus(e)
    if (status !== 404 && status !== 410) console.error(describeUpstreamFailure(e, apiBase))
    throw createError(upstreamError(e))
  }
})
