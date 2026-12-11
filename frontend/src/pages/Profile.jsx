import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { getCareer } from '../services/gladiatorApi.js'
import { useResource } from '../services/useResource.js'

function Profile({ user, player }) {
  const { data: career, loading, error } = useResource(getCareer)
  const information = [
    ['Username', user.username],
    ['Email', user.email],
    ['Saved Gold', player.gold],
    ['Active Gladiator', player.activeGladiator?.name ?? 'None'],
  ]
  const totals = career && [
    ['Total created', career.totalCreated], ['Living', career.living], ['Deceased', career.deceased],
    ['Total kills', career.kills], ['Victories', career.victories], ['Defeats', career.defeats],
    ['Best gladiator', career.bestGladiator ? `${career.bestGladiator.name} (${career.bestGladiator.kills} kills)` : 'None yet'],
  ]

  return (
    <>
      <Header title="Player Profile" />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-3">
        <section className="panel" aria-labelledby="information-heading">
          <h2 className="section-heading" id="information-heading">Player Information</h2>
          <dl className="space-y-3">
            {information.map(([label, value]) => (
              <div key={label}>
                <dt className="font-bold text-stone-400">{label}</dt>
                <dd className="break-all font-serif text-xl text-amber-300">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel lg:col-span-2" aria-labelledby="career-heading">
          <h2 className="section-heading" id="career-heading">Career Statistics</h2>
          {loading && <p role="status">Loading career…</p>}
          {error && <p role="alert" className="text-red-300">{error}</p>}
          {totals && <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {totals.map(([label, value]) => <div className="rounded-lg bg-stone-950 p-4" key={label}>
              <dt className="text-sm text-stone-400">{label}</dt>
              <dd className="mt-1 break-words font-bold text-amber-300">{value}</dd>
            </div>)}
          </dl>}
        </section>

        {career && <>
          <section className="panel lg:col-span-3" aria-labelledby="roster-heading">
            <h2 className="section-heading" id="roster-heading">Gladiator History</h2>
            {career.gladiators.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {career.gladiators.map((gladiator) => (
                <li key={gladiator.id} className="rounded-lg border border-amber-900 bg-stone-950 p-4">
                  <p className="break-words font-bold text-amber-300">{gladiator.name}</p>
                  {gladiator.epithet && <p className="break-words text-sm italic text-amber-200">{gladiator.epithet}</p>}
                  <p className="text-sm text-stone-300">{gladiator.style} · {gladiator.status} · {gladiator.kills} kills</p>
                  <Link className="mt-2 inline-block text-sm text-amber-300 underline" to={`/equipment/${gladiator.id}`}>View equipment</Link>
                </li>
              ))}
            </ul> : <p className="text-stone-400">No gladiators in your roster.</p>}
          </section>

          <section className="panel lg:col-span-3" aria-labelledby="history-heading">
            <h2 className="section-heading" id="history-heading">Battle History</h2>
            {career.battles.length ? <ul className="space-y-3">
              {career.battles.map((battle) => <li className="rounded-lg bg-stone-950 p-4" key={battle.id}>
                <p className="break-words font-bold">{battle.playerName} vs. {battle.botName}</p>
                <p className={battle.status === 'VICTORY' ? 'text-emerald-300' : 'text-red-300'}>{battle.status === 'VICTORY' ? 'Victory' : 'Defeat'} · {battle.round} rounds · {battle.goldEarned} gold</p>
                <time className="text-sm text-stone-400" dateTime={battle.finishedAt}>{new Date(battle.finishedAt).toLocaleString()}</time>
              </li>)}
            </ul> : <p className="text-stone-400">No completed battles yet.</p>}
          </section>
        </>}
      </main>
    </>
  )
}

export default Profile
