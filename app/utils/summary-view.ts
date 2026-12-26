import type { ExpenseRecap, RecapParticipant, SummaryLevel } from '../types/summary'

/**
 * Pure view rules for the recap pages, kept free of Vue and Nuxt so they can
 * be unit tested. What data reaches the page at all is decided server side
 * (server/utils/recap.ts); these rules decide how the page reads it.
 */

/** Names with their payment status are only listed on DETAILED links. */
export function listsPaymentStatusByName(level: SummaryLevel): boolean {
  return level === 'DETAILED'
}

export function isRound(expense: Pick<ExpenseRecap, 'round'>): boolean {
  return expense.round !== null
}

/** The viewer's line: myPart on PRIVATE links, the isMe row on DETAILED ones. */
export function findMe(recap: Pick<ExpenseRecap, 'myPart' | 'participants'>): RecapParticipant | null {
  return recap.myPart ?? recap.participants.find(p => p.isMe) ?? null
}

export type MyPartState = 'no-amounts' | 'unknown-name' | 'pick-name' | 'is-payer' | 'owes' | 'settled'

/** What the personal page (/s/:token/me) should show. */
export function myPartState(input: {
  level: SummaryLevel
  viewerName: string | null
  viewerNotFound: boolean
  me: RecapParticipant | null
  payerName: string
  /** A personal link: its person is known, no name to pick. */
  personal?: boolean
}): MyPartState {
  // SOCIAL links carry no individual amount, whatever name is asked.
  if (input.level === 'SOCIAL') return 'no-amounts'
  if (input.personal) {
    if (!input.me || typeof input.me.amount !== 'number') return 'no-amounts'
  }
  else {
    if (input.viewerNotFound) return 'unknown-name'
    if (!input.viewerName) return 'pick-name'
    if (!input.me || typeof input.me.amount !== 'number') return 'unknown-name'
  }
  if (input.me.name === input.payerName) return 'is-payer'
  return input.me.settled ? 'settled' : 'owes'
}

const CAMEROON = /^(?:\+237|00237|237)?(6\d{8})$/

/**
 * Display form of a Mobile Money number. Cameroon numbers (+237, 9 digits)
 * are grouped as people read them aloud: +237 677 12 34 56. Anything else is
 * returned trimmed, unchanged.
 */
export function formatPhone(raw: string): string {
  const match = CAMEROON.exec(raw.replace(/[\s.-]/g, ''))
  if (!match) return raw.trim()
  const n = match[1]!
  return `+237 ${n.slice(0, 3)} ${n.slice(3, 5)} ${n.slice(5, 7)} ${n.slice(7, 9)}`
}

/**
 * The number a wa.me link takes: country code and digits, no "+". Cameroon
 * numbers may come without their code; anything else needs one. Null when
 * [raw] cannot be a phone number.
 */
export function whatsappNumber(raw: string | null | undefined): string | null {
  const compact = (raw ?? '').replace(/[\s.()-]/g, '')
  const cameroon = CAMEROON.exec(compact)
  if (cameroon) return `237${cameroon[1]}`
  const international = /^(?:\+|00)([1-9]\d{7,14})$/.exec(compact)
  return international ? international[1]! : null
}

/**
 * A WhatsApp link with [message] ready to send: to [phone] when it can be
 * one, else to no one (the person picks the chat). A line break or a run of
 * spaces in the message becomes one space.
 */
export function whatsappMessageUrl(phone: string | null, message: string): string {
  const number = whatsappNumber(phone)
  const text = encodeURIComponent(message.replace(/\s+/g, ' ').trim())
  return number ? `https://wa.me/${number}?text=${text}` : `https://wa.me/?text=${text}`
}

/** The first word of a name, for a greeting: "Fatou Ndiaye" says "Fatou". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name
}

/** What Mobile Money apps accept: the 9 local digits for Cameroon numbers. */
export function dialablePhone(raw: string): string {
  const compact = raw.replace(/[\s.-]/g, '')
  const match = CAMEROON.exec(compact)
  return match ? match[1]! : compact
}
