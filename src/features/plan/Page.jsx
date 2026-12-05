import { useRef, useState } from 'react'
import { Network, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { planProgress as totals, semesters, unitStatuses } from './data'
import { ProgressRing } from '../../shared/ProgressRing'
import Bulletin from './Bulletin'
import MeshConnections, { getMeshRoute } from './MeshConnections'

export default function StudyPlanPage() {
  const dialog = useRef(null)
  const mesh = useRef(null)
  const columns = useRef([])
  const [semester, setSemester] = useState('0')
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState(null)
  const { before, after } = getMeshRoute(selected)
  function navigateToSemester(event) {
    const value = event.target.value
    setSemester(value)
    const container = mesh.current
    const column = columns.current[Number(value)]
    const left = container.scrollLeft + column.getBoundingClientRect().left
      - container.getBoundingClientRect().left - container.clientLeft
    container.scrollTo({
      left,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  const metrics = [
    [`${totals.earned} / ${totals.credits}`, 'Créditos aprobados'],
    [totals.currentCredits, 'Créditos en curso'],
    [totals.approved, 'Unidades aprobadas'],
    [totals.currentUnits, 'Unidades en curso'],
  ]

  return (
    <div className="content plan-page">
      <PageHeading title={student.program} subtitle={`Plan de estudios ${student.plan}`}
        action={<button className="button outline" onClick={() => dialog.current.showModal()}><Network size={18} /> Malla académica</button>} />
      <Card className="plan-summary p-5">
        <div className="plan-metrics">
          <div className="text-center">
            <ProgressRing value={totals.earned} total={totals.credits} label="Avance del plan" />
            <strong>Avance del plan</strong>
          </div>
          <dl>{metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
        <progress className="mt-4 block w-full" value={totals.earned} max={totals.credits} aria-label="Avance en créditos" />
      </Card>
      <div className="mt-5 grid gap-3">
        {semesters.map(item => <Bulletin key={item.name} semester={item} />)}
      </div>
      <dialog ref={dialog} className="mesh-dialog surface" aria-labelledby="mesh-title"
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close() }}>
        <div className="mesh-content p-5">
          <PageHeading title={<span id="mesh-title">Malla académica</span>} subtitle={`${student.program} · ${student.plan}`}
            action={<button className="icon-button mesh-close" aria-label="Cerrar malla" onClick={() => dialog.current.close()}><X size={21} /></button>} />
          <label className="mesh-navigation flex flex-wrap items-center gap-2">Ir al semestre
            <select value={semester} onChange={navigateToSemester} aria-controls="mesh-semesters">
              {semesters.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
            </select>
          </label>
          <p id="mesh-help" className="muted text-sm mt-2">Presiona una materia para ver prerequisitos y materias que abre</p>
          <div className="mesh-filters mt-2" role="group" aria-label="Resaltar materias por estado">
            {Object.entries(unitStatuses).map(([status, label]) => (
              <button key={status} type="button" data-status={status} aria-pressed={filter === status}
                aria-controls="mesh-semesters" onClick={() => {
                  setSelected(null)
                  setFilter(filter === status ? null : status)
                }}>
                {label}
              </button>
            ))}
          </div>
          <div ref={mesh} id="mesh-semesters" className="mesh-grid mt-4" tabIndex={0} role="region" aria-label="Semestres de la malla" aria-describedby="mesh-help">
            {semesters.map((item, index) => <section ref={element => { columns.current[index] = element }} id={`mesh-${index}`} key={item.name}>
              <h3 className="mb-2 font-bold">{item.name}</h3>
              <ul className="grid gap-2">
                {item.units.map(unit => {
                  const isSelected = selected === unit.code
                  const relation = before.has(unit.code) ? 'Prerrequisito' : after.has(unit.code) ? 'Materia que abre' : null
                  const highlighted = isSelected || Boolean(relation) || filter === unit.status
                  return (
                    <li key={unit.code}>
                      <button type="button" data-unit={unit.code} data-status={unit.status}
                        data-highlighted={highlighted} data-muted={Boolean(selected || filter) && !highlighted}
                        className="mesh-unit rounded-lg border p-3" aria-pressed={isSelected}
                        onClick={() => {
                          setFilter(null)
                          setSelected(isSelected ? null : unit.code)
                        }}>
                        <strong className="block break-words">{unit.name}</strong>
                        <span className="muted my-1 block text-sm">
                          {unit.credits} {unit.credits === 1 ? 'crédito' : 'créditos'}
                          {unit.grade !== null && ` · Nota ${unit.grade}`}
                        </span>
                        <span className="block text-sm font-semibold">{unitStatuses[unit.status]}</span>
                        {relation && <span className="block text-sm">{relation}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>)}
            <MeshConnections mesh={mesh} selected={selected} before={before} after={after} filter={filter} />
          </div>
        </div>
      </dialog>
    </div>
  )
}
