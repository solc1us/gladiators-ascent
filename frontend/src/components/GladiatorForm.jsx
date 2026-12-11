import { useState } from 'react'
import { errorMessage, generateGladiator } from '../services/gladiatorApi.js'

const inputClass = 'mt-2 w-full rounded-md border border-amber-800 bg-stone-950 px-3 py-2 text-amber-50 focus:border-amber-400'
const descriptionRange = { min: 10, max: 1000 }

function formValues(character, defaultStyle) {
  return {
    name: character?.name ?? '',
    epithet: character?.epithet ?? '',
    age: character?.age == null ? '' : String(character.age),
    origin: character?.origin ?? '',
    style: character?.style ?? defaultStyle,
    temperament: character?.temperament ?? '',
    motivation: character?.motivation ?? '',
    backstory: character?.backstory ?? '',
  }
}

function identityPayload(values, original) {
  return Object.fromEntries(Object.entries(values).flatMap(([field, raw]) => {
    const text = raw.trim()
    if (original && text === original[field].trim()) return []
    if (!original && !text && field !== 'name') return []
    const value = field === 'age' && text ? Number(text) : text || null
    return [[field, value]]
  }))
}

function GladiatorForm({ options, initialGladiator, onSave, onCancel, onStyleChange }) {
  const { styles, temperaments, textLimits, ageRange } = options
  const defaultStyle = Object.keys(styles)[0]
  const editing = Boolean(initialGladiator)
  const [values, setValues] = useState(() => formValues(initialGladiator, defaultStyle))
  const [description, setDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const descriptionLength = Array.from(description.trim()).length

  function changeField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (name === 'style') onStyleChange?.(value)
  }

  async function generate() {
    if (generating || saving || descriptionLength < descriptionRange.min || descriptionLength > descriptionRange.max) return
    setGenerating(true)
    setGenerationError('')
    setNotice('')
    try {
      const { draft, usedFallback } = await generateGladiator(description.trim())
      setValues(formValues(draft, defaultStyle))
      onStyleChange?.(draft.style)
      setNotice(usedFallback
        ? 'Draft loaded with some default values. These are suggestions—review or edit them before creating your gladiator.'
        : 'Draft loaded. These are suggestions—review or edit them before creating your gladiator.')
    } catch (requestError) {
      setGenerationError(errorMessage(requestError, 'Could not generate a character. You can continue manually.'))
    } finally {
      setGenerating(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (generating || saving) return
    setError('')
    setSaving(true)
    const original = editing ? formValues(initialGladiator, defaultStyle) : null
    try {
      await onSave(identityPayload(values, original))
    } catch (requestError) {
      setError(errorMessage(requestError, editing ? 'Failed to update gladiator.' : 'Failed to create gladiator.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="panel space-y-5" onSubmit={submit}>
      {!editing && (
        <section className="space-y-3 rounded-lg border border-amber-900 bg-stone-950/60 p-4">
          <h2 className="font-serif text-xl font-bold text-amber-300">AI Character Generator</h2>
          <p className="text-sm text-stone-300">Optional: Describe a fictional character to get a draft. Do not include private information.</p>
          <label className="block">
            Character description
            <textarea rows={4} value={description} onChange={(event) => setDescription(event.target.value)}
              className={inputClass} maxLength={descriptionRange.max} aria-describedby="character-description-count" disabled={generating || saving} />
          </label>
          <p id="character-description-count" className="text-sm text-stone-400">{descriptionLength} / {descriptionRange.max} characters (minimum {descriptionRange.min})</p>
          <button className="action-link disabled:opacity-50" type="button" onClick={generate}
            disabled={generating || saving || descriptionLength < descriptionRange.min || descriptionLength > descriptionRange.max}>
            {generating ? 'Generating character…' : 'Generate Character'}
          </button>
          {generating && <p role="status" className="text-sm text-stone-300">Generating a draft. Nothing is saved yet.</p>}
          {generationError && <p role="alert" className="text-sm text-red-300">{generationError}</p>}
          {notice && <p role="status" className="text-sm text-amber-200">{notice}</p>}
        </section>
      )}

      <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2" disabled={generating || saving}>
        <legend className="mb-4 font-serif text-2xl font-bold text-amber-300">{editing ? 'Edit Gladiator Identity' : 'Gladiator Identity'}</legend>
        {[
          ['name', 'Name'], ['epithet', 'Epithet'], ['origin', 'Origin'], ['motivation', 'Motivation'],
        ].map(([name, label]) => (
          <label key={name} className={name === 'motivation' ? 'sm:col-span-2' : undefined}>
            {label}
            <input className={inputClass} name={name} value={values[name]} onChange={changeField}
              required={name === 'name'} minLength={textLimits[name].min} maxLength={textLimits[name].max} />
          </label>
        ))}
        <label>
          Age
          <input className={inputClass} type="number" name="age" min={ageRange.min} max={ageRange.max} step={1} value={values.age} onChange={changeField} />
        </label>
        <label>
          Fighting Style
          <select className={inputClass} name="style" value={values.style} onChange={changeField} required>
            {Object.keys(styles).map((style) => <option key={style}>{style}</option>)}
          </select>
        </label>
        <label>
          Temperament
          <select className={inputClass} name="temperament" value={values.temperament} onChange={changeField}>
            <option value="">Not specified</option>
            {temperaments.map((temperament) => <option key={temperament}>{temperament}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">
          Backstory
          <textarea className={inputClass} name="backstory" rows={4} value={values.backstory} onChange={changeField} maxLength={textLimits.backstory.max} />
        </label>
      </fieldset>
      {error && <p className="text-sm font-bold text-red-300" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="action-link disabled:opacity-50" type="submit" disabled={generating || saving}>
          {saving ? (editing ? 'Saving…' : 'Creating…') : (editing ? 'Save Changes' : 'Enter the Arena')}
        </button>
        {onCancel && <button className="rounded-md border border-stone-600 px-4 py-2" type="button" onClick={onCancel} disabled={saving}>Cancel</button>}
      </div>
    </form>
  )
}

export default GladiatorForm
