import { useState } from 'react'
import { CalendarDays, Download } from 'lucide-react'
import { Badge, Card } from '../../shared/ui'
import { ProgressCard } from '../../shared/ProgressCard'
import { planProgress } from '../plan/data'
import { requirementProgress } from '../requisitos/data'
import { downloadSchedule } from './download'
import { student } from '../../shared/student'
import { classes, days, slots } from './schedule'

export default function HomePage() {
  const [day, setDay] = useState('all')
  const [downloadState, setDownloadState] = useState('idle')

  async function handleDownload() {
    setDownloadState('loading')
    try {
      await downloadSchedule(student.period)
      setDownloadState('idle')
    } catch {
      setDownloadState('error')
    }
  }

  const visibleDays = days.map((label, index) => ({ label, index }))
    .filter(item => day === 'all' || item.index === Number(day))

  return (
    <div className="home-page content">
      <Card className="welcome">
        <div><h2>Hola, {student.firstName}</h2>
          <p className="muted">{student.program} · {student.semester} · Grupo {student.group}</p></div>
        <Badge tone="success">{student.status}</Badge>
      </Card>
      <section className="kpi-grid" aria-label="Indicadores académicos">
        <ProgressCard title="Avance de plan de estudios" to="/plan-de-estudios" tone="plan"
          value={planProgress.earned} total={planProgress.credits}
          label={`${planProgress.earned} de ${planProgress.credits} créditos`} />
        <ProgressCard title="Requisitos aprobados" to="/requisitos" tone="requirements"
          value={requirementProgress.approved} total={requirementProgress.total}
          label={`${requirementProgress.approved} de ${requirementProgress.total} obligatorios`} />
      </section>
      <div className="schedule-heading">
        <h2 className="flex items-center gap-2"><CalendarDays size={20} /> Horario de clases</h2>
        <div className="flex items-center gap-3">
          <Badge>{student.period}</Badge>
          <button className="button outline" type="button" onClick={handleDownload} disabled={downloadState === 'loading'}>
            <Download size={16} aria-hidden="true" /> {downloadState === 'loading' ? 'Preparando PDF…' : 'Descargar PDF'}
          </button>
        </div>
      </div>
      {downloadState === 'error' && <p className="notice mb-3" role="alert">No se pudo descargar el PDF. Inténtalo de nuevo.</p>}
      <fieldset className="day-picker">
        <legend className="sr-only">Día del horario</legend>
        {['Toda la semana', ...days].map((label, index) => {
          const value = index === 0 ? 'all' : String(index - 1)
          return (
            <label key={label}>
              <input className="sr-only" type="radio" name="schedule-day" value={value}
                checked={day === value} onChange={() => setDay(value)} />
              <span>{label}</span>
            </label>
          )
        })}
      </fieldset>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Horario semanal">
        <table className="schedule">
          <thead><tr><th scope="col">Hora</th>{visibleDays.map(({ label }) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>
            {slots.map((time, slot) => (
              <tr key={time}>
                <th scope="row">{time}</th>
                {visibleDays.map(({ index }) => {
                  const lesson = classes.find(item => item.day === index && item.slot <= slot && item.slot + item.duration > slot)
                  if (lesson && lesson.slot !== slot) return null
                  return lesson ? (
                    <td key={index} rowSpan={lesson.duration} className={`lesson lesson-${index % 3}`}>
                      <strong>{lesson.name}</strong><span>{lesson.teacher} · {lesson.room}</span>
                    </td>
                  ) : <td key={index} />
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted mt-2 text-sm">Las horas consecutivas de una asignatura aparecen en una sola celda.</p>
    </div>
  )
}
