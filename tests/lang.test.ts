import { describe, expect, it } from 'vitest'
import { MARKETING_PATHS, pickLang } from '../app/i18n/lang'

describe('pickLang', () => {
  it('a link that says its language wins', () => {
    expect(pickLang({ query: 'en', cookie: 'fr', acceptLanguage: 'fr-FR' })).toBe('en')
    expect(pickLang({ query: ['fr', 'en'], acceptLanguage: 'en-GB' })).toBe('fr')
  })

  it('then the choice made on the marketing site', () => {
    expect(pickLang({ cookie: 'en', acceptLanguage: 'fr-CM,fr;q=0.9' })).toBe('en')
  })

  it('then the browser languages, in their order', () => {
    expect(pickLang({ acceptLanguage: 'en-GH,en;q=0.9,fr;q=0.8' })).toBe('en')
    expect(pickLang({ acceptLanguage: 'de-DE,fr;q=0.9,en;q=0.8' })).toBe('fr')
    expect(pickLang({ acceptLanguage: 'de-DE,en;q=0.8' })).toBe('en')
  })

  it('French when nothing says otherwise or the values are junk', () => {
    expect(pickLang({})).toBe('fr')
    expect(pickLang({ query: 'xx', cookie: 42, acceptLanguage: 'de' })).toBe('fr')
    expect(pickLang({ acceptLanguage: null })).toBe('fr')
  })
})

describe('MARKETING_PATHS', () => {
  it('has the same pages in every language', () => {
    expect(Object.keys(MARKETING_PATHS.en).sort()).toEqual(Object.keys(MARKETING_PATHS.fr).sort())
    expect(MARKETING_PATHS.en.download).toBe('/en/download/')
  })
})
