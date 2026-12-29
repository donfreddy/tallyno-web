// Shapes of the public summary endpoints served by tallyno-api.
// Source of truth: src/application/summary/services/public-summary.service.ts

export type SummaryLevel = 'SOCIAL' | 'DETAILED' | 'PRIVATE'

export interface PublicParticipant {
  id: string
  name: string
  /** Absent from the names of a PRIVATE link's picker. */
  settled?: boolean
  /** DETAILED participants, and myPart on a PRIVATE link. */
  amount?: number
  /** True for the participant the viewer picked (?viewerId=, or ?viewerName= on old links). */
  isMe?: boolean
  /** DETAILED and myPart: sent, waiting for the payee's confirmation. Never ask again. */
  sent?: boolean
  /**
   * DETAILED and myPart, split expenses: what is left to give the payer once
   * the group's balance is counted (at most [amount], 0 when settled).
   */
  due?: number
  /** DETAILED and myPart: the one who advanced the money owes nothing. */
  isPayer?: boolean
}

/** A Mobile Money account of the payee. */
export interface PayeeAccount {
  number: string
  /** The name the operator shows before the transfer is confirmed. */
  accountName: string | null
  provider: string | null
}

/** Who the money goes to: with a treasurer, never the beneficiary. */
export interface PublicPayee {
  name: string
  role: 'PAYER' | 'BENEFICIARY' | 'TREASURER'
  /** Default first. */
  accounts: PayeeAccount[]
  /** The réunion's rule: send with the cash-out fee on top. */
  sendWithFees: boolean
}

export interface PublicExpenseSummary {
  token: string
  level: SummaryLevel
  /** The language the link was shared in: [shareText] is written in it. */
  language?: 'fr' | 'en'
  scope: 'expense'
  expenseId: string
  groupId: string
  groupName: string
  currency: string
  description: string
  category: string
  categoryEmoji: string
  totalAmount: number
  payerName: string
  /** Mobile Money number of the payee, for the payment deep links. */
  payeePhone: string | null
  /** Who to pay, and how. Older API builds did not send it: [payerName] and [payeePhone]. */
  payee?: PublicPayee | null
  date: string
  status: 'OPEN' | 'LOCKED' | 'CANCELLED'
  visibility: 'PUBLIC' | 'SEALED'
  amendmentCount: number
  /** Tontine round mode: the pot is paid to this number. */
  round: {
    roundNumber: number
    paymentPhone: string | null
    dueDate: string
  } | null
  participants: PublicParticipant[]
  myPart: PublicParticipant | null
  /**
   * Counted by the API at every level, the payer left out (they advanced
   * the money). Older API builds did not send it.
   */
  progress?: { confirmed: number; pending: number; total: number }
  /** Sum still due, DETAILED only (null otherwise). Older API builds did not send it. */
  pendingAmount?: number | null
  /** True when the PRIVATE level needs the viewer to identify themselves. */
  requiresViewerName: boolean
  /** A personal PRIVATE link: myPart comes from the link, no name asked. */
  personal?: boolean
  shareText: string
  shareUrl: string
  whatsappLink: string
  charCount: number
}

export interface PublicGroupSummary {
  token: string
  level: SummaryLevel
  /** The language the link was shared in: [shareText] is written in it. */
  language?: 'fr' | 'en'
  scope: 'group'
  groupId: string
  groupName: string
  currency: string
  totalExpenses: number
  memberCount: number
  members: Array<{ id: string; name: string; balance?: number }>
  simplifiedDebts: Array<{ fromName: string; toName: string; amount: number }>
  shareText: string
  shareUrl: string
  whatsappLink: string
  charCount: number
}

// ── What this app's server hands to the pages (server/utils/recap.ts) ─────
// tallyno-api already drops what a level does not grant
// (public-summary.service.ts). The server filters its answer again before
// it reaches the browser, SSR payload included, so an older or faulty API
// build never shows more than the link allows. These are the filtered shapes.

export interface RecapProgress {
  confirmed: number
  pending: number
  total: number
}

/** A participant as the page may see it: fields are dropped by level. */
export interface RecapParticipant {
  id: string
  name: string
  settled?: boolean
  amount?: number
  isMe?: boolean
  sent?: boolean
  due?: number
  isPayer?: boolean
}

export interface ExpenseRecap extends Omit<PublicExpenseSummary, 'participants'> {
  /** SOCIAL: empty. PRIVATE: names only. DETAILED: everything. */
  participants: RecapParticipant[]
  /** Computed before filtering, so counts survive on SOCIAL links. */
  progress: RecapProgress
  /** Sum still owed; null when the level hides amounts. */
  pendingAmount: number | null
  /** The ?viewerName= did not match: the list is returned for the picker. */
  viewerNotFound: boolean
}

export type GroupRecap = PublicGroupSummary
