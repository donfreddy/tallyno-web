import { describe, expect, it } from 'vitest'
import { MARKETING_PATHS, langSwitchHref, otherLang, pickLang } from '../app/i18n/lang'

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

describe('otherLang', () => {
  it('switches to the language the page is not in', () => {
    expect(otherLang('fr')).toBe('en')
    expect(otherLang('en')).toBe('fr')
  })
})

describe('langSwitchHref', () => {
  it('sets the language on the same page', () => {
    expect(langSwitchHref('/s/Ab3_x-9Kq2', {}, 'en')).toBe('/s/Ab3_x-9Kq2?lang=en')
  })

  it('keeps the picked name, so the answer stays on screen', () => {
    expect(langSwitchHref('/s/Ab3_x-9Kq2/me', { viewerName: 'Marie-Noëlle N\'Diaye' }, 'fr'))
      .toBe('/s/Ab3_x-9Kq2/me?viewerName=Marie-No%C3%ABlle+N%27Diaye&lang=fr')
  })

  it('replaces the language already set, and drops the arrival marker', () => {
    expect(langSwitchHref('/g/Zz9_group', { lang: 'en', via: 'wa' }, 'fr')).toBe('/g/Zz9_group?lang=fr')
  })

  it('keeps repeated values and skips empty ones', () => {
    expect(langSwitchHref('/s/t0k3n_', { a: ['1', '2'], b: null, c: undefined }, 'en')).toBe('/s/t0k3n_?a=1&a=2&lang=en')
  })
})
