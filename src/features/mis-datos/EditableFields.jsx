import { useEffect, useRef, useState } from 'react'
import { Pencil } from 'lucide-react'
import { Badge, Card } from '../../shared/ui'

export default function EditableFields({ title, fields, values, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({})
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const editButton = useRef(null)

  useEffect(() => {
    if (!editing && message) editButton.current?.focus()
  }, [editing, message])

  function save(event) {
    event.preventDefault()
    const cleaned = Object.fromEntries(fields.map(field => [field.key, draft[field.key].trim()]))
    const fieldErrors = Object.fromEntries(fields.map(field => [field.key, field.validate(cleaned[field.key])])
      .filter(([, error]) => error))
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      event.currentTarget.elements[Object.keys(fieldErrors)[0]].focus()
      return
    }
    onSave(cleaned)
    setEditing(false)
    setMessage('Cambios guardados para esta visita.')
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2>{title}</h2>
        {!editing && <button ref={editButton} type="button" className="button outline" onClick={() => {
          setDraft(values)
          setMessage('')
          setEditing(true)
        }}>
          <Pencil size={16} aria-hidden="true" /> Editar
        </button>}
      </div>
      {editing ? <form noValidate onSubmit={save}>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ key, label, type = 'text', help, length }) => (
            <div key={key} className="min-w-0">
              <label htmlFor={key} className="font-semibold">{label}</label>
              <input className="field mt-1" id={key} name={key} type={type} value={draft[key]}
                maxLength={length} required autoFocus={key === fields[0].key}
                aria-invalid={Boolean(errors[key])} aria-describedby={`${key}-help${errors[key] ? ` ${key}-error` : ''}`}
                onChange={event => {
                  setDraft({ ...draft, [key]: event.target.value })
                  setErrors({ ...errors, [key]: '' })
                }} />
              <p id={`${key}-help`} className="muted mt-1 text-sm">{help}</p>
              {errors[key] && <p id={`${key}-error`} className="mt-1 font-semibold text-[var(--ink)]">{errors[key]}</p>}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" className="button">Guardar cambios</button>
          <button type="button" className="button outline" onClick={() => {
            setEditing(false)
            setErrors({})
            setMessage('Edición cancelada. Se conservaron los datos anteriores.')
          }}>Cancelar</button>
        </div>
      </form> : <dl className="grid gap-3 sm:grid-cols-2">
        {fields.map(({ key, label, verification }) => <div key={key} className="min-w-0 rounded-lg bg-[var(--subtle)] p-3">
          <dt className="muted text-sm">{label}</dt>
          <dd className="font-semibold [overflow-wrap:anywhere]">{values[key]}</dd>
          {verification && <dd className="mt-1"><Badge tone="warning">{verification}</Badge></dd>}
        </div>)}
      </dl>}
      <p role="status" className="mt-2 text-sm font-semibold">{message}</p>
    </Card>
  )
}
