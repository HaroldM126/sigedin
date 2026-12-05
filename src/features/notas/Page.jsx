import { useState } from 'react'
import { CircleCheck, CircleX, Clock, Download } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { academicLabels, accumulatedGrade, assessments, gradeText, periods, subjects } from './grades'
import { downloadBulletin } from './download'
import GradeSimulator from './GradeSimulator'

const statuses = {
  current: { icon: Clock, tone: 'info', description: 'La asignatura está en curso y su resultado puede cambiar.' },
  approved: { icon: CircleCheck, tone: 'success', description: 'El boletín registra la asignatura como aprobada.' },
  failed: { icon: CircleX, tone: 'danger', description: 'El boletín registra la asignatura como reprobada.' },
}

function GradeStatus({ status }) {
  const { icon: Icon, tone } = statuses[status]
  return <Badge tone={tone}><Icon size={15} aria-hidden="true" />{academicLabels[status]}</Badge>
}

export default function GradesPage() {
  const [period, setPeriod] = useState(periods[0])
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const periodSubjects = subjects.filter(subject => subject.period === period)
  const currentSubjects = periodSubjects.filter(subject => subject.status === 'current')

  async function handleDownload() {
    setDownloading(true)
    setDownloadError('')
    try {
      await downloadBulletin(period, periodSubjects)
    } catch {
      setDownloadError('No se pudo generar el boletín. Intenta descargarlo nuevamente.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="content">
      <PageHeading title="Calificaciones por período" subtitle="Consulta tus resultados y descarga el boletín de demostración." />
      <Card className="mb-4 flex flex-wrap items-end justify-between gap-3 p-4">
        <label className="grid gap-1 font-semibold">Período académico
          <select value={period} onChange={event => setPeriod(event.target.value)}>
            {periods.map(item => <option key={item}>{item}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <GradeSimulator key={period} subjects={currentSubjects} />
          <button type="button" className="button" disabled={downloading} onClick={handleDownload}>
            <Download size={18} aria-hidden="true" /> {downloading ? 'Generando boletín…' : 'Descargar boletín'}
          </button>
        </div>
      </Card>
      {downloadError && <p role="alert" className="notice mb-3">{downloadError}</p>}
      <p className="muted mb-2 text-sm">Los parciales y sus ponderaciones son de ejemplo. El acumulado suma los aportes de las evaluaciones registradas.</p>
      <div className="surface table-scroll" role="region" aria-label="Tabla de calificaciones" tabIndex={0}>
        <table className="bulletin min-w-[720px]" aria-label={`Calificaciones del período ${period}`}>
          <thead><tr>
            <th scope="col">Asignatura</th>
            {assessments.map(({ name, weight }) => <th key={name} scope="col">{name}<small>{weight} %</small></th>)}
            <th scope="col">Resultado</th><th scope="col">Estado</th>
          </tr></thead>
          <tbody>
            {periodSubjects.map(subject => <tr key={subject.code}>
              <th scope="row">{subject.name}<small className="muted">{subject.code}</small></th>
              {subject.partials.map((grade, index) => <td key={assessments[index].name}>
                {grade !== null ? gradeText(grade) : <span className="muted text-sm">
                  {subject.status === 'current' ? 'Pendiente' : 'Sin registro'}
                </span>}
              </td>)}
              <td>
                {subject.grade !== null ? <><strong>{subject.grade}</strong><small>Definitiva</small></>
                  : <><strong>{subject.partials.some(grade => grade !== null) ? gradeText(accumulatedGrade(subject.partials)) : '—'}</strong>
                    <small>Acumulado parcial</small></>}
              </td>
              <td><GradeStatus status={subject.status} /></td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <Card className="mt-4 p-4">
        <h3 className="mb-2 font-bold">Estados académicos</h3>
        <ul className="grid gap-3 sm:grid-cols-3">
          {Object.entries(statuses).map(([status, { description }]) => <li key={status}>
            <GradeStatus status={status} /><p className="muted mt-1 text-sm">{description}</p>
          </li>)}
        </ul>
      </Card>
    </div>
  )
}
