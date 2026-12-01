import { useState } from 'react'
import GladiatorList from '../components/GladiatorList.jsx'
import GladiatorSummary from '../components/GladiatorSummary.jsx'
import Header from '../components/Header.jsx'
import { errorMessage } from '../services/gladiatorApi.js'

function Leaderboard({ gladiators, activeId, rank, onActivate, onEdit, onDelete }) {
  const [showDead, setShowDead] = useState(true)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [style, setStyle] = useState('Balanced')
  const [actionError, setActionError] = useState('')
  const [saving, setSaving] = useState(false)

  async function saveEdit(event) {
    event.preventDefault()
    setSaving(true)
    setActionError('')
    try {
      await onEdit(editing, { name: name.trim(), style })
      setEditing(null)
    } catch (requestError) {
      setActionError(errorMessage(requestError, 'Failed to update gladiator.'))
    } finally { setSaving(false) }
  }

  async function handleActivate(id) {
    setActionError('')
    try { await onActivate(id) } catch (error) { setActionError(errorMessage(error, 'Failed to set active gladiator.')) }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this gladiator?')) return
    setActionError('')
    try { await onDelete(id) } catch (error) { setActionError(errorMessage(error, 'Failed to delete gladiator.')) }
  }

  return (
    <>
      <Header title="Gladiator Leaderboard" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <GladiatorSummary gladiators={gladiators} />

        <section className="panel" aria-labelledby="rankings-heading">
          <h2 className="section-heading" id="rankings-heading">Rankings</h2>
          <p className="mb-5 max-w-3xl leading-7 text-stone-400">
            Your gladiators and your account’s bots share this leaderboard. Select a living gladiator to take into the arena.
          </p>
          {rank && <p className="mb-4 font-bold text-amber-300" role="status">{rank === 1 ? 'Achievement unlocked: Rank #1 Gladiator!' : `Your active gladiator ranks #${rank}.`}</p>}
          <button
            className="mb-5 min-h-11 rounded-md border border-amber-600 bg-red-950 px-4 py-2 font-bold hover:bg-red-900"
            type="button"
            onClick={() => setShowDead((currentValue) => !currentValue)}
          >
            {showDead ? 'Hide Dead Gladiators' : 'Show Dead Gladiators'}
          </button>
          {actionError && <p className="mb-4 text-red-400" role="alert">{actionError}</p>}
          {editing !== null && <form className="mb-5 flex flex-wrap gap-3" onSubmit={saveEdit}>
            <label>Name <input className="rounded bg-amber-50 p-2 text-stone-950" value={name} onChange={(event) => setName(event.target.value)} required minLength={3} /></label>
            <label>Style <select className="rounded bg-stone-800 p-2" value={style} onChange={(event) => setStyle(event.target.value)}><option>Balanced</option><option>Heavy</option><option>Agile</option></select></label>
            <button className="rounded bg-red-900 px-4 py-2" disabled={saving}>Save</button>
            <button className="rounded bg-stone-700 px-4 py-2" type="button" onClick={() => setEditing(null)}>Cancel</button>
          </form>}
          <GladiatorList
            key={String(showDead)}
            gladiators={gladiators} showDead={showDead} activeId={activeId} onActivate={handleActivate}
            onEdit={(gladiator) => { setEditing(gladiator.id); setName(gladiator.name); setStyle(gladiator.style); setActionError('') }}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </>
  )
}

export default Leaderboard
