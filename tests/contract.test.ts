import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { toExpenseRecap, toGroupRecap } from '../server/utils/recap'
import { amountDue, findMe, myPartState, payeeOf } from '../app/utils/summary-view'
import type { PublicExpenseSummary, PublicGroupSummary } from '../app/types/summary'

/**
 * The pages against what tallyno-api really answers. The files under
 * tests/fixtures/api/public-summary are written by the API's contract spec
 * (public-summary.contract.spec.ts, UPDATE_CONTRACT=1) from the real
 * service, then copied here: never edit them by hand. A test once checked
 * the page against an `isMe` the API never sent, and "my share" was dead
 * for months.
 */
const DIR = 'tests/fixtures/api/public-summary'
const API_DIR = '../tallyno-api/test/fixtures/public-summary'

const load = <T>(name: string): T => JSON.parse(readFileSync(join(DIR, `${name}.json`), 'utf8')) as T
const expense = (name: string) => load<PublicExpenseSummary>(name)

/** What the /me page decides, from the server's filtered answer. */
function page(raw: PublicExpenseSummary, viewer: { id?: string, name?: string } = {}) {
  const recap = toExpenseRecap(raw)
  const me = findMe(recap, viewer)
  const state = myPartState({
    level: recap.level,
    viewerName: viewer.id ?? viewer.name ?? null,
    viewerNotFound: recap.viewerNotFound,
    me,
    payerName: recap.payerName,
    personal: recap.personal === true,
  })
  return { recap, me, state, payee: payeeOf(recap) }
}

describe('the fixtures are the API\'s', () => {
  it('are the same files as in tallyno-api, when it sits next to this repo', () => {
    if (!existsSync(API_DIR)) return
    const names = readdirSync(API_DIR).sort()
    expect(readdirSync(DIR).sort()).toEqual(names)
    for (const name of names) {
      expect(readFileSync(join(DIR, name), 'utf8'), name).toBe(readFileSync(join(API_DIR, name), 'utf8'))
    }
  })
})

describe('my share, on what the API sends', () => {
  it('DETAILED: picking a name shows that person\'s share, what is really due, and Fatou to pay', () => {
    const { me, state, payee } = page(expense('split-detailed-viewer'), { id: 'p-awa' })
    expect(me?.name).toBe('Awa')
    expect(state).toBe('owes')
    expect(amountDue(me!)).toBe(2000)
    expect(payee).toMatchObject({ name: 'Fatou', role: 'PAYER' })
    expect(payee.accounts[0]?.accountName).toBe('Fatou N.')
  })

  it('PRIVATE: the picker lists both Maries, each with their own row', () => {
    const { recap, state } = page(expense('split-private-picker'))
    expect(state).toBe('pick-name')
    expect(recap.participants.filter(p => p.name === 'Marie').map(p => p.id)).toEqual(['p-marie', 'p-marie-2'])
  })

  it('PRIVATE: the second Marie sees her own share', () => {
    const { me, state } = page(expense('split-private-homonym'), { id: 'p-marie-2' })
    expect(me?.id).toBe('p-marie-2')
    expect(state).toBe('settled')
  })

  it('a repayment waiting for confirmation is never asked again', () => {
    const { state, me } = page(expense('split-private-sent'), { id: 'p-awa' })
    expect(state).toBe('sent')
    expect(amountDue(me!)).toBe(2000)
  })

  it('a round with a treasurer: the beneficiary owes her share, to the treasurer', () => {
    const { state, payee, recap } = page(expense('round-treasurer-personal'))
    expect(state).toBe('owes')
    expect(payee).toMatchObject({ name: 'Paul', role: 'TREASURER', sendWithFees: true })
    expect(payee.accounts).toHaveLength(2)
    expect(recap.payerName).toBe('Esther Ngo')
    expect(recap.progress).toEqual({ confirmed: 1, pending: 3, total: 4 })
  })

  it('a round with a treasurer, DETAILED: the list says who sent, and a nameless member is no number', () => {
    const { recap } = page(expense('round-treasurer-detailed'))
    expect(recap.participants.find(p => p.id === 'p-awa')?.sent).toBe(true)
    expect(recap.participants.find(p => p.id === 'p-nameless')?.name).toBe('Membre •••456')
    expect(JSON.stringify(recap)).not.toContain('699123456')
  })

  it('a round paid to the beneficiary, declaration waiting: sent, from an old link by name', () => {
    const { state, payee } = page(expense('round-direct-private-sent'), { name: 'Awa' })
    expect(state).toBe('sent')
    expect(payee).toMatchObject({ name: 'Esther Ngo', role: 'BENEFICIARY' })
  })

  it('SOCIAL: no one\'s amount, the payee still known', () => {
    const { state, recap, payee } = page(expense('split-social'))
    expect(state).toBe('no-amounts')
    expect(recap.participants).toEqual([])
    expect(payee.name).toBe('Fatou')
  })

  it('an English link says so', () => {
    expect(toExpenseRecap(expense('round-direct-social-en')).language).toBe('en')
  })

  it('a group page never prints a number for a name', () => {
    const recap = toGroupRecap(load<PublicGroupSummary>('group-detailed-en'))
    expect(recap.members.map(m => m.name)).toContain('Member •••456')
    expect(JSON.stringify(recap)).not.toMatch(/699\D?12\D?34/)
  })
})
