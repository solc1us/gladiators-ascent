import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const inputClass = 'mt-2 w-full rounded-md border border-amber-800 bg-stone-950 px-4 py-3 text-amber-50'

function AuthPage({ registering = false, onSubmit, notice }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const title = registering ? 'Register' : 'Log in'

  async function handleSubmit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (registering && new TextEncoder().encode(values.password).length > 72) {
      setError('Password must not exceed 72 bytes in UTF-8.')
      return
    }
    setError('')
    setBusy(true)
    try {
      await onSubmit(values)
      if (registering) navigate('/login', { replace: true })
    } catch (requestError) {
      const message = requestError.response?.data?.message
      setError(Array.isArray(message) ? message.join(', ') : message || 'Could not reach the game server. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 py-10">
      <h1 className="text-center font-serif text-3xl font-bold text-amber-300">Gladiator&apos;s Ascent</h1>
      <form onSubmit={handleSubmit} className="panel space-y-4">
        <h2 className="section-heading">{title}</h2>
        {notice && <p role="status" className="text-amber-200">{notice}</p>}
        {registering && <label className="block">Username
          <input name="username" autoComplete="username" required minLength={3} maxLength={40} className={inputClass} />
        </label>}
        <label className="block">Email
          <input type="email" name="email" autoComplete={registering ? 'email' : 'username'} required maxLength={254} className={inputClass} />
        </label>
        <label className="block">Password
          <input type="password" name="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 8 : undefined} className={inputClass} />
        </label>
        {registering && <p className="text-sm text-stone-400">Use at least 8 characters and at most 72 bytes.</p>}
        {error && <p className="text-red-400" role="alert">{error}</p>}
        <button className="action-link w-full disabled:opacity-50" disabled={busy}>{busy ? 'Please wait…' : title}</button>
        {!busy && <p className="text-sm text-stone-300">
          {registering ? 'Already have an account? ' : 'New to the arena? '}
          <Link className="text-amber-300 underline" to={registering ? '/login' : '/register'}>{registering ? 'Log in' : 'Register'}</Link>
        </p>}
      </form>
    </main>
  )
}

export default AuthPage