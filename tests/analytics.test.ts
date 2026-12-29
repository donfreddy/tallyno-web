import { describe, expect, it } from 'vitest'
import { captureBody, missingAnalyticsKey, provenance, referringDomain, trackedLevel, trackedPath, withProvenance } from '../app/utils/analytics'

describe('trackedPath', () => {
  it('never sends a recap token', () => {
    expect(trackedPath('/s/Zx9_aB3kLmN0pQ')).toBe('/s')
    expect(trackedPath('/s/Zx9_aB3kLmN0pQ/')).toBe('/s')
    expect(trackedPath('/s/Zx9_aB3kLmN0pQ/me')).toBe('/s/me')
    expect(trackedPath('/g/Kq7-TT2pWw')).toBe('/g')
  })

  it('never sends the number of an attestation, however it was typed', () => {
    expect(trackedPath('/a/7KQ2M9XA4TBC')).toBe('/a')
    expect(trackedPath('/a/7KQ2M9XA4TBC/')).toBe('/a')
    expect(trackedPath('/a/7kq2-m9xa-4tbc')).toBe('/a')
    expect(trackedPath('/a/7KQ2%20M9XA%204TBC')).toBe('/a')
    // A number that is not one is still somebody's typing: not sent either.
    expect(trackedPath('/a/7KQ2M9XA4TB')).toBe('/a')
  })

  it('keeps the other pages as they are', () => {
    expect(trackedPath('/')).toBe('/')
    expect(trackedPath('/about/')).toBe('/about')
  })
})

describe('provenance', () => {
  it('reads via first, then utm_source', () => {
    expect(provenance('?via=wa')).toBe('wa')
    expect(provenance('?utm_source=SMS')).toBe('sms')
    expect(provenance('?via=recap&utm_source=other')).toBe('recap')
    expect(provenance('')).toBe('')
  })

  it('keeps only a short plain code', () => {
    expect(provenance('?via=wa_')).toBe('wa')
    expect(provenance('?via=<script>')).toBe('script')
    expect(provenance(`?via=${'a'.repeat(40)}`)).toHaveLength(24)
  })
})

describe('referringDomain', () => {
  it('gives the host name only', () => {
    expect(referringDomain('https://l.facebook.com/l.php?u=secret', 'app.tallyno.com')).toBe('l.facebook.com')
  })

  it('says $direct without a referrer, nothing for this same site', () => {
    expect(referringDomain('', 'app.tallyno.com')).toBe('$direct')
    expect(referringDomain('not a url', 'app.tallyno.com')).toBe('$direct')
    expect(referringDomain('https://app.tallyno.com/s/abc', 'app.tallyno.com')).toBe('')
  })
})

describe('captureBody', () => {
  it('builds one PostHog event and leaves empty properties out', () => {
    const body = JSON.parse(captureBody('phc_key', 'store_click', 'id-1', {
      $pathname: '/s',
      position: 'recap',
      target: null,
      utm_source: '',
      $process_person_profile: false,
    }, new Date('2026-12-26T10:00:00Z')))
    expect(body).toEqual({
      api_key: 'phc_key',
      event: 'store_click',
      distinct_id: 'id-1',
      properties: { $pathname: '/s', position: 'recap', $process_person_profile: false },
      timestamp: '2026-12-26T10:00:00.000Z',
    })
  })
})

describe('withProvenance', () => {
  it('marks a marketing link as coming from a recap page', () => {
    expect(withProvenance('https://tallyno.com/telecharger/', 'web')).toBe('https://tallyno.com/telecharger/?via=web')
    expect(withProvenance('https://tallyno.com/en/download/?lang=en', 'web')).toBe('https://tallyno.com/en/download/?lang=en&via=web')
  })
})

describe('trackedLevel', () => {
  it('sends the three API levels in lower case', () => {
    expect(trackedLevel('SOCIAL')).toBe('social')
    expect(trackedLevel('DETAILED')).toBe('detailed')
    expect(trackedLevel('PRIVATE')).toBe('private')
  })

  it('sends nothing for anything else', () => {
    expect(trackedLevel(null)).toBeNull()
    expect(trackedLevel('private')).toBeNull()
    expect(trackedLevel('PrivTok123')).toBeNull()
    expect(trackedLevel({ level: 'SOCIAL' })).toBeNull()
  })
})

describe('missingAnalyticsKey', () => {
  it('stops a production build without the key', () => {
    expect(missingAnalyticsKey({ vercelEnv: 'production' })).toMatch(/NUXT_PUBLIC_POSTHOG_KEY/)
    expect(missingAnalyticsKey({ vercelEnv: 'production', key: '  ' })).not.toBeNull()
  })

  it('lets a production build with the key, a preview or a local build go', () => {
    expect(missingAnalyticsKey({ vercelEnv: 'production', key: 'phc_x' })).toBeNull()
    expect(missingAnalyticsKey({ vercelEnv: 'preview' })).toBeNull()
    expect(missingAnalyticsKey({})).toBeNull()
  })
})
