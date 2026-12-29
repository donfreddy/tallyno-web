import { describe, expect, it } from 'vitest'
import { formatAmount, formatDate, formatDay, getInitials } from '../app/utils/format'

describe('formatDate', () => {
  it('prints the Cameroon date, not the server one', () => {
    // 23:30 UTC on the 24th is already the 25th in Douala (UTC+1).
    expect(formatDate('2026-11-24T23:30:00Z')).toBe('mercredi 25 novembre')
  })

  it('writes the day before the month in English too', () => {
    expect(formatDate('2026-11-24T23:30:00Z', 'en')).toBe('Wednesday 25 November')
  })
})

describe('formatDay', () => {
  it('writes the full Cameroon date, year included', () => {
    expect(formatDay('2026-12-28T23:30:00Z')).toBe('29 décembre 2026')
    expect(formatDay('2026-12-28T23:30:00Z', 'en')).toBe('29 December 2026')
  })

  it('writes the first of the month as the paper does', () => {
    expect(formatDay('2027-01-01T10:00:00Z')).toBe('1er janvier 2027')
    expect(formatDay('2027-01-01T10:00:00Z', 'en')).toBe('1 January 2027')
    // Only the first: the 11th and the 21st stay plain.
    expect(formatDay('2027-01-11T10:00:00Z')).toBe('11 janvier 2027')
    expect(formatDay('2027-01-21T10:00:00Z')).toBe('21 janvier 2027')
  })
})

describe('formatAmount', () => {
  it('formats FCFA without decimals', () => {
    expect(formatAmount(6400).replace(/\s/g, ' ')).toBe('6 400 FCFA')
  })

  it('groups with a comma in English, the currency still after', () => {
    expect(formatAmount(25000, 'XAF', 'en')).toBe('25,000\u00A0FCFA')
    expect(formatAmount(-1500, 'XAF', 'en')).toBe('-1,500\u00A0FCFA')
  })
})

describe('getInitials', () => {
  it('keeps two letters and ignores extra spaces', () => {
    expect(getInitials('Marie  Claire Ngo')).toBe('MC')
    expect(getInitials('Joël')).toBe('J')
  })
})
