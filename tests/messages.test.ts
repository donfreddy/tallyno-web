import { describe, expect, it } from 'vitest'
import { MESSAGES } from '../app/i18n/messages'

/** Every leaf of a message tree, as "path: kind" ("pay.title: function"). */
function shape(tree: object, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? shape(value, `${prefix}${key}.`)
      : [`${prefix}${key}: ${typeof value}`],
  )
}

/** Every text a tree can say, its functions called with sample values. */
function texts(tree: object): string[] {
  return Object.values(tree).flatMap((value) => {
    if (typeof value === 'object' && value !== null) return texts(value)
    if (typeof value === 'function') {
      const args = Array.from({ length: value.length }, (_, i) => (i === 0 ? 2 : 'Awa'))
      return [String(value(...args))]
    }
    return [String(value)]
  })
}

describe('messages', () => {
  it('English has every text of French, of the same kind', () => {
    expect(shape(MESSAGES.en)).toEqual(shape(MESSAGES.fr))
  })

  it('no text uses a long dash or a middle dot as a separator', () => {
    for (const lang of ['fr', 'en'] as const) {
      for (const text of texts(MESSAGES[lang])) {
        expect(text, text).not.toMatch(/[\u2014\u2013\u00B7]/)
      }
    }
  })

  it('reads the glossary words in English', () => {
    const en = MESSAGES.en
    expect(en.header.round(3)).toBe('Round 3')
    expect(en.progress.contributionsConfirmed).toBe('Contributions confirmed')
    expect(en.group.eyebrow).toBe('Group summary')
    expect(en.header.amended(1)).toBe('Corrected once. The history of corrections is in the app.')
    expect(en.group.members(1)).toBe('1 member')
    expect(en.group.members(0)).toBe('0 members')
    expect(MESSAGES.fr.header.amended(1)).toBe('Corrigée une fois. L\'historique des corrections est dans l\'app.')
    expect(en.expense.confirmedOf(1, 2, true)).toBe('1 of 2 contributions confirmed')
    expect(MESSAGES.fr.expense.confirmedOf(1, 2, false)).toBe('1 sur 2 paiements confirmés')
  })

  it('a SOCIAL link promises how to pay, never a part it cannot show', () => {
    expect(MESSAGES.fr.expense.payLink('SOCIAL', false)).toBe('Comment payer')
    expect(MESSAGES.fr.expense.payLink('SOCIAL', true)).toBe('Comment payer mon versement')
    expect(MESSAGES.fr.expense.payLink('DETAILED', false)).toBe('Voir ma part et comment payer')
    expect(MESSAGES.en.expense.payLink('SOCIAL', true)).toBe('How to pay my contribution')
    expect(MESSAGES.en.expense.payLink('PRIVATE', false)).toBe('See my share and how to pay')
  })

  it('says it is paid with the amount when known, without it otherwise', () => {
    expect(MESSAGES.fr.tell.expense('Paul', 'Restaurant « Le Biniou »', '6 000 FCFA'))
      .toBe('Bonjour Paul, j\'ai payé ma part de 6 000 FCFA pour « Restaurant « Le Biniou » ». Tu peux confirmer dans Tallyno ?')
    expect(MESSAGES.fr.tell.expense('Paul', 'Courses', null))
      .toBe('Bonjour Paul, j\'ai payé ma part pour « Courses ». Tu peux confirmer dans Tallyno ?')
    expect(MESSAGES.en.tell.expense('Paul', 'Lunch', '6,000 FCFA'))
      .toBe('Hi Paul, I\'ve paid my share of 6,000 FCFA for "Lunch". Can you confirm it in Tallyno?')
    expect(MESSAGES.en.tell.expense('Paul', 'Lunch', null))
      .toBe('Hi Paul, I\'ve paid my share for "Lunch". Can you confirm it in Tallyno?')
  })

  it('names no one in a round message: the number may not be the beneficiary\'s', () => {
    expect(MESSAGES.fr.tell.round(5, 'Les Amis', '25 000 FCFA'))
      .toBe('Bonjour, j\'ai envoyé mon versement de 25 000 FCFA pour le tour 5 de « Les Amis ». Tu peux confirmer dans Tallyno ?')
    expect(MESSAGES.fr.tell.round(5, 'Les Amis', null))
      .toBe('Bonjour, j\'ai envoyé mon versement pour le tour 5 de « Les Amis ». Tu peux confirmer dans Tallyno ?')
    expect(MESSAGES.en.tell.round(5, 'Les Amis', '25,000 FCFA'))
      .toBe('Hi, I\'ve sent my contribution of 25,000 FCFA for round 5 of "Les Amis". Can you confirm it in Tallyno?')
    expect(MESSAGES.en.tell.round(5, 'Les Amis', null))
      .toBe('Hi, I\'ve sent my contribution for round 5 of "Les Amis". Can you confirm it in Tallyno?')
  })

  it('a SOCIAL page sends the viewer to the payee for their amount', () => {
    expect(MESSAGES.fr.me.socialNote('Paul'))
      .toBe('Ce lien montre l\'avancement du groupe, pas ta part. Demande ton montant à Paul, ou installe Tallyno pour le voir.')
    expect(MESSAGES.en.me.socialNote('Paul'))
      .toBe('This link shows how the group is doing, not your share. Ask Paul for your amount, or get Tallyno to see it.')
  })
})
