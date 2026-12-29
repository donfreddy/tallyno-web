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
  /** Declared paid, still waiting for the treasurer: not counted above. */
  pending: number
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
  /**
   * Contributions owed the day it was made: past their day and not
   * confirmed paid by the treasurer.
   */
  owed: number
  /** The part of `owed` declared paid and not confirmed yet. */
  unconfirmed: number
  /** Fines not settled that day. */
  finesOwed: number
  currency: string
  /**
   * The names the paper has a line to sign for. Any member can print their
   * own attestation: these people may never have seen it.
   */
  bureau: string[]
  issuedAt: string
  validUntil: string
}
