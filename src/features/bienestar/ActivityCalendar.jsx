import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '../../shared/ui'
import { currentMonth, dateKey, moveMonth } from './activities'

const monthTitle = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const fullDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'full', timeZone: 'UTC' })
const weekdays = [['Lun', 'Lunes'], ['Mar', 'Martes'], ['Mié', 'Miércoles'], ['Jue', 'Jueves'],
  ['Vie', 'Viernes'], ['Sáb', 'Sábado'], ['Dom', 'Domingo']]

export default function ActivityCalendar({ activities }) {
  const [month, setMonth] = useState(currentMonth)
  const [selected, setSelected] = useState(null)
  const monthKey = dateKey(month).slice(0, 7)
  const monthActivities = activities.filter(activity => activity.date.startsWith(monthKey))
  const firstDay = (month.getUTCDay() + 6) % 7
  const lastDay = new Date(moveMonth(month, 1).getTime() - 1).getUTCDate()
  const visibleActivities = selected ? monthActivities.filter(activity => activity.date === selected) : monthActivities
  const navigate = nextMonth => {
    setMonth(nextMonth)
    setSelected(null)
  }

  return (
    <Card className="p-3 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 aria-live="polite" className="text-lg font-bold capitalize text-[var(--brand)]">{monthTitle.format(month)}</h3>
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className="icon-button" aria-label="Mes anterior" onClick={() => navigate(moveMonth(month, -1))}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="button outline" onClick={() => navigate(currentMonth())}>Mes actual</button>
          <button type="button" className="icon-button" aria-label="Mes siguiente" onClick={() => navigate(moveMonth(month, 1))}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center sm:gap-2" aria-label="Días del mes" role="group">
        {weekdays.map(([short, label]) => <span key={short} className="muted text-sm font-semibold" aria-label={label}>{short}</span>)}
        {Array.from({ length: firstDay }, (_, index) => <span key={`offset-${index}`} aria-hidden="true" />)}
        {Array.from({ length: lastDay }, (_, index) => {
          const day = index + 1
          const key = `${monthKey}-${String(day).padStart(2, '0')}`
          const count = monthActivities.filter(activity => activity.date === key).length
          const dayStyle = 'grid min-h-10 place-content-center rounded-md border border-[var(--border)] sm:min-h-14'
          return count ? <button key={day} type="button" aria-pressed={selected === key}
            aria-label={`${fullDate.format(new Date(key))}, ${count} ${count === 1 ? 'actividad' : 'actividades'}`}
            className={`${dayStyle} border-[var(--brand)] bg-[var(--subtle)] font-bold text-[var(--brand)] hover:underline aria-pressed:ring-2 aria-pressed:ring-[var(--brand)]`}
            onClick={() => setSelected(previous => previous === key ? null : key)}>
            {day}<span className="mx-auto h-1.5 w-1.5 rounded-full bg-[var(--brand)]" aria-hidden="true" />
          </button> : <span key={day} className={`${dayStyle} muted`}>{day}</span>
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold" aria-live="polite">
          {selected ? `Actividades del ${fullDate.format(new Date(selected))}` : 'Actividades del mes'}
        </h3>
        {selected && <button type="button" className="button outline" onClick={() => setSelected(null)}>Ver todo el mes</button>}
      </div>
      {visibleActivities.length ? <ul className="mt-2 space-y-2">
        {[...visibleActivities].sort((a, b) => a.date.localeCompare(b.date)).map(activity => (
          <li key={activity.id} className="rounded-lg border border-[var(--border)]">
            <details className="p-3" open={Boolean(selected) || undefined}>
              <summary className="font-semibold text-[var(--brand)]">{activity.name}
                {' · '}<time dateTime={activity.date}>{fullDate.format(new Date(activity.date))}</time>
              </summary>
              <div className="mt-2 space-y-1">
                {activity.description && <p>{activity.description}</p>}
                {activity.time && <p><strong>Horario</strong> {activity.time}</p>}
                {activity.place && <p><strong>Lugar</strong> {activity.place}</p>}
              </div>
            </details>
          </li>
        ))}
      </ul> : <p className="muted mt-2" role="status">Este mes no tiene actividades programadas.</p>}
    </Card>
  )
}
