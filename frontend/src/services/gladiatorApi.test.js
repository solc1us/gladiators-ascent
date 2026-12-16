import axios from 'axios'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('sends the JWT only to the normalized game API origin', async () => {
  vi.stubEnv('VITE_API_URL', 'https://API.example.com:443/v1///')
  vi.stubGlobal('window', { location: { hostname: 'game.example.com' } })
  vi.stubGlobal('sessionStorage', { getItem: () => 'test-token' })
  const create = vi.spyOn(axios, 'create')
  const { getMe, login } = await import('./gladiatorApi.js')
  const [publicApi, protectedApi] = create.mock.results.map(({ value }) => value)
  const adapter = vi.fn(async (config) => ({ config, data: {}, status: 200 }))
  publicApi.defaults.adapter = adapter
  protectedApi.defaults.adapter = adapter

  await getMe()
  expect(adapter.mock.calls[0][0].baseURL).toBe('https://api.example.com/v1')
  expect(adapter.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer test-token')
  await login({})
  expect(adapter.mock.calls[1][0].headers.has('Authorization')).toBe(false)
  await expect(protectedApi.get('https://external.example.com')).rejects.toThrow('Protected requests')
  await expect(protectedApi.get('//external.example.com')).rejects.toThrow()
  expect(adapter).toHaveBeenCalledTimes(2)
})
