import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Arena from './pages/Arena.jsx'
import AuthPage from './pages/AuthPage.jsx'
import CreateGladiator from './pages/CreateGladiator.jsx'
import Equipment from './pages/Equipment.jsx'
import Home from './pages/Home.jsx'
import Hub from './pages/Hub.jsx'
import Leaderboard from './pages/Leaderboard.jsx'
import Profile from './pages/Profile.jsx'
import Shop from './pages/Shop.jsx'
import {
  createGladiator, deleteGladiator, expireSession, getAccessToken, getGladiators, getMe,
  getPlayer, login, register, selectActiveGladiator, sessionExpiredEvent, setAccessToken, updateGladiator,
} from './services/gladiatorApi.js'

async function loadGame() {
  const [gladiators, player] = await Promise.all([getGladiators(), getPlayer()])
  return { gladiators, player }
}

function Game({ user, onLogout }) {
  const [game, setGame] = useState(null)
  const [error, setError] = useState('')
  const refreshVersion = useRef(0)

  useEffect(() => {
    let cancelled = false
    loadGame().then((data) => {
      if (!cancelled) setGame(data)
    }).catch(() => {
      if (!cancelled) setError('Could not load player data. Reload the page to try again.')
    })
    return () => { cancelled = true }
  }, [])

  const { gladiators, player } = game ?? {}
  const activeGladiator = player?.activeGladiator
  const rankIndex = activeGladiator ? gladiators.findIndex(({ id }) => id === activeGladiator.id) : -1
  const playerRank = rankIndex >= 0 ? rankIndex + 1 : null

  async function refreshGame() {
    const version = ++refreshVersion.current
    try {
      const data = await loadGame()
      if (version !== refreshVersion.current) return
      setGame(data)
      setError('')
    } catch {
      if (version === refreshVersion.current) setError('Could not refresh player data. Reload the page to see the latest state.')
    }
  }

  async function addGladiator(data) {
    await createGladiator(data)
    await refreshGame()
  }

  async function editGladiator(id, data) {
    await updateGladiator(id, data)
    await refreshGame()
  }

  async function removeGladiator(id) {
    await deleteGladiator(id)
    await refreshGame()
  }

  async function activateGladiator(id) {
    await selectActiveGladiator(id)
    await refreshGame()
  }

  async function updateGold(gold) {
    setGame((current) => ({ ...current, player: { ...current.player, gold } }))
    await refreshGame()
  }

  return (
    <>
      <div className="flex items-center justify-end gap-4 border-b border-amber-900 px-4 py-2 text-sm">
        <span className="break-all text-stone-300">Signed in as {user.username}</span>
        <button type="button" className="rounded border border-amber-700 px-3 py-2 hover:bg-red-950" onClick={onLogout}>Log out</button>
      </div>
      {error && <p className="p-6 text-red-400" role="alert">{error}</p>}
      {!game ? !error && <p className="flex-1 p-6" role="status">Loading player data…</p> : (
        <Routes>
          <Route path="/" element={<Home activeGladiator={activeGladiator} />} />
          <Route path="/create-gladiator" element={<CreateGladiator onAdd={addGladiator} />} />
          <Route path="/hub" element={<Hub activeGladiator={activeGladiator} rank={playerRank} playerGold={player.gold} />} />
          <Route path="/arena" element={<Arena activeGladiator={activeGladiator} onProgress={refreshGame} playerRank={playerRank} />} />
          <Route path="/leaderboard" element={<Leaderboard gladiators={gladiators} activeId={player.activeGladiatorId} rank={playerRank} onActivate={activateGladiator} onEdit={editGladiator} onDelete={removeGladiator} />} />
          <Route path="/shop" element={<Shop key={player.activeGladiatorId} playerGold={player.gold} activeGladiator={activeGladiator} onPurchase={updateGold} />} />
          <Route path="/equipment/:id?" element={<Equipment activeId={player.activeGladiatorId} onChange={refreshGame} />} />
          <Route path="/profile" element={<Profile user={user} player={player} />} />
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