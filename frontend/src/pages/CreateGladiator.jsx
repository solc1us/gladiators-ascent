import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GladiatorForm from '../components/GladiatorForm.jsx'
import Header from '../components/Header.jsx'
import { formatStat, statLabels } from '../services/equipmentDisplay.js'
import { getCharacterOptions } from '../services/gladiatorApi.js'
import { useResource } from '../services/useResource.js'

function CreateGladiator({ onAdd }) {
  const navigate = useNavigate()
  const { data: options, loading, error } = useResource(getCharacterOptions)
  const [selectedStyle, setSelectedStyle] = useState('')
  const style = options && (selectedStyle || Object.keys(options.styles)[0])
  const stats = style ? options.styles[style] : null

  async function handleAdd(gladiator) {
    await onAdd(gladiator)
    navigate('/hub')
  }

  return (
    <>
      <Header
        title="Create Your Gladiator"
        subtitle="Write your own character or generate a draft before entering the arena."
      />

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          {loading && <p role="status">Loading character options…</p>}
          {error && <p role="alert" className="text-red-300">{error}</p>}
          {options && <GladiatorForm options={options} onSave={handleAdd} onStyleChange={setSelectedStyle} />}
        </div>
        {stats && (
          <section className="panel" aria-labelledby="stats-heading">
            <h2 className="section-heading" id="stats-heading">Fighting Style Preview</h2>
            <p className="mb-4 text-sm text-stone-300">{style} base statistics before equipment bonuses.</p>
            <dl className="grid grid-cols-2 gap-3">
              {Object.entries(stats).map(([key, value]) => (
                <div className="rounded-md bg-stone-950 p-2" key={key}>
                  <dt className="text-sm text-stone-300">{statLabels[key]}</dt>
                  <dd className="font-bold text-amber-300">{formatStat(key, value)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </main>
    </>
  )
}

export default CreateGladiator
