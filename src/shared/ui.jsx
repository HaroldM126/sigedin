import { Link } from 'react-router-dom'

export function Card({ className = '', children }) {
  return <section className={`surface rounded-xl border ${className}`}>{children}</section>
}

export function Badge({ children, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

export function PageHeading({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><h2>{title}</h2>{subtitle && <p className="muted">{subtitle}</p>}</div>
      {action}
    </div>
  )
}

export function Placeholder({ icon: Icon, title, children }) {
  return (
    <div className="grid min-h-[calc(100dvh-64px)] place-items-center p-6">
      <div className="max-w-md text-center">
        <span className="placeholder-icon"><Icon size={35} aria-hidden="true" /></span>
        <h2 className="mt-4">{title}</h2>
        <p className="muted mb-5 mt-2">{children}</p>
        <Link className="button" to="/">Volver al inicio</Link>
      </div>
    </div>
  )
}
