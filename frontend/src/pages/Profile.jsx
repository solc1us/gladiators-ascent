import Header from '../components/Header.jsx'

function Profile({ user, player, activeGladiator, gladiators }) {
  const roster = gladiators.filter(({ isPlayer }) => isPlayer)
  const information = [
    ['Username', user.username],
    ['Email', user.email],
    ['Saved Gold', player.gold],
    ['Active Gladiator', activeGladiator?.name ?? 'None'],
  ]

  return (
    <>
      <Header title="Player Profile" />

      <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-3">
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

        <section className="panel lg:col-span-2" aria-labelledby="roster-heading">
          <h2 className="section-heading" id="roster-heading">Your Gladiators</h2>
          {roster.length ? <ul className="grid gap-3 sm:grid-cols-2">
            {roster.map((gladiator) => (
              <li key={gladiator.id} className="rounded-lg border border-amber-900 bg-stone-950 p-4">
                <p className="break-words font-bold text-amber-300">{gladiator.name}</p>
                <p className="text-sm text-stone-300">{gladiator.style} · {gladiator.status} · {gladiator.kills} kills</p>
              </li>
            ))}
          </ul> : <p className="text-stone-400">You have not created a gladiator yet.</p>}
          <p className="mt-5 text-sm text-stone-400">Career statistics are not tracked yet.</p>
        </section>
      </main>
    </>
  )
}

export default Profile