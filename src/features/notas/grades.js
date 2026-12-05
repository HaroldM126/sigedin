import { semesters } from '../plan/data'

export const minimumGrade = 3
export const maximumGrade = 5
export const assessments = [
  { name: 'Primer parcial', weight: 30 },
  { name: 'Segundo parcial', weight: 30 },
  { name: 'Examen final', weight: 40 },
]

const demoPartials = { DS602: [4, 3.5, null], DS606: [1, 1.5, null] }

export const subjects = semesters.flatMap(semester => semester.units)
  .filter(unit => ['current', 'approved', 'failed'].includes(unit.status))
  .map(unit => ({ ...unit, partials: demoPartials[unit.code] ?? assessments.map(() => null) }))

export const periods = [...new Set(subjects.map(subject => subject.period))].sort().reverse()
export const gradeText = value => value.toFixed(4).replace(/0{1,3}$/, '')
export const academicLabels = { current: 'En curso', approved: 'Aprobada', failed: 'Reprobada' }

const points = (grade, index) => Math.round(grade * 100) * assessments[index].weight

export function accumulatedGrade(partials) {
  return partials.reduce((total, grade, index) => total + (grade === null ? 0 : points(grade, index)), 0) / 10000
}

export function calculateProjection(partials, drafts) {
  let remainingWeight = 0
  let earnedPoints = 0
  let complete = true
  const invalid = []

  partials.forEach((partial, index) => {
    if (partial !== null) {
      earnedPoints += points(partial, index)
      return
    }
    const draft = (drafts[index] ?? '').replace(',', '.')
    const grade = Number(draft)
    if (draft && /^\d+(\.\d{1,2})?$/.test(draft) && grade <= maximumGrade) {
      earnedPoints += points(grade, index)
    } else {
      if (draft) invalid.push(index)
      remainingWeight += assessments[index].weight
      complete = false
    }
  })

  const pointsNeeded = minimumGrade * 10000 - earnedPoints
  return {
    invalid,
    projected: complete ? earnedPoints / 10000 : null,
    possible: pointsNeeded <= remainingWeight * maximumGrade * 100,
    required: remainingWeight ? Math.max(0, Math.ceil(pointsNeeded / remainingWeight) / 100) : null,
  }
}
