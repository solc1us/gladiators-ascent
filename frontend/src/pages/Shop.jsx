import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import WeaponCatalog from '../components/WeaponCatalog.jsx'
import { errorMessage, getCatalog, getInventory, purchaseItem } from '../services/gladiatorApi.js'
import { describeBonuses, equipmentSlots } from '../services/equipmentDisplay.js'
import { useResource } from '../services/useResource.js'

function Shop({ playerGold, activeGladiator, onPurchase }) {
  const { data: catalog, loading, error: catalogError } = useResource(getCatalog)
  const { data: owned, loading: inventoryLoading, error: inventoryError, setData } = useResource(getInventory, activeGladiator?.id ?? null)
  const [feedback, setFeedback] = useState(null)
  const [busy, setBusy] = useState(false)

  async function buy(item) {
    if (!window.confirm(`Buy ${item.name} for ${item.price} gold?`)) return

    setBusy(true)
    setFeedback(null)
    try {
      const result = await purchaseItem(activeGladiator.id, item.id)
      setData(result)
      await onPurchase(result.gold)
      setFeedback({ message: `${item.name} is now in ${activeGladiator.name}’s inventory.` })
    } catch (error) {
      setFeedback({ error: true, message: errorMessage(error, 'Could not complete the purchase.') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Header title="Gladiator Shop" />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <section className="panel">
          <h2 className="section-heading">Equipment Market</h2>
          <p>Gold: <strong className="text-amber-300">{playerGold}</strong></p>
          {activeGladiator ? <p className="mt-2 text-stone-300">Purchases belong to {activeGladiator.name}. <Link className="text-amber-300 underline" to="/equipment">Open inventory</Link></p>
            : <p className="mt-2 text-stone-300">Select a living gladiator on the <Link className="text-amber-300 underline" to="/leaderboard">leaderboard</Link> to buy equipment.</p>}
        </section>
        {(loading || inventoryLoading) && <p role="status">Loading equipment…</p>}
        {(catalogError || inventoryError) && <p role="alert" className="text-red-300">{catalogError || inventoryError}</p>}
        {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`panel ${feedback.error ? 'text-red-300' : 'text-emerald-200'}`}>{feedback.message}</p>}
        {equipmentSlots.map((slot) => {
          const items = catalog?.filter((item) => item.slot === slot)
          if (!items?.length) return null
          return (
            <section className="panel" key={slot}>
              <h2 className="section-heading">{slot}</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => {
                  const alreadyOwned = owned?.inventory.some(({ itemId }) => itemId === item.id)
                  return (
                    <article className="flex flex-col rounded-lg border border-amber-900 border-t-4 border-t-amber-600 bg-stone-950 p-5" key={item.id}>
                      <h3 className="font-serif text-xl font-bold text-amber-300">{item.name}</h3>
                      <p className="my-4 flex-1 text-stone-300">{describeBonuses(item.bonuses).join(' · ')}</p>
                      <button className="action-link disabled:opacity-50" type="button"
                        disabled={busy || !owned || alreadyOwned || playerGold < item.price}
                        onClick={() => buy(item)}>{alreadyOwned ? 'Already owned' : `Buy for ${item.price} gold`}</button>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
        <WeaponCatalog />
      </main>
    </>
  )
}

export default Shop
