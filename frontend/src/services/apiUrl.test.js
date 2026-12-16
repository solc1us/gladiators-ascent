import { describe, expect, it } from 'vitest'
import { normalizeApiUrl } from './apiUrl.js'

describe('API URL configuration', () => {
  it('normalizes HTTPS URLs and preserves the base path', () => {
    expect(normalizeApiUrl('https://API.example.com:443/v1///')).toBe('https://api.example.com/v1')
  })

  it('allows HTTP loopback only when explicitly enabled', () => {
    expect(normalizeApiUrl('http://localhost:3000/', true)).toBe('http://localhost:3000')
    expect(() => normalizeApiUrl('http://localhost:3000')).toThrow()
    expect(() => normalizeApiUrl('http://localhost.example.com', true)).toThrow()
  })

  it.each([undefined, '', '/api', 'https://user:pass@example.com', 'https://example.com/?q=1', 'https://example.com/#hash'])(
    'rejects invalid configuration %s',
    (value) => expect(() => normalizeApiUrl(value)).toThrow('VITE_API_URL'),
  )
})
