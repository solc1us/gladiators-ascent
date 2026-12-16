const loopback = ['localhost', '127.0.0.1', '[::1]']

export function normalizeApiUrl(value, allowLocalHttp = false) {
  const url = URL.canParse(value) ? new URL(value) : null
  if (!url || url.username || url.password || url.search || url.hash ||
      (url.protocol !== 'https:' && !(allowLocalHttp && url.protocol === 'http:' && loopback.includes(url.hostname)))) {
    throw new Error('Set VITE_API_URL to a valid HTTPS API URL (HTTP loopback is allowed locally).')
  }
  return url.href.replace(/\/+$/, '')
}
