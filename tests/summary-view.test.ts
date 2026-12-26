import { describe, expect, it } from 'vitest'
import {
  dialablePhone,
  findMe,
  firstName,
  formatPhone,
  isRound,
  listsPaymentStatusByName,
  myPartState,
  whatsappMessageUrl,
  whatsappNumber,
} from '../app/utils/summary-view'
import type { RecapParticipant } from '../app/types/summary'

const me = (name: string, settled: boolean, amount?: number): RecapParticipant => ({
  id: name,
  name,
  settled,
  isMe: true,
  ...(amount === undefined ? {} : { amount }),
})

describe('listsPaymentStatusByName', () => {
  it('only names payers on DETAILED links', () => {
    expect(listsPaymentStatusByName('DETAILED')).toBe(true)
    expect(listsPaymentStatusByName('SOCIAL')).toBe(false)
    expect(listsPaymentStatusByName('PRIVATE')).toBe(false)
  })
})

describe('isRound', () => {
  it('tells a tontine round from an expense', () => {
    expect(isRound({ round: { roundNumber: 5, paymentPhone: null, dueDate: '2026-11-25' } })).toBe(true)
    expect(isRound({ round: null })).toBe(false)
  })
})

describe('findMe', () => {
  it('uses myPart on PRIVATE links', () => {
    const part = me('Joël', false, 6400)
    expect(findMe({ myPart: part, participants: [{ id: 'Joël', name: 'Joël' }] })).toBe(part)
  })

  it('uses the isMe row on DETAILED links', () => {
    const row = me('Joël', false, 6400)
    expect(findMe({ myPart: null, participants: [{ id: 'A', name: 'A', settled: true, amount: 1 }, row] })).toBe(row)
  })

  it('returns null when nobody matches', () => {
    expect(findMe({ myPart: null, participants: [{ id: 'A', name: 'A' }] })).toBeNull()
  })
})

describe('myPartState', () => {
  const base = { level: 'PRIVATE' as const, viewerName: 'Joël', viewerNotFound: false, me: null, payerName: 'Freddy' }

  it('never shows an amount on SOCIAL links, even with a name', () => {
    expect(myPartState({ ...base, level: 'SOCIAL', me: me('Joël', false, 6400) })).toBe('no-amounts')
  })

  it('asks for a name when none is given, on PRIVATE and DETAILED links', () => {
    expect(myPartState({ ...base, viewerName: null })).toBe('pick-name')
    expect(myPartState({ ...base, level: 'DETAILED', viewerName: null })).toBe('pick-name')
  })

  it('reports an unknown name from the server, or a name with no row', () => {
    expect(myPartState({ ...base, viewerNotFound: true })).toBe('unknown-name')
    expect(myPartState({ ...base, level: 'DETAILED', viewerName: 'Zed' })).toBe('unknown-name')
  })

  it('shows what is owed, or that it is settled', () => {
    expect(myPartState({ ...base, me: me('Joël', false, 6400) })).toBe('owes')
    expect(myPartState({ ...base, level: 'DETAILED', me: me('Joël', true, 6400) })).toBe('settled')
  })

  it('recognises the person who advanced the money', () => {
    expect(myPartState({ ...base, viewerName: 'Freddy', me: me('Freddy', true, 6400) })).toBe('is-payer')
  })
  it('a personal link shows its person without asking a name', () => {
    const personal = { ...base, personal: true, viewerName: null }
    expect(myPartState({ ...personal, me: me('Joël', false, 6400) })).toBe('owes')
    expect(myPartState({ ...personal, me: me('Joël', true, 6400) })).toBe('settled')
    // Its participant is gone: no picker to fall back on.
    expect(myPartState(personal)).toBe('no-amounts')
  })
})

describe('formatPhone', () => {
  it('groups Cameroon numbers whatever the prefix', () => {
    expect(formatPhone('+237677123456')).toBe('+237 677 12 34 56')
    expect(formatPhone('00237 677 12 34 56')).toBe('+237 677 12 34 56')
    expect(formatPhone('237677123456')).toBe('+237 677 12 34 56')
    expect(formatPhone('677 12 34 56')).toBe('+237 677 12 34 56')
  })

  it('leaves other numbers untouched', () => {
    expect(formatPhone(' +2250701020304 ')).toBe('+2250701020304')
    expect(formatPhone('+237 2 33 42 00 00')).toBe('+237 2 33 42 00 00')
  })
})

describe('dialablePhone', () => {
  it('keeps the 9 local digits for Cameroon numbers', () => {
    expect(dialablePhone('+237 677 12 34 56')).toBe('677123456')
    expect(dialablePhone('00237677123456')).toBe('677123456')
  })

  it('only strips separators otherwise', () => {
    expect(dialablePhone('+225 07-01-02-03-04')).toBe('+2250701020304')
  })
})

describe('whatsappNumber', () => {
  it('gives Cameroon numbers their country code, without the plus', () => {
    expect(whatsappNumber('677 12 34 56')).toBe('237677123456')
    expect(whatsappNumber('+237 677-12-34-56')).toBe('237677123456')
    expect(whatsappNumber('00237677123456')).toBe('237677123456')
  })

  it('keeps any other number that carries its country code', () => {
    expect(whatsappNumber('+225 07 01 02 03 04')).toBe('2250701020304')
    expect(whatsappNumber('0033 6 12 34 56 78')).toBe('33612345678')
  })

  it('refuses what cannot be dialled from abroad', () => {
    expect(whatsappNumber(null)).toBeNull()
    expect(whatsappNumber('')).toBeNull()
    expect(whatsappNumber('07 01 02 03 04')).toBeNull()
    expect(whatsappNumber('+12 34')).toBeNull()
    expect(whatsappNumber('call me')).toBeNull()
  })
})

describe('whatsappMessageUrl', () => {
  it('sends the encoded message to the number', () => {
    const url = whatsappMessageUrl('+237 677 12 34 56', 'J\'ai payé ma part de 6 000 FCFA pour « Resto & co ».')
    expect(url.startsWith('https://wa.me/237677123456?text=')).toBe(true)
    const text = new URL(url).searchParams.get('text')
    expect(text).toBe('J\'ai payé ma part de 6 000 FCFA pour « Resto & co ».')
    expect(url.split('?text=')[1]).not.toMatch(/[ &«]/)
  })

  it('leaves the chat to the person when there is no usable number', () => {
    expect(whatsappMessageUrl(null, 'Bonjour')).toBe('https://wa.me/?text=Bonjour')
    expect(whatsappMessageUrl('12', 'Bonjour')).toBe('https://wa.me/?text=Bonjour')
  })

  it('turns line breaks and runs of spaces into one space', () => {
    const url = whatsappMessageUrl(null, '  pour « Courses\n\nmarché »  ')
    expect(new URL(url).searchParams.get('text')).toBe('pour « Courses marché »')
  })

  it('keeps quotes and apostrophes in the text', () => {
    const url = whatsappMessageUrl(null, 'Hi N\'Dri, for "Lunch"')
    expect(new URL(url).searchParams.get('text')).toBe('Hi N\'Dri, for "Lunch"')
  })
})

describe('firstName', () => {
  it('keeps the first word of a name', () => {
    expect(firstName('Paul Essomba')).toBe('Paul')
    expect(firstName('  Awa  ')).toBe('Awa')
    expect(firstName('N\'Dri Kouamé')).toBe('N\'Dri')
    expect(firstName('Jean-Pierre Mbarga')).toBe('Jean-Pierre')
  })
})
