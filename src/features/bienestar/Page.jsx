import { useState } from 'react'
import { CalendarDays, House } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import ActivityCalendar from './ActivityCalendar'
import { currentMonth, demoActivities, scheduledActivities } from './activities'

export default function WellbeingPage() {
  const [showDemo, setShowDemo] = useState(false)
  const activities = showDemo ? demoActivities(currentMonth()) : scheduledActivities

  return (
    <div className="content narrow">
      <PageHeading title="Bienestar Universitario" subtitle={`Sede Mocoa · Período académico ${student.period}`}
        action={scheduledActivities.length === 0 && <button type="button" className="button outline"
          onClick={() => setShowDemo(!showDemo)}>{showDemo ? 'Cerrar demostración' : 'Ver calendario de ejemplo'}</button>} />
      {activities.length ? <>
        {showDemo && <p className="notice mb-4">Calendario de demostración con actividades ficticias.</p>}
        <ActivityCalendar activities={activities} />
      </> : <Card className="px-4 py-8 text-center sm:py-12">
        <span className="placeholder-icon"><CalendarDays size={32} aria-hidden="true" /></span>
        <h2 className="mt-3">Aún no hay actividades programadas</h2>
        <p className="muted mx-auto mt-2 max-w-md">La sede Mocoa aún no tiene actividades publicadas para el período {student.period}.
          Consulta nuevamente más adelante para conocer la programación.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link className="button" to="/"><House size={17} aria-hidden="true" /> Volver al inicio</Link>
        </div>
      </Card>}
    </div>
  )
}
