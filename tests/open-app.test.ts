import { describe, expect, it } from 'vitest'
import { androidOpenAppUrl, androidOpenLinkUrl, isAndroidUserAgent } from '../app/utils/open-app'

describe('androidOpenAppUrl', () => {
  it('launches the app by its package, with the download page as fallback', () => {
    expect(androidOpenAppUrl('https://tallyno.com/telecharger/')).toBe(
      'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;'
      + 'package=com.lehmora.tallyno;S.browser_fallback_url=https%3A%2F%2Ftallyno.com%2Ftelecharger%2F;end',
    )
  })
})

describe('androidOpenLinkUrl', () => {
  const fallback = 'https://tallyno.com/telecharger/?via=web'

  it('opens the same recap in the app, with the download page as fallback', () => {
    expect(androidOpenLinkUrl('https://app.tallyno.com/s/Ab3_x-9Kq2', fallback)).toBe(
      'intent://app.tallyno.com/s/Ab3_x-9Kq2#Intent;scheme=https;package=com.lehmora.tallyno;'
      + 'S.browser_fallback_url=https%3A%2F%2Ftallyno.com%2Ftelecharger%2F%3Fvia%3Dweb;end',
    )
  })

  it('keeps the path of a share or a group, and drops the query and the hash', () => {
    expect(androidOpenLinkUrl('https://app.tallyno.com/s/Ab3_x-9Kq2/me?lang=en#top', fallback))
      .toMatch(/^intent:\/\/app\.tallyno\.com\/s\/Ab3_x-9Kq2\/me#Intent;scheme=https;/)
    expect(androidOpenLinkUrl('https://app.tallyno.com/g/Zz9_group', fallback))
      .toMatch(/^intent:\/\/app\.tallyno\.com\/g\/Zz9_group#Intent;/)
  })

  it('never lets the fallback break out of its field', () => {
    const url = androidOpenLinkUrl('https://app.tallyno.com/s/Ab3_x-9Kq2', 'https://x.test/a;b=c#d')
    expect(url.split(';').filter((part) => part.startsWith('S.browser_fallback_url='))).toEqual([
      'S.browser_fallback_url=https%3A%2F%2Fx.test%2Fa%3Bb%3Dc%23d',
    ])
  })
})

describe('isAndroidUserAgent', () => {
  it('tells Android from the rest', () => {
    expect(isAndroidUserAgent('Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit/537.36 Chrome/131 Mobile')).toBe(true)
    expect(isAndroidUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)')).toBe(false)
    expect(isAndroidUserAgent(undefined)).toBe(false)
  })
})
