import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Arena from './pages/Arena.jsx'
import AuthPage from './pages/AuthPage.jsx'
import CreateGladiator from './pages/CreateGladiator.jsx'
import Home from './pages/Home.jsx'
import Hub from './pages/Hub.jsx'
import Leaderboard from './pages/Leaderboard.jsx'
import Profile from './pages/Profile.jsx'
import Shop from './pages/Shop.jsx'
import {
  createGladiator, deleteGladiator, expireSession, getAccessToken, getGladiators, getMe,
  getPlayer, login, register, selectActiveGladiator, sessionExpiredEvent, setAccessToken, updateGladiator,
} from './services/gladiatorApi.js'

const styleStats = {
  Balanced: { attack: 15, defense: 10, accuracy: 75, evasion: 10 },
  Heavy: { attack: 19, defense: 14, accuracy: 65, evasion: 6 },
  Agile: { attack: 13, defense: 8, accuracy: 85, evasion: 16 },
}

function Game({ user, onLogout }) {
  const [gladiators, setGladiators] = useState([])
  const [player, setPlayer] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([getGladiators(), getPlayer()]).then(([records, profile]) => {
      if (cancelled) return
      setGladiators(records)
      setPlayer(profile)
    }).catch(() => {
      if (!cancelled) setError('Could not load player data. Reload the page to try again.')
    })
    return () => { cancelled = true }
  }, [])

  const activeRecord = gladiators.find(({ id, isPlayer, status }) => id === player?.activeGladiatorId && isPlayer && status === 'Alive')
  const activeGladiator = activeRecord ? {
    ...activeRecord, hp: 100, maxHp: 100, ...styleStats[activeRecord.style], critical: 5, block: 5,
    equipment: { weapon: 'Iron Sword', armor: 'Leather Armor', helmet: 'None', shield: 'Round Shield' },
  } : null
  const opponent = gladiators.find(({ isPlayer, status }) => !isPlayer && status === 'Alive')

  async function addGladiator(data) {
    const created = await createGladiator(data)
    setGladiators((current) => [...current, created])
    setPlayer((current) => ({ ...current, activeGladiatorId: created.id }))
  }

  async function editGladiator(id, data) {
    const updated = await updateGladiator(id, data)
    setGladiators((current) => current.map((item) => item.id === id ? updated : item))
  }

  async function removeGladiator(id) {
    await deleteGladiator(id)
    setGladiators((current) => current.filter((item) => item.id !== id))
    setPlayer((current) => current.activeGladiatorId === id ? { ...current, activeGladiatorId: null } : current)
  }

  async function activateGladiator(id) {
    setPlayer(await selectActiveGladiator(id))
  }

  return (
    <>
      <div className="flex items-center justify-end gap-4 border-b border-amber-900 px-4 py-2 text-sm">
        <span className="break-all text-stone-300">Signed in as {user.username}</span>
        <button type="button" className="rounded border border-amber-700 px-3 py-2 hover:bg-red-950" onClick={onLogout}>Log out</button>
      </div>
      {error ? <p className="flex-1 p-6 text-red-400" role="alert">{error}</p> : !player ? <p className="flex-1 p-6" role="status">Loading player data…</p> : (
        <Routes>
          <Route path="/" element={<Home activeGladiator={activeGladiator} />} />
          <Route path="/create-gladiator" element={<CreateGladiator onAdd={addGladiator} />} />
          <Route path="/hub" element={<Hub activeGladiator={activeGladiator} gladiators={gladiators} playerGold={player.gold} />} />
          <Route path="/arena" element={activeGladiator ? (
            opponent ? <Arena key={activeRecord.id} activeGladiator={activeGladiator} opponent={opponent} /> : <p className="flex-1 p-6">No living opponent is available.</p>
          ) : <Navigate to="/create-gladiator" replace />} />
          <Route path="/leaderboard" element={<Leaderboard gladiators={gladiators} activeId={player.activeGladiatorId} onActivate={activateGladiator} onEdit={editGladiator} onDelete={removeGladiator} />} />
          <Route path="/shop" element={<Shop playerGold={player.gold} />} />
          <Route path="/profile" element={<Profile user={user} player={player} activeGladiator={activeGladiator} gladiators={gladiators} />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      )}
    </>
  )
}

function App() {
  const [token, setToken] = useState(getAccessToken)
  const [session, setSession] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    function handleExpiry() {
      setToken(null)
      setSession(null)
      setNotice('Your session expired. Please log in again.')
    }
    window.addEventListener(sessionExpiredEvent, handleExpiry)
    return () => window.removeEventListener(sessionExpiredEvent, handleExpiry)
  }, [])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    let expiryTimer
    // Read the expiry only to schedule UI logout; the server validates the token.
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const { exp } = JSON.parse(atob(payload))
      if (Number.isFinite(exp)) expiryTimer = setTimeout(() => expireSession(token), Math.max(0, exp * 1000 - Date.now()))
    } catch { /* GET /auth/me rejects malformed tokens. */ }

    getMe().then((user) => {
      if (!cancelled && token === getAccessToken()) setSession({ token, user })
    }).catch(() => {
      if (cancelled || token !== getAccessToken()) return
      setAccessToken(null)
      setToken(null)
      setSession(null)
      setNotice('Could not verify your session. Please log in again.')
    })
    return () => {
      cancelled = true
      clearTimeout(expiryTimer)
    }
  }, [token])

  async function signIn(credentials) {
    const { accessToken } = await login(credentials)
    setAccessToken(accessToken)
    setToken(accessToken)
    setNotice('')
  }

  function logout() {
    setAccessToken(null)
    setToken(null)
    setSession(null)
    setNotice('')
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-stone-950 font-sans text-amber-50 antialiased">
      {token ? session?.token === token ? <Game key={token} user={session.user} onLogout={logout} /> : (
        <p className="flex-1 p-6" role="status">Verifying your session…</p>
      ) : (
        <Routes>
          <Route path="/login" element={<AuthPage key="login" onSubmit={signIn} notice={notice} />} />
          <Route path="/register" element={<AuthPage key="register" registering onSubmit={async (data) => {
            await register(data)
            setNotice('Account created. Log in to enter the arena.')
          }} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
      <footer className="mt-auto border-t border-amber-900 bg-stone-950 px-4 py-6 text-center font-serif text-sm text-stone-500">
        Gladiator&apos;s Ascent
      </footer>
    </div>
  )
}

export default App