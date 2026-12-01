import { useEffect, useState } from 'react'
import { errorMessage } from './gladiatorApi.js'

export function useResource(load, key) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (key === null) return
    let ignore = false
    load(key).then((data) => {
      if (!ignore) setResult({ key, data })
    }).catch((error) => {
      if (!ignore) setResult({ key, error: errorMessage(error, 'Could not load data. Try reopening this page.') })
    })
    return () => { ignore = true }
  }, [load, key])

  const current = result?.key === key ? result : null
  return {
    data: current?.data,
    error: current?.error,
    loading: key !== null && !current,
    setData: (data) => setResult({ key, data }),
  }
}
