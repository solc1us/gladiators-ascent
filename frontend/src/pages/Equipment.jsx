import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header.jsx'
import { changeEquipment, errorMessage, getInventory } from '../services/gladiatorApi.js'
import { describeBonuses, equipmentSlots } from '../services/equipmentDisplay.js'
import { useResource } from '../services/useResource.js'

function Equipment({ activeId, onChange }) {
  const { id } = useParams()
  const gladiatorId = id ?? activeId ?? null
  const { data, loading, error: loadError, setData } = useResource(getInventory, gladiatorId)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function toggle({ itemId, equippedSlot }) {
    setError('')
    setBusy(true)
    try {
      setData(await changeEquipment(gladiatorId, itemId, !equippedSlot))
      await onChange()
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not change equipment.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Header title="Gladiator Equipment" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        {!gladiatorId && <p>No active gladiator. <Link className="text-amber-300 underline" to="/leaderboard">Select one on the leaderboard</Link>.</p>}
        {loading && <p role="status">Loading inventory…</p>}
        {(loadError || error) && <p role="alert" className="text-red-300">{loadError || error}</p>}
        {data && <>
          <section className="panel">
            <h2 className="section-heading">{data.gladiator.name} · {data.gladiator.status}</h2>
            <p className="text-stone-300">{data.gladiator.status === 'Dead' ? 'This gladiator’s equipment is preserved as part of their history.' : 'Equip one item per slot. Equipping another item in the same slot replaces it.'}</p>
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            {equipmentSlots.map((slot) => {
              const options = data.inventory.filter(({ item }) => item.slot === slot)
              return (
                <section className="panel" key={slot}>
                  <h3 className="section-heading">{slot}</h3>
                  {!options.length && <p className="text-stone-400">No items owned.</p>}
                  <ul className="space-y-3">
                    {options.map((entry) => (
                      <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-stone-950 p-3" key={entry.itemId}>
                        <div>
                          <strong>{entry.item.name}{entry.equippedSlot && ' · Equipped'}</strong>
                          <p className="text-sm text-stone-300">{describeBonuses(entry.item.bonuses).join(' · ')}</p>
                        </div>
                        {data.gladiator.status === 'Alive' && <button type="button" className="action-link disabled:opacity-50" disabled={busy} onClick={() => toggle(entry)}>{entry.equippedSlot ? 'Unequip' : 'Equip'}</button>}
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="action-link" to="/hub">Gladiator Hub</Link>
            {data.gladiator.status === 'Alive' && <Link className="action-link" to="/shop">Shop for active gladiator</Link>}
            <Link className="action-link" to="/profile">Player Profile</Link>
          </div>
        </>}
      </main>
    </>
  )
}

export default Equipment
