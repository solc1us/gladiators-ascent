function GladiatorCard({ gladiator, rank, active, onActivate, onEdit, onDelete }) {
  const isDead = gladiator.status === 'Dead'
  const rowStyle = active ? 'bg-amber-200 font-bold ring-3 ring-inset ring-amber-600'
    : isDead ? 'bg-stone-400 text-stone-700' : 'hover:bg-amber-100'
  const statusStyle = isDead
    ? 'bg-stone-700 text-stone-100'
    : 'bg-emerald-800 text-emerald-100'

  return (
    <tr className={rowStyle}>
      <td className="px-4 py-3 text-center font-bold">{rank}</td>
      <th className={`px-4 py-3 text-left ${isDead ? 'line-through' : ''}`} scope="row">
        {gladiator.name}
        {gladiator.epithet && <span className="block break-words text-sm font-normal italic">{gladiator.epithet}</span>}
        {gladiator.isPlayer && (
          <span className="block text-xs uppercase tracking-wide text-red-950 sm:inline">
            {' '}{active ? '(Active Gladiator)' : '(Your Gladiator)'}
          </span>
        )}
      </th>
      <td className="px-4 py-3">{gladiator.style}</td>
      <td className="px-4 py-3 text-center font-bold">{gladiator.kills}</td>
      <td className="px-4 py-3 text-center">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle}`}>
          {gladiator.status}
        </span>
      </td>
      <td className="px-4 py-3 text-center">
        {gladiator.isPlayer && (
          <div className="flex flex-wrap gap-2">
            {!active && !isDead && <button type="button" className="rounded bg-amber-800 px-3 py-2 text-white" onClick={() => onActivate(gladiator.id)}>Set active</button>}
            {!isDead && <button type="button" className="rounded bg-stone-700 px-3 py-2 text-white" onClick={() => onEdit(gladiator)}>Edit</button>}
            {gladiator.hasBattleHistory ? <span className="self-center text-xs">History preserved</span> : (
              <button type="button" className="rounded bg-red-900 px-3 py-2 text-white" onClick={() => onDelete(gladiator.id)}>Delete</button>
            )}
          </div>
        )}
      </td>
    </tr>
  )
}

export default GladiatorCard
