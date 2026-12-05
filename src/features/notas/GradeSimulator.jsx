import { useRef, useState } from 'react'
import { Calculator, RotateCcw, X } from 'lucide-react'
import { Badge } from '../../shared/ui'
import { assessments, calculateProjection, gradeText, maximumGrade, minimumGrade } from './grades'

export default function GradeSimulator({ subjects }) {
  const dialog = useRef(null)
  const [code, setCode] = useState(subjects[0]?.code)
  const [drafts, setDrafts] = useState({})
  const subject = subjects.find(item => item.code === code) ?? subjects[0]
  const result = subject && calculateProjection(subject.partials, drafts)
  const target = subject && calculateProjection(subject.partials, {}).required

  return (
    <>
      <button type="button" className="button outline" disabled={!subject} onClick={() => dialog.current.showModal()}>
        <Calculator size={18} aria-hidden="true" /> Simular calificaciones
      </button>
      <dialog ref={dialog} className="modal-dialog surface" aria-labelledby="simulation-title" onClose={() => setDrafts({})}>
        {subject && <div className="space-y-4 p-4 sm:p-6">
          <header className="flex items-start justify-between gap-2">
            <h2 id="simulation-title">Simulador de calificaciones</h2>
            <button type="button" className="icon-button" aria-label="Cerrar simulador" onClick={() => dialog.current.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <p>Esta simulación es informativa y no modifica tus calificaciones oficiales.</p>
          <p className="notice">Ponderaciones de ejemplo y nota aprobatoria de {gradeText(minimumGrade)}.</p>
          <label className="block font-semibold">
            Asignatura
            <select autoFocus className="field mt-1" value={subject.code} onChange={event => {
              setCode(event.target.value)
              setDrafts({})
            }}>
              {subjects.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            {assessments.map(({ name, weight }, index) => {
              const invalid = result.invalid.includes(index)
              return <div className="min-w-0" key={name}>
                {subject.partials[index] === null ? <>
                  <label className="block font-semibold">{name} ({weight} %)
                    <input className="field mt-1" inputMode="decimal" value={drafts[index] ?? ''} placeholder="Pendiente"
                      aria-invalid={invalid} aria-describedby={invalid ? 'simulation-range' : undefined}
                      onChange={event => setDrafts({ ...drafts, [index]: event.target.value.trim() })} />
                  </label>
                </> : <><strong>{name} ({weight} %)</strong><p>{gradeText(subject.partials[index])} · Registrada en la demo</p></>}
              </div>
            })}
          </div>
          <div role="status" className="space-y-1 rounded-lg bg-[var(--subtle)] p-3">
            {result.invalid.length > 0 ? <p id="simulation-range">
              Ingresa una nota entre 0 y {maximumGrade}, con hasta dos decimales.
            </p> : <>
              {result.projected === null ? <p>Completa las evaluaciones pendientes para ver la nota proyectada.</p>
                : <p>Nota proyectada <strong>{gradeText(result.projected)}</strong></p>}
              {target !== null && <p>Nota mínima para aprobar <strong>{gradeText(target)}</strong>
                {subject.partials.filter(grade => grade === null).length > 1 && ' en cada pendiente si obtienes la misma nota'}</p>}
              <Badge tone={result.possible ? 'success' : 'danger'}>
                {result.possible ? 'Es posible aprobar' : 'No es posible aprobar con estas notas'}
              </Badge>
            </>}
          </div>
          <button type="button" className="button outline" onClick={() => setDrafts({})} disabled={!Object.keys(drafts).length}>
            <RotateCcw size={16} aria-hidden="true" /> Restablecer
          </button>
        </div>}
      </dialog>
    </>
  )
}
