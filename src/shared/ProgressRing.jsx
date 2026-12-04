export function ProgressRing({ value, total, label }) {
  const percent = total > 0 ? Math.round(value / total * 100) : 0
  return (
    <span className="progress-ring" style={{ '--progress': `${percent}%` }}
      role="img" aria-label={`${label}: ${percent}%`}>
      <strong aria-hidden="true">{percent}%</strong>
    </span>
  )
}
