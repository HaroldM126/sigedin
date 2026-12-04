import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { requirements, requirementProgress } from './data'

export default function RequirementsPage() {
  const { approved, total } = requirementProgress
  return (
    <div className="content narrow">
      <PageHeading title="Requisitos de matrícula" subtitle={`${student.program} · ${student.period} · ${student.semester}`} />
      <Card className="approved p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>{approved} de {total} documentos obligatorios aprobados</strong>
          <Badge tone={approved === total ? 'success' : 'neutral'}>{approved === total ? 'Aprobado' : 'Pendiente'}</Badge>
        </div>
        <progress className="mt-2 block w-full" aria-label="Documentos obligatorios aprobados" value={approved} max={total} />
      </Card>
      <p className="notice my-4">El plazo de carga de documentos terminó para el periodo {student.period}.</p>
      <div className="grid gap-3">
        {requirements.map(item => (
          <Card key={item.title} className={`p-4 ${item.approved ? 'approved' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">{item.title}</h3>
              <Badge tone={item.approved ? 'success' : 'neutral'}>{item.approved ? 'Aprobado' : 'Sin cargar'}</Badge>
            </div>
            <p className="muted mt-1">{item.description}</p>
          </Card>
        ))}
      </div>
      <button type="button" className="button mt-4 w-full" disabled>Revisión completada</button>
    </div>
  )
}
