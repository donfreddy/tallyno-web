import type {
  ExpenseRecap,
  GroupRecap,
  PublicExpenseSummary,
  PublicGroupSummary,
  RecapParticipant,
} from '../../app/types/summary'

/**
 * Filters a public summary down to what its token level allows, before it
 * reaches the browser (SSR payload included). tallyno-api filters by level
 * itself; this second pass keeps the page safe if an API build ever sends
 * more than the level grants.
 */
export function toExpenseRecap(raw: PublicExpenseSummary, viewerNotFound = false): ExpenseRecap {
  // The API counts the progress itself, at every level and without the
  // payer; a SOCIAL link sends no participant to count from.
  const confirmed = raw.participants.filter(p => p.settled).length
  const progress = raw.progress
    ?? { confirmed, pending: raw.participants.length - confirmed, total: raw.participants.length }

  let participants: RecapParticipant[]
  let pendingAmount: number | null = null

  if (raw.level === 'DETAILED') {
    participants = raw.participants.map(p => ({ ...p }))
    const pending = raw.participants.filter(p => !p.settled)
    pendingAmount = raw.pendingAmount !== undefined
      ? raw.pendingAmount
      : pending.every(p => typeof p.amount === 'number')
        ? pending.reduce((sum, p) => sum + (p.amount as number), 0)
        : null
  }
  else if (raw.level === 'PRIVATE') {
    // Names only, for the "who are you" picker: no status, no amount.
    participants = raw.participants.map(p => ({ id: p.id, name: p.name }))
  }
  else {
    // SOCIAL is shared to the whole group: counts only, like the WhatsApp text.
    participants = []
  }

  const myPart = raw.level === 'PRIVATE' ? raw.myPart : null

  return { ...raw, participants, myPart, progress, pendingAmount, viewerNotFound }
}

export function toGroupRecap(raw: PublicGroupSummary): GroupRecap {
  if (raw.level !== 'SOCIAL') return raw
  return {
    ...raw,
    members: raw.members.map(m => ({ id: m.id, name: m.name })),
    simplifiedDebts: [],
    // The API's SOCIAL text names nobody; older builds listed "X -> Y :
    // amount", so it is still not relayed.
    shareText: '',
    whatsappLink: '',
  }
}

/**
 * How long a page waits for tallyno-api before it says "unavailable": a
 * slow API must not hold the visitor until the host cuts the function.
 */
export const UPSTREAM_TIMEOUT_MS = 8000

/**
 * The URL of a public endpoint of tallyno-api. The API serves everything
 * under /v1 (it was /api/v1 before 2026-11-19), so the base is taken with
 * or without that prefix: `https://api.tallyno.com`, `.../v1/`, `.../api/v1`.
 */
export function publicApiUrl(apiBase: string, path: string): string {
  const root = apiBase.trim().replace(/\/+$/, '').replace(/\/(?:api\/)?v1$/, '')
  return `${root}/v1/public/${path}`
}

/**
 * Why a call to the API failed, for the server log: its status, or the
 * network error code (ECONNREFUSED when NUXT_API_BASE is missing and the
 * call goes to localhost), and the host called. Never the full URL, which
 * carries the token.
 */
export function describeUpstreamFailure(e: unknown, apiBase: string): string {
  const err = e as { response?: { status?: number } }
  // fetch wraps the network error: FetchError, then TypeError, then the code.
  let code: string | undefined
  for (let c = e as { code?: unknown, cause?: unknown } | undefined, depth = 0; c && depth < 5; depth++) {
    if (typeof c.code === 'string') {
      code = c.code
      break
    }
    c = c.cause as typeof c
  }
  const what = err?.response?.status ? `status ${err.response.status}` : (code ?? 'no response')
  let host = 'invalid NUXT_API_BASE'
  try {
    host = new URL(apiBase).host
  }
  catch {
    // keep the placeholder
  }
  return `tallyno-api call failed (${what}) on ${host}`
}

/** Short share tokens from tallyno-api (12 hex chars today); anything else is a 404. */
export function isPlausibleToken(token: string | undefined): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(token)
}

/**
 * Who asks, as the API reads it: the row picked by id first (two members can share a name), else the name typed by
 * an older page. Anything else is dropped rather than forwarded.
 */
export function viewerQuery(query: Record<string, unknown>): { viewerId: string } | { viewerName: string } | undefined {
  const { viewerId, viewerName } = query
  if (typeof viewerId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(viewerId)) return { viewerId }
  if (typeof viewerName === 'string' && viewerName) return { viewerName: viewerName.slice(0, 80) }
  return undefined
}

const STATUS_TEXT: Record<number, string> = {
  400: 'Bad Request',
  404: 'Not Found',
  410: 'Gone',
  502: 'Bad Gateway',
}

/**
 * Maps an upstream failure to a status the pages understand, without leaking
 * the API's internal URL or message. Only 404 and 410 pass through.
 */
export function upstreamError(e: unknown): { statusCode: number; statusMessage: string } {
  const status = (e as { response?: { status?: number } })?.response?.status
  const statusCode = status === 404 || status === 410 ? status : 502
  return { statusCode, statusMessage: STATUS_TEXT[statusCode]! }
}

export function upstreamStatus(e: unknown): number | undefined {
  return (e as { response?: { status?: number } })?.response?.status
}
