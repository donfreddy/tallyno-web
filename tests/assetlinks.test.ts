import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const RELEASE = '78:5D:67:E4:1F:CD:DE:0B:B8:69:3E:9F:BA:03:84:1E:A6:D6:CE:BC:8C:3F:2A:8C:C7:76:6B:3F:48:00:DB:48'

describe('assetlinks.json', () => {
  it('trusts the release key only: a debug build never opens a recap link', () => {
    const links = JSON.parse(readFileSync('public/.well-known/assetlinks.json', 'utf8'))
    expect(links).toHaveLength(1)
    expect(links[0].target.package_name).toBe('com.lehmora.tallyno')
    expect(links[0].target.sha256_cert_fingerprints).toEqual([RELEASE])
  })
})
