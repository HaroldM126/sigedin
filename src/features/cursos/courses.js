export const availabilityLabels = {
  available: 'Disponible',
  limited: 'Últimos cupos',
  full: 'Sin cupos',
}

export const registrationLabels = {
  open: 'Inscripciones abiertas',
  closed: 'Inscripciones cerradas',
  upcoming: 'Próximamente',
}

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function colombianDate(date = new Date()) {
  const parts = Object.fromEntries(dateFormat.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function getDemoCourses(today) {
  const dateAt = days => {
    const date = new Date(`${today}T12:00:00Z`)
    date.setUTCDate(date.getUTCDate() + days)
    return date.toISOString().slice(0, 10)
  }
  // La cifra registrada es ocupación. Los cupos libres se calculan a partir del total.
  return [
    ['Inglés para grado', 'Mocoa', 'Idiomas', 30, 17, -5, 12],
    ['Lectura crítica en inglés', 'Sibundoy', 'Idiomas', 25, 22, -4, 7],
    ['Herramientas ofimáticas', 'Mocoa', 'Competencias digitales', 25, 25, -4, 8],
    ['Habilidades comunicativas', 'Puerto Asís', 'Formación complementaria', 35, 12, 6, 16],
    ['Preparación para pruebas Saber TyT', 'Mocoa', 'Formación complementaria', 40, 28, -14, -1],
    ['Competencias digitales para el trabajo', 'Sibundoy', 'Competencias digitales', 20, 19, 3, 11],
  ].map(([name, campus, type, total, occupied, opens, closes]) => ({
    name, campus, type, total, occupied, opens: dateAt(opens), closes: dateAt(closes),
  }))
}

export function getCourseStatus(course, today) {
  const available = course.total - course.occupied
  const percent = course.total ? Math.round(course.occupied / course.total * 100) : 0
  const availability = available === 0 ? 'full' : available <= course.total * 0.2 ? 'limited' : 'available'
  const registration = today < course.opens ? 'upcoming' : today > course.closes ? 'closed' : 'open'
  return { ...course, available, percent, availability, registration }
}

export const normalizeSearch = value => value.trim().toLocaleLowerCase('es')
  .normalize('NFD').replace(/\p{Diacritic}/gu, '')
