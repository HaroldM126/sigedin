import { ChevronDown } from 'lucide-react'
import { Badge } from '../../shared/ui'
import { unitStatuses } from './data'

export default function Bulletin({ semester }) {
  return (
    <details className="semester surface">
      <summary>
        <strong>{semester.name}</strong>
        {semester.units.length === semester.approved && <Badge tone="success">Completo</Badge>}
        <span className="semester-totals muted">
          {semester.approved} de {semester.units.length} unidades · {semester.earned} de {semester.credits} créditos
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <table className="bulletin" aria-label={`Boletín del ${semester.name.toLowerCase()}`}>
        <thead><tr><th scope="col">Unidad de formación</th><th scope="col" aria-label="Créditos">Créd.</th><th scope="col">Nota</th><th scope="col">Estado</th></tr></thead>
        <tbody>
          {semester.units.map(unit => (
            <tr key={unit.code}>
              <th scope="row">{unit.name}<small className="muted">{unit.code} · {unit.period}</small></th>
              <td>{unit.credits}</td>
              <td>{unit.grade ?? '—'}</td>
              <td><Badge tone={unit.status === 'approved' ? 'success' : unit.status}>{unitStatuses[unit.status]}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
