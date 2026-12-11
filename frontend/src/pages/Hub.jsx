import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { equipmentSlots, formatStat, statLabels } from '../services/equipmentDisplay.js'

function Hub({ activeGladiator, rank, playerGold }) {
  const [showTournamentNotice, setShowTournamentNotice] = useState(false)
  if (!activeGladiator) {
    return <><Header title="Gladiator Hub" /><main className="mx-auto w-full max-w-6xl flex-1 p-6"><p>No active gladiator. <Link className="text-amber-300 underline" to="/create-gladiator">Create a gladiator</Link> or choose one on the <Link className="text-amber-300 underline" to="/leaderboard">leaderboard</Link>.</p></main></>
  }
  const summary = [
    ['Name', activeGladiator.name],
    ['Epithet', activeGladiator.epithet],
    ['Age', activeGladiator.age],
    ['Origin', activeGladiator.origin],
    ['Fighting Style', activeGladiator.style],
    ['Temperament', activeGladiator.temperament],
    ['Status', activeGladiator.status],
    ['Kills', activeGladiator.kills],
    ['Gold', playerGold],
    ['Leaderboard Rank', rank ? `#${rank}` : '—'],
  ].filter(([, value]) => value != null && value !== '')
  const narrative = [
    ['Motivation', activeGladiator.motivation], ['Backstory', activeGladiator.backstory],
  ].filter(([, value]) => value)
  const stats = Object.entries(activeGladiator.stats).map(([key, value]) => [statLabels[key], formatStat(key, value)])

  return (
    <>
      <Header title="Gladiator Hub" />

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-3">
        <section
          className="rounded-xl border border-amber-900 bg-stone-900/90 p-4 shadow-xl sm:p-6 lg:col-span-2"
          aria-labelledby="active-summary-heading"
        >
          <h2
            className="mb-5 border-b border-amber-800 pb-3 font-serif text-2xl font-bold text-amber-300"
            id="active-summary-heading"
          >
            Gladiator Summary
          </h2>
          {rank === 1 && <p className="mb-4 font-bold text-amber-300" role="status">Achievement unlocked: Rank #1 Gladiator!</p>}
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(200px,280px)_1fr]">
            <img
              className="mx-auto h-auto w-full max-w-70 rounded-lg border-2 border-amber-600 bg-stone-950 object-contain p-3 shadow-xl"
              src="/assets/gladiator.webp"
              width={505}
              height={361}
              alt={`${activeGladiator.name}, the active player gladiator, ready for battle`}
            />
            <dl className="grid grid-cols-2 gap-3">
              {summary.map(([label, value]) => (
                <div className="contents" key={label}>
                  <dt className="rounded-l-md bg-stone-950 px-3 py-2 font-bold text-stone-400">
                    {label}
                  </dt>
                  <dd className="min-w-0 break-words rounded-r-md bg-stone-950 px-3 py-2 text-right font-black text-amber-100">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {narrative.length > 0 && (
            <dl className="mt-6 space-y-4 border-t border-amber-900 pt-4">
              {narrative.map(([label, text]) => (
                <div key={label}>
                  <dt className="font-serif font-bold text-amber-300">{label}</dt>
                  <dd className="mt-1 whitespace-pre-line break-words text-stone-300">{text}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section
          className="rounded-xl border border-amber-900 bg-stone-900/90 p-4 shadow-xl sm:p-6"
          aria-labelledby="gladiator-stats-heading"
        >
          <h2
            className="mb-5 border-b border-amber-800 pb-3 font-serif text-2xl font-bold text-amber-300"
            id="gladiator-stats-heading"
          >
            Gladiator Statistics
          </h2>
          <dl className="grid grid-cols-2 gap-3">
            {stats.map(([label, value]) => (
              <div className="contents" key={label}>
                <dt className="rounded-l-md bg-stone-950 px-3 py-2 font-bold text-stone-400">
                  {label}
                </dt>
                <dd className="rounded-r-md bg-stone-950 px-3 py-2 text-right font-black">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          className="rounded-xl border border-amber-900 bg-stone-900/90 p-4 shadow-xl sm:p-6 lg:col-span-3"
          aria-labelledby="equipment-heading"
        >
          <h2
            className="mb-5 border-b border-amber-800 pb-3 font-serif text-2xl font-bold text-amber-300"
            id="equipment-heading"
          >
            Equipment
          </h2>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {equipmentSlots.map((slot) => (
              <div className="rounded-lg border border-amber-900 bg-stone-950 p-4" key={slot}>
                <dt className="text-sm font-bold uppercase tracking-wide text-stone-500">
                  {slot}
                </dt>
                <dd className="mt-1 font-bold">{activeGladiator.equipment.find((item) => item.slot === slot)?.name ?? 'None'}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav
          className="rounded-xl border border-amber-900 bg-stone-900/90 p-4 shadow-xl sm:p-6 lg:col-span-3"
          aria-label="Gladiator actions"
        >
          <h2 className="mb-5 border-b border-amber-800 pb-3 text-center font-serif text-2xl font-bold text-amber-300">
            Main Actions
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <Link className="action-link" to="/arena">Enter Arena</Link>
            <button className="action-link" type="button" onClick={() => setShowTournamentNotice(true)}>Tournament</button>
            <Link className="action-link" to="/shop">Shop</Link>
            <Link className="action-link" to="/equipment">Equipment</Link>
            <Link className="action-link" to="/leaderboard">Leaderboard</Link>
            <Link className="action-link" to="/profile">Player Profile</Link>
          </div>
          {showTournamentNotice && <p role="status" className="mt-4 text-center text-amber-300">Fitur belum tersedia</p>}
        </nav>
      </main>
    </>
  )
}

export default Hub
