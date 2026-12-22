import { describe, expect, it } from 'vitest'
import { androidOpenAppUrl, isAndroidUserAgent } from '../app/utils/open-app'

describe('androidOpenAppUrl', () => {
  it('launches the app by its package, with the download page as fallback', () => {
    expect(androidOpenAppUrl('https://tallyno.com/telecharger/')).toBe(
      'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;'
      + 'package=com.lehmora.tallyno;S.browser_fallback_url=https%3A%2F%2Ftallyno.com%2Ftelecharger%2F;end',
    )
  })
})

describe('isAndroidUserAgent', () => {
  it('tells Android from the rest', () => {
    expect(isAndroidUserAgent('Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit/537.36 Chrome/131 Mobile')).toBe(true)
    expect(isAndroidUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X)')).toBe(false)
    expect(isAndroidUserAgent(undefined)).toBe(false)
  })
})
