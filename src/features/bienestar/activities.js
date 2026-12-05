export const scheduledActivities = []

const calendarDate = new Intl.DateTimeFormat('es-CO', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function currentMonth() {
  const parts = Object.fromEntries(calendarDate.formatToParts().map(({ type, value }) => [type, value]))
  return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, 1))
}

export function moveMonth(month, offset) {
  return new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1))
}

export const dateKey = date => date.toISOString().slice(0, 10)

export function demoActivities(month) {
  const thisMonth = dateKey(month).slice(0, 7)
  const nextMonth = dateKey(moveMonth(month, 1)).slice(0, 7)
  return [
    {
      id: 'demo-bienestar-1', name: 'Pausa activa y movilidad', date: `${thisMonth}-05`,
      time: '10:00 a. m. a 11:00 a. m.', place: 'Zona deportiva · Mocoa',
      description: 'Sesión guiada de estiramientos y movilidad para la comunidad estudiantil.',
    },
    {
      id: 'demo-bienestar-2', name: 'Taller de hábitos de estudio', date: `${thisMonth}-19`,
      time: '2:00 p. m. a 3:30 p. m.', place: 'Biblioteca · Mocoa',
      description: 'Actividades prácticas para organizar el tiempo y preparar las evaluaciones.',
    },
    {
      id: 'demo-bienestar-3', name: 'Encuentro de lectura', date: `${nextMonth}-08`,
      time: '3:00 p. m. a 4:30 p. m.', place: 'Biblioteca · Mocoa',
      description: 'Espacio de conversación y lectura compartida.',
    },
  ]
}
