import { useNavigate } from 'react-router-dom'
import GladiatorForm from '../components/GladiatorForm.jsx'
import Header from '../components/Header.jsx'

function CreateGladiator({ onAdd }) {
  const navigate = useNavigate()

  async function handleAdd(gladiator) {
    await onAdd(gladiator)
    navigate('/hub')
  }

  return (
    <>
      <Header
        title="Create Your Gladiator"
        subtitle="Choose a name and fighting style before entering the arena."
      />

      <main className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2">
        <GladiatorForm onAdd={handleAdd} />

        <section
          className="rounded-xl border border-amber-900 bg-stone-900/90 p-5 shadow-xl sm:p-6"
          aria-labelledby="stats-heading"
        >
          <h2
            className="border-b border-amber-800 pb-3 font-serif text-2xl font-bold text-amber-300"
            id="stats-heading"
          >
Fighting Styles
          </h2>
          <p className="mt-5 text-sm leading-6 text-stone-300">
            Balanced offers even stats. Heavy favors attack and defense, while Agile
            favors accuracy and evasion. New gladiators enter with starter equipment. See their full stats in the Hub.
          </p>
        </section>
      </main>
    </>
  )
}

export default CreateGladiator
