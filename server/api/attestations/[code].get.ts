import type { PublicAttestation } from '../../../app/types/attestation'
import { attestationCodeOf, toAttestation } from '../../../app/utils/attestation'
import { UPSTREAM_TIMEOUT_MS, describeUpstreamFailure, publicApiUrl, upstreamError, upstreamStatus } from '../../utils/recap'

/**
 * The attestation behind a number read on a paper. The number is the key:
 * what cannot be one is a 404 here, without a call to the API.
 */
export default defineEventHandler(async (event) => {
  const { apiBase } = useRuntimeConfig()
  const code = attestationCodeOf(getRouterParam(event, 'code'))
  if (!code) throw createError({ statusCode: 404, statusMessage: 'Not Found' })

  let attestation: PublicAttestation | null
  try {
    const raw = await $fetch<PublicAttestation>(publicApiUrl(apiBase, `attestations/${code}`), { timeout: UPSTREAM_TIMEOUT_MS })
    attestation = toAttestation(raw)
  }
  catch (e) {
    const status = upstreamStatus(e)
    if (status !== 404 && status !== 410) console.error(describeUpstreamFailure(e, apiBase))
    throw createError(upstreamError(e))
  }
  if (!attestation) {
    console.error('tallyno-api sent an attestation without its number or its dates')
    throw createError({ statusCode: 502, statusMessage: 'Bad Gateway' })
  }
  return attestation
})
