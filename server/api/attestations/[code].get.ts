import type { PublicAttestation } from '../../../app/types/attestation'
import { attestationCodeOf, toAttestation } from '../../../app/utils/attestation'
import { describeUpstreamFailure, publicApiUrl, upstreamError, upstreamStatus } from '../../utils/recap'

/**
 * The attestation behind a number read on a paper. The number is the key:
 * what cannot be one is a 404 here, without a call to the API.
 */
export default defineEventHandler(async (event) => {
  const { apiBase } = useRuntimeConfig()
  const code = attestationCodeOf(getRouterParam(event, 'code'))
  if (!code) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

  try {
    const raw = await $fetch<PublicAttestation>(publicApiUrl(apiBase, `attestations/${code}`))
    return toAttestation(raw)
  }
  catch (e) {
    const status = upstreamStatus(e)
    if (status !== 404 && status !== 410) console.error(describeUpstreamFailure(e, apiBase))
    throw createError(upstreamError(e))
  }
})
