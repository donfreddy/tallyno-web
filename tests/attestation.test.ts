import { describe, expect, it } from 'vitest'
import { attestationCodeOf, formatAttestationCode, toAttestation } from '../app/utils/attestation'
import type { PublicAttestation } from '../app/types/attestation'

const raw = (): PublicAttestation => ({
  code: '7KQ2M9XA4TBC',
  groupName: 'Njangi des Anciens',
  memberName: 'Awa Ngo',
  since: '2025-01-05T11:00:00.000Z',
  cycles: [
    { cycleNumber: 1, start: '2025-01-05T11:00:00.000Z', end: '2025-12-05T11:00:00.000Z', running: false, due: 11, onTime: 10, late: 1, missed: 0 },
    { cycleNumber: 2, start: '2026-01-05T11:00:00.000Z', end: null, running: true, due: 10, onTime: 10, late: 0, missed: 0 },
  ],
  owed: 0,
  currency: 'XAF',
  bureau: ['Paul Essomba', 'Rose Mballa'],
  issuedAt: '2026-12-29T09:00:00.000Z',
  validUntil: '2027-12-29T09:00:00.000Z',
})

describe('attestationCodeOf', () => {
  it('reads the number as scanned, as printed or as typed', () => {
    expect(attestationCodeOf('7KQ2M9XA4TBC')).toBe('7KQ2M9XA4TBC')
    expect(attestationCodeOf('7KQ2-M9XA-4TBC')).toBe('7KQ2M9XA4TBC')
    expect(attestationCodeOf(' 7kq2 m9xa 4tbc ')).toBe('7KQ2M9XA4TBC')
  })

  it('refuses what cannot be a number, so it never reaches the API', () => {
    expect(attestationCodeOf(undefined)).toBeNull()
    expect(attestationCodeOf('')).toBeNull()
    expect(attestationCodeOf('7KQ2M9XA4TB')).toBeNull()
    expect(attestationCodeOf('7KQ2M9XA4TBCD')).toBeNull()
    // 0, O, 1 and I are never drawn.
    expect(attestationCodeOf('0KQ2M9XA4TBC')).toBeNull()
    expect(attestationCodeOf('IKQ2M9XA4TBC')).toBeNull()
    expect(attestationCodeOf('../groups/abc')).toBeNull()
    expect(attestationCodeOf('7KQ2M9XA4TBC?x=1')).toBeNull()
    expect(attestationCodeOf(`7KQ2M9XA4TBC${' '.repeat(100)}`)).toBeNull()
  })
})

describe('formatAttestationCode', () => {
  it('groups by four, like the paper', () => {
    expect(formatAttestationCode('7KQ2M9XA4TBC')).toBe('7KQ2-M9XA-4TBC')
  })
})

describe('toAttestation', () => {
  it('passes what the paper prints', () => {
    expect(toAttestation(raw())).toEqual(raw())
  })

  it('drops anything the API would add', () => {
    const more = { ...raw(), groupId: 'g1', memberId: 'u1', issuedBy: 'u2', phone: '+237677000000' } as PublicAttestation
    const out = toAttestation(more)
    expect(Object.keys(out).sort()).toEqual(Object.keys(raw()).sort())
    expect(JSON.stringify(out)).not.toMatch(/g1|u1|u2|\+237/)
  })

  it('stays readable when a field is missing', () => {
    const out = toAttestation({ code: '7KQ2M9XA4TBC' } as PublicAttestation)
    expect(out).toMatchObject({ cycles: [], bureau: [], owed: 0, since: null, currency: 'XAF' })
  })
})
