import { useState } from 'react'
import GladiatorForm from '../components/GladiatorForm.jsx'
import GladiatorList from '../components/GladiatorList.jsx'
import GladiatorSummary from '../components/GladiatorSummary.jsx'
import Header from '../components/Header.jsx'
import { errorMessage, getCharacterOptions } from '../services/gladiatorApi.js'
import { useResource } from '../services/useResource.js'

function Leaderboard({ gladiators, activeId, rank, onActivate, onEdit, onDelete }) {
  const [showDead, setShowDead] = useState(true)
  const [editing, setEditing] = useState(null)
  const [actionError, setActionError] = useState('')
  const { data: options, loading, error: optionsError } = useResource(getCharacterOptions, editing ? undefined : null)

  async function saveEdit(identity) {
    await onEdit(editing.id, identity)
    setEditing((current) => current === editing ? null : current)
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
          {editing && <div className="mb-5">
            {options ? <GladiatorForm key={editing.id} options={options} initialGladiator={editing}
              onSave={saveEdit} onCancel={() => setEditing(null)} /> : (
              <div className="space-y-2">
                {loading && <p role="status">Loading character options…</p>}
                {optionsError && <p role="alert" className="text-red-300">{optionsError}</p>}
                <button className="rounded bg-stone-700 px-4 py-2" type="button" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            )}
          </div>}
          <GladiatorList
            key={String(showDead)}
            gladiators={gladiators} showDead={showDead} activeId={activeId} onActivate={handleActivate}
            onEdit={(gladiator) => { setEditing(gladiator); setActionError('') }}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </>
  )
}

export default Leaderboard
