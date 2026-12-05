import { useState } from 'react'
import { RotateCcw, Search, Users } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { availabilityLabels, colombianDate, getCourseStatus, getDemoCourses, normalizeSearch, registrationLabels } from './courses'

const emptyFilters = { query: '', campus: '', type: '', availability: '', registration: '' }
const availabilityTone = { available: 'success', limited: 'warning', full: 'danger' }
const registrationTone = { open: 'success', closed: 'neutral', upcoming: 'info' }
const shortDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: 'UTC' })

function CourseCard({ course }) {
  return (
    <Card className="flex min-w-0 flex-col gap-3 p-4">
      <header>
        <p className="muted text-sm">{course.campus} · {course.type}</p>
        <h3 className="text-lg font-bold text-[var(--brand)]">{course.name}</h3>
      </header>
      <div className="flex flex-wrap gap-2">
        <Badge tone={availabilityTone[course.availability]}><Users size={15} aria-hidden="true" />{availabilityLabels[course.availability]}</Badge>
        <Badge tone={registrationTone[course.registration]}>{registrationLabels[course.registration]}</Badge>
      </div>
      <div className="mt-auto">
        <div className="flex justify-between gap-2 font-semibold"><span>Ocupación</span><span>{course.percent} %</span></div>
        <progress className="block w-full" aria-label={`Ocupación de ${course.name}`}
          value={course.occupied} max={course.total} />
      </div>
      <dl className="grid grid-cols-3 gap-2 rounded-lg bg-[var(--subtle)] p-2 text-center">
        {[['Totales', course.total], ['Ocupados', course.occupied], ['Disponibles', course.available]].map(([label, value]) =>
          <div key={label}><dt className="muted text-sm">{label}</dt><dd className="text-lg font-bold">{value}</dd></div>)}
      </dl>
      <p className="muted text-sm">Inscripción del <time dateTime={course.opens}>{shortDate.format(new Date(course.opens))}</time>
        {' al '}<time dateTime={course.closes}>{shortDate.format(new Date(course.closes))}</time></p>
    </Card>
  )
}

export default function CoursesPage() {
  const [filters, setFilters] = useState(emptyFilters)
  const [demoCourses] = useState(() => getDemoCourses(colombianDate()))
  const today = colombianDate()
  const courses = demoCourses.map(course => getCourseStatus(course, today))
  const campuses = [...new Set(courses.map(course => course.campus))].sort()
  const types = [...new Set(courses.map(course => course.type))].sort()
  const selectFilters = [
    ['campus', 'Sede', campuses.map(value => [value, value])],
    ['type', 'Tipo de curso', types.map(value => [value, value])],
    ['availability', 'Disponibilidad de cupos', Object.entries(availabilityLabels)],
    ['registration', 'Estado de inscripción', Object.entries(registrationLabels)],
  ]
  const results = courses.filter(course =>
    normalizeSearch(course.name).includes(normalizeSearch(filters.query)) &&
    selectFilters.every(([key]) => !filters[key] || course[key] === filters[key]))
  const setFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }))

  return (
    <div className="content">
      <PageHeading title="Cursos requisito para grado" subtitle="Consulta la oferta de demostración por sede, cupos y fechas de inscripción." />
      <Card className="mb-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <label className="font-semibold sm:col-span-2 xl:col-span-4">Nombre del curso
            <span className="relative mt-1 block">
              <Search size={17} className="muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input type="search" className="field field-search" placeholder="Buscar por nombre" value={filters.query}
                onChange={event => setFilter('query', event.target.value)} />
            </span>
          </label>
          {selectFilters.map(([key, label, options]) => <label className="min-w-0 font-semibold" key={key}>{label}
            <select className="field mt-1" value={filters[key]} onChange={event => setFilter(key, event.target.value)}>
              <option value="">Todos</option>
              {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>)}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="font-semibold">{results.length} {results.length === 1 ? 'curso encontrado' : 'cursos encontrados'}</p>
          <button type="button" className="button outline" disabled={!Object.values(filters).some(Boolean)} onClick={() => setFilters(emptyFilters)}>
            <RotateCcw size={16} aria-hidden="true" /> Limpiar filtros
          </button>
        </div>
      </Card>
      {results.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {results.map(course => <CourseCard key={course.name} course={course} />)}
      </div> : <Card className="p-6 text-center">
        <h3 className="font-bold">No se encontraron cursos</h3>
        <p className="muted">Ajusta la búsqueda o limpia los filtros para ver toda la oferta.</p>
      </Card>}
    </div>
  )
}
