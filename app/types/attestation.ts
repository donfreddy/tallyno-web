/** One cycle the member paid into, counted per meeting. */
export interface AttestationCycle {
  cycleNumber: number
  /** ISO dates. `end` is null while the cycle runs. */
  start: string
  end: string | null
  running: boolean
  due: number
  onTime: number
  late: number
  missed: number
}

/**
 * A paper attestation as tallyno-api kept it the day it was made
 * (GET /public/attestations/:code): what the paper prints, nothing live.
 */
export interface PublicAttestation {
  /** Its number, 12 characters, as printed without the dashes. */
  code: string
  groupName: string
  memberName: string
  since: string | null
  cycles: AttestationCycle[]
  /** What was owed the day it was made. */
  owed: number
  currency: string
  /** Who signs for the bureau. */
  bureau: string[]
  issuedAt: string
  validUntil: string
}
