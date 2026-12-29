import { describe, expect, it } from 'vitest'
import { attestationCodeOf, formatAttestationCode, toAttestation } from '../app/utils/attestation'
import type { PublicAttestation } from '../app/types/attestation'
import { formatDay } from '../app/utils/format'
import { MESSAGES } from '../app/i18n/messages'

const raw = (): PublicAttestation => ({
  code: '7KQ2M9XA4TBC',
  groupName: 'Njangi des Anciens',
  memberName: 'Awa Ngo',
  since: '2025-01-05T11:00:00.000Z',
  cycles: [
    { cycleNumber: 1, start: '2025-01-05T11:00:00.000Z', end: '2025-12-05T11:00:00.000Z', running: false, due: 11, onTime: 10, late: 1, missed: 0, pending: 0 },
    { cycleNumber: 2, start: '2026-01-05T11:00:00.000Z', end: null, running: true, due: 10, onTime: 9, late: 0, missed: 0, pending: 1 },
  ],
  owed: 10_000,
  unconfirmed: 10_000,
  finesOwed: 25_000,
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

  it('reads it as a path carries it, spaces encoded', () => {
    // What the server route receives when the number is typed with spaces.
    expect(attestationCodeOf('7KQ2%20M9XA%204TBC')).toBe('7KQ2M9XA4TBC')
    expect(attestationCodeOf('%207kq2-m9xa-4tbc%20')).toBe('7KQ2M9XA4TBC')
  })

  it('refuses an encoding that hides something else', () => {
    expect(attestationCodeOf('7KQ2M9XA4TBC%2F..')).toBeNull()
    expect(attestationCodeOf('7KQ2M9XA4TBC%3Fx%3D1')).toBeNull()
    expect(attestationCodeOf('%2E%2E%2Fgroups')).toBeNull()
    // Not a valid encoding at all.
    expect(attestationCodeOf('7KQ2M9XA4TBC%')).toBeNull()
    expect(attestationCodeOf('%E0%A4%A')).toBeNull()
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
    const out = toAttestation(more)!
    expect(Object.keys(out).sort()).toEqual(Object.keys(raw()).sort())
    expect(JSON.stringify(out)).not.toMatch(/g1|u1|u2|\+237/)
  })

  it('stays readable when a field it can do without is missing', () => {
    const out = toAttestation({
      code: '7KQ2M9XA4TBC',
      issuedAt: '2026-12-29T09:00:00.000Z',
      validUntil: '2027-12-29T09:00:00.000Z',
    } as PublicAttestation)
    expect(out).toMatchObject({ cycles: [], bureau: [], owed: 0, unconfirmed: 0, finesOwed: 0, since: null, currency: 'XAF' })
  })

  it('keeps what is owed apart: contributions, the part to confirm, fines', () => {
    const out = toAttestation(raw())!
    expect(out).toMatchObject({ owed: 10_000, unconfirmed: 10_000, finesOwed: 25_000 })
    expect(out.cycles[1]).toMatchObject({ onTime: 9, pending: 1 })
  })

  it('reads a cycle kept without its "to confirm" count as none waiting', () => {
    const a = raw() as unknown as { cycles: Record<string, unknown>[] }
    delete a.cycles[0]!.pending
    expect(toAttestation(a as unknown as PublicAttestation)!.cycles[0]!.pending).toBe(0)
  })

  it('gives nothing when a date the page prints is missing or unreadable', () => {
    const without = (change: (a: Record<string, unknown>) => void) => {
      const a = raw() as unknown as Record<string, unknown>
      change(a)
      return toAttestation(a as unknown as PublicAttestation)
    }
    expect(without((a) => { delete a.issuedAt })).toBeNull()
    expect(without((a) => { a.validUntil = 'soon' })).toBeNull()
    expect(without((a) => { a.code = '' })).toBeNull()
    expect(without((a) => { (a.cycles as { start: unknown }[])[1]!.start = null })).toBeNull()
    expect(toAttestation(null as unknown as PublicAttestation)).toBeNull()
  })

  it('gives dates the page can always print', () => {
    const out = toAttestation(raw())!
    for (const iso of [out.issuedAt, out.validUntil, ...out.cycles.map(c => c.start)]) {
      expect(() => formatDay(iso)).not.toThrow()
    }
  })
})

describe('the words of the page', () => {
  // Any member prints their own attestation: the page states what Tallyno
  // recorded, and never speaks in the name of the bureau.
  it.each(['fr', 'en'] as const)('never say the bureau attests, nor that the paper is genuine (%s)', (lang) => {
    const t = MESSAGES[lang].attestation
    const said = [
      t.seoTitle, t.verified, t.verifiedText, t.bureau, t.signedNote,
      t.intro('G', 'M', 'D'), t.introNoDate('G', 'M'),
    ].join(' ')
    expect(said).not.toMatch(/atteste|authentique|certifie|certifies|genuine|attests/i)
    expect(said).toMatch(/signature/i)
  })
})
