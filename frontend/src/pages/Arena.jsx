import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { errorMessage, getCurrentBattle, playBattleTurn, startBattle } from '../services/gladiatorApi.js'
import { useResource } from '../services/useResource.js'

const actions = [
  ['Attack', 'Strike with standard accuracy and damage.'],
  ['Heavy Attack', 'Deal more damage at the cost of accuracy.'],
  ['Defend', 'Reduce incoming damage for this turn.'],
  ['Focus', 'Boost accuracy and critical chance on your next attack.'],
  ['Recover', 'Restore a small amount of HP. Uses are limited.'],
]

function Combatant({ fighter, enemy }) {
  return (
    <article className="rounded-lg border border-amber-900 border-t-4 bg-stone-950 p-5">
      <h3 className={`font-serif text-2xl font-bold ${enemy ? 'text-red-300' : 'text-amber-300'}`}>{fighter.name}</h3>
      <p className="mt-2 font-bold">HP: {fighter.hp} / {fighter.maxHp}</p>
      <progress className="w-full accent-amber-500" value={fighter.hp} max={fighter.maxHp} aria-label={`${fighter.name} health`} />
      <p className="mt-2 text-sm text-stone-300">Attack {fighter.attack} · Defense {fighter.defense} · Accuracy {fighter.accuracy}% · Evasion {fighter.evasion}%</p>
      {fighter.focused && <p className="text-sm text-amber-300">Focused</p>}
    </article>
  )
}

function Arena({ activeGladiator, onProgress, playerRank }) {
  const { data: battle, error: loadError, loading, setData } = useResource(getCurrentBattle)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(request) {
    setError('')
    setBusy(true)
    try {
      const updated = await request()
      setData(updated)
      if (battle?.status !== 'ONGOING' || updated.status !== 'ONGOING') await onProgress()
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not complete the request.'))
      // The server may have accepted this turn before the connection failed.
      try {
        setData(await getCurrentBattle())
        await onProgress()
      } catch { /* Keep the last known snapshot visible. */ }
    } finally {
      setBusy(false)
    }
  }

  if (!loading && !loadError && !battle && !activeGladiator) return <Navigate to="/create-gladiator" replace />
  const ongoing = battle?.status === 'ONGOING'
  const victory = battle?.status === 'VICTORY'
  const defeat = battle?.status === 'DEFEAT'
  const player = battle?.playerState

  return (
    <>
      <Header title="Arena Battle" />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-8 sm:px-6 sm:py-12">
        {loading && <p role="status">Loading battle…</p>}
        {(loadError || error) && <p role="alert" className="text-red-300">{loadError || error}</p>}
        {!loading && !loadError && !ongoing && (
          <section className="panel" aria-live="polite">
            <h2 className="section-heading">{victory ? 'Victory!' : defeat ? 'Defeat' : 'Enter the arena'}</h2>
            {victory && <p>{battle.botState.name} has fallen. {player.name} gains 1 kill and you earn {battle.goldEarned} gold.</p>}
            {defeat && <p>{player.name} has fallen permanently. Their record and equipment are preserved, and your account keeps its gold.</p>}
            {victory && battle.playerId === activeGladiator?.id && playerRank === 1 && <p className="mt-2 font-bold text-amber-300">Achievement unlocked: Rank #1 Gladiator!</p>}
            {!battle && <p className="text-stone-300">{activeGladiator?.name} will face a living challenger at full health.</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              {activeGladiator && <button className="action-link disabled:opacity-50" type="button" disabled={busy} onClick={() => submit(startBattle)}>{battle ? 'Fight again' : 'Start battle'}</button>}
              {!activeGladiator && <Link className="action-link" to="/create-gladiator">Create a gladiator</Link>}
              <Link className="action-link" to={defeat ? '/profile' : '/hub'}>{defeat ? 'View career history' : 'Gladiator Hub'}</Link>
            </div>
          </section>
        )}
        {battle && (
          <>
            <section className="panel">
              <h2 className="section-heading">Round {battle.round}{ongoing ? ' · Your turn' : ''}</h2>
              <div className="grid gap-5 md:grid-cols-2">
                <Combatant fighter={player} />
                <Combatant fighter={battle.botState} enemy />
              </div>
            </section>
            {ongoing && <section className="panel">
              <h2 className="section-heading">Battle Actions</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {actions.map(([action, description]) => (
                  <article className="flex flex-col gap-3 rounded-lg border border-amber-900 bg-stone-950 p-4" key={action}>
                    <p className="flex-1 text-sm text-stone-300">{description} {action === 'Recover' && `(${player.recoveries} left)`}</p>
                    <button className="action-link disabled:opacity-50" type="button"
                      disabled={busy || (action === 'Recover' && (!player.recoveries || player.hp === player.maxHp))}
                      onClick={() => submit(() => playBattleTurn(battle.id, action, battle.round))}>{action}</button>
                  </article>
                ))}
              </div>
            </section>}
            <section className="panel">
              <h2 className="section-heading">Battle Log</h2>
              <ol reversed className="max-h-80 list-decimal space-y-2 overflow-y-auto rounded-lg border-l-4 border-amber-600 bg-stone-950 py-4 pr-4 pl-12 text-sm text-stone-300" aria-live="polite">
                {battle.log.slice().reverse().map((event, index) => <li key={battle.log.length - index}>{event}</li>)}
              </ol>
            </section>
          </>
        )}
      </main>
    </>
  )
}

export default Arena
