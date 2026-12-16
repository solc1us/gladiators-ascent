import axios from 'axios'
import { normalizeApiUrl } from './apiUrl.js'

const baseURL = normalizeApiUrl(import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? 'http://localhost:3000' : ''),
  import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname))
const apiOrigin = new URL(baseURL).origin
const publicApi = axios.create({ baseURL })
const api = axios.create({ baseURL })
const tokenKey = 'gladiators.accessToken'
export const sessionExpiredEvent = 'gladiators:session-expired'

export const getAccessToken = () => sessionStorage.getItem(tokenKey)
export function setAccessToken(token) {
  if (token) sessionStorage.setItem(tokenKey, token)
  else sessionStorage.removeItem(tokenKey)
}

export function expireSession(token) {
  if (!token || token !== getAccessToken()) return
  setAccessToken(null)
  window.dispatchEvent(new Event(sessionExpiredEvent))
}

api.interceptors.request.use((config) => {
  const destination = new URL(api.getUri(config))
  if (destination.origin !== apiOrigin) throw new Error('Protected requests must target the game API')
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) {
    expireSession(error.config?.headers?.get('Authorization')?.slice(7))
  }
  return Promise.reject(error)
})

export const register = (data) => publicApi.post('/auth/register', data).then((response) => response.data)
export const login = (data) => publicApi.post('/auth/login', data).then((response) => response.data)
export const getMe = () => api.get('/auth/me').then((response) => response.data)
export const getPlayer = () => api.get('/player').then((response) => response.data)
export const selectActiveGladiator = (gladiatorId) => api.patch('/player/active-gladiator', { gladiatorId }).then((response) => response.data)

export const getCharacterOptions = () => api.get('/gladiators/character-options').then(({ data }) => data)
export const generateGladiator = (description) => api.post('/ai/generate-gladiator', { description }).then(({ data }) => data)
export const getGladiators = () => api.get('/gladiators').then((response) => response.data)
export const getGladiator = (id) => api.get(`/gladiators/${id}`).then((response) => response.data)
export const createGladiator = (data) => api.post('/gladiators', data).then((response) => response.data)
export const updateGladiator = (id, data) => api.patch(`/gladiators/${id}`, data).then((response) => response.data)
export const deleteGladiator = (id) => api.delete(`/gladiators/${id}`).then((response) => response.data)

export const getCurrentBattle = () => api.get('/battles/current').then(({ data }) => data || null)
export const startBattle = () => api.post('/battles/start').then(({ data }) => data)
export const playBattleTurn = (id, action, round) => api.post(`/battles/${id}/action`, { action, round }).then(({ data }) => data)

export const getCatalog = () => api.get('/equipment/catalog').then(({ data }) => data)
export const getInventory = (id) => api.get(`/equipment/${id}`).then(({ data }) => data)
export const purchaseItem = (id, itemId) => api.post(`/equipment/${id}/purchase`, { itemId }).then(({ data }) => data)
export const changeEquipment = (id, itemId, equipped) => api.patch(`/equipment/${id}`, { itemId, equipped }).then(({ data }) => data)
export const getCareer = () => api.get('/player/history').then(({ data }) => data)

export function errorMessage(error, fallback) {
  const message = error.response?.data?.message
  return Array.isArray(message) ? message.join(', ') : message || fallback
}
