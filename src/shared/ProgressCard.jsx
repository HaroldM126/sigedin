import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProgressRing } from './ProgressRing'

export function ProgressCard({ title, label, value, total, to, tone }) {
  return (
    <Link to={to} className={`kpi surface kpi-${tone}`}>
      <ProgressRing value={value} total={total} label={title} />
      <span><strong>{title}</strong><span className="muted block">{label}</span></span>
      <ChevronRight size={17} aria-hidden="true" />
    </Link>
  )
}
