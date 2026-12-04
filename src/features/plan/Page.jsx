import { useRef, useState } from 'react'
import { Network, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { planProgress as totals, semesters } from './data'
import { ProgressRing } from '../../shared/ProgressRing'
import Bulletin from './Bulletin'

export default function StudyPlanPage() {
  const dialog = useRef(null)
  const [semester, setSemester] = useState('0')
  const metrics = [
    [`${totals.earned} / ${totals.credits}`, 'Créditos aprobados'],
    [totals.credits - totals.earned, 'Créditos en curso'],
    [totals.approved, 'Unidades aprobadas'],
    [totals.units - totals.approved, 'Unidades en curso'],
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
        <div className="p-5">
          <PageHeading title={<span id="mesh-title">Malla académica</span>} subtitle={`${student.program} · ${student.plan}`}
            action={<button className="icon-button mesh-close" aria-label="Cerrar malla" onClick={() => dialog.current.close()}><X size={21} /></button>} />
          <label className="flex flex-wrap items-center gap-2">Ir al semestre
            <select value={semester} onChange={event => {
              setSemester(event.target.value)
              dialog.current.querySelector(`#mesh-${event.target.value}`).scrollIntoView({ block: 'nearest', inline: 'start' })
            }}>
              {semesters.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}
            </select>
          </label>
          <div className="mesh-grid mt-4" tabIndex={0} role="region" aria-label="Semestres de la malla">
            {semesters.map((item, index) => <section id={`mesh-${index}`} key={item.name}>
              <h3 className="mb-2 font-bold">{item.name}</h3>
              <Card className="approved p-3">{item.units[0].name}</Card>
            </section>)}
          </div>
        </div>
      </dialog>
    </div>
  )
}
