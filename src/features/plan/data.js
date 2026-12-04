import { student } from '../../shared/student'

const curriculum = [
  ['Primer', [['Fundamentos de programación', 2], ['Matemáticas aplicadas', 2], ['Comunicación escrita', 2], ['Introducción a sistemas', 2], ['Proyecto institucional', 1], ['Razonamiento cuantitativo', 4]]],
  ['Segundo', [['Álgebra lineal', 2], ['Programación II', 2], ['Cálculo diferencial', 2], ['Cultura amazónica', 2], ['Estructuras de datos', 3], ['Lectura crítica', 2]]],
  ['Tercer', [['Modelado de datos', 2], ['Análisis de requisitos', 2], ['Estadística', 4], ['Bases de datos', 2], ['Programación orientada a objetos', 3], ['Sostenibilidad ambiental', 2]]],
  ['Cuarto', [['Diseño de sistemas', 2], ['Diseño de bases de datos', 2], ['Ecuaciones diferenciales', 2], ['Electiva profesional I', 2], ['Metodología de investigación', 2], ['Programación web', 2], ['Proyecto de software I', 1], ['Redes I', 2]]],
  ['Quinto', [['Programación backend', 2], ['Desarrollo de bases de datos', 1], ['Electiva profesional II', 2], ['Proyecto de software II', 1], ['Pruebas de software', 2], ['Redes II', 2], ['Técnicas de investigación', 2]]],
  ['Sexto', [['Electiva complementaria I', 2], ['Electiva profesional III', 2], ['Metodología de desarrollo de software', 2], ['Programación frontend', 2], ['Proyecto de software III', 1], ['Telemática', 2]]],
]

export const semesters = curriculum.map(([ordinal, subjects], semester) => {
  const units = subjects.map(([name, credits], index) => {
    const inProgress = semester === curriculum.length - 1 && index > 0
    return {
      name, credits,
      code: `DS${semester + 1}0${index + 1}`,
      period: inProgress ? student.period : `${2024 + Math.floor(semester / 2)}-${semester % 2 + 1}`,
      grade: inProgress ? null : (3.5 + ((semester + index * 3) % 11) / 10).toFixed(1),
    }
  })
  const passed = units.filter(unit => unit.grade !== null)
  return {
    name: `${ordinal} semestre`, units,
    credits: units.reduce((sum, unit) => sum + unit.credits, 0),
    earned: passed.reduce((sum, unit) => sum + unit.credits, 0),
    approved: passed.length,
  }
})

export const planProgress = semesters.reduce((total, item) => ({
  earned: total.earned + item.earned,
  credits: total.credits + item.credits,
  approved: total.approved + item.approved,
  units: total.units + item.units.length,
}), { earned: 0, credits: 0, approved: 0, units: 0 })
