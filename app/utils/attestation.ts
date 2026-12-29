import type { AttestationCycle, PublicAttestation } from '../types/attestation'

/**
 * The number of an attestation: 12 characters of an alphabet without 0, O,
 * 1 or I, so it is read off a paper and typed without a doubt. The same
 * rule as tallyno-api (attestation-code.ts).
 */
const CODE = /^[2-9A-HJ-NP-Z]{12}$/

/**
 * The number behind what was scanned or typed: lower case, dashes and
 * spaces are forgiven. Null when it cannot be a number, so nothing else
 * is ever sent to the API.
 */
export function attestationCodeOf(typed: string | undefined): string | null {
  if (typeof typed !== 'string' || typed.length > 40) return null
  const code = typed.replace(/[\s-]/g, '').toUpperCase()
  return CODE.test(code) ? code : null
}

/** The number as the paper prints it: "7KQ2-M9XA-4TBC". */
export function formatAttestationCode(code: string): string {
  return code.match(/.{1,4}/g)?.join('-') ?? code
}

const text = (v: unknown) => (typeof v === 'string' ? v : '')
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)
const date = (v: unknown) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null)

/**
 * Keeps of an API answer only what the paper prints. tallyno-api sends
 * nothing more; this second pass keeps the page safe if a build ever does.
 */
export function toAttestation(raw: PublicAttestation): PublicAttestation {
  const cycles: AttestationCycle[] = (Array.isArray(raw.cycles) ? raw.cycles : []).map(c => ({
    cycleNumber: count(c.cycleNumber),
    start: date(c.start) ?? '',
    end: date(c.end),
    running: c.running === true,
    due: count(c.due),
    onTime: count(c.onTime),
    late: count(c.late),
    missed: count(c.missed),
  }))
  return {
    code: text(raw.code),
    groupName: text(raw.groupName),
    memberName: text(raw.memberName),
    since: date(raw.since),
    cycles,
    owed: count(raw.owed),
    currency: text(raw.currency) || 'XAF',
    bureau: (Array.isArray(raw.bureau) ? raw.bureau : []).filter((n): n is string => typeof n === 'string'),
    issuedAt: date(raw.issuedAt) ?? '',
    validUntil: date(raw.validUntil) ?? '',
  }
}
