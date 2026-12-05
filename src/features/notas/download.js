import { academicLabels, accumulatedGrade, gradeText } from './grades'

export async function downloadBulletin(period, subjects) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  pdf.setTextColor(20, 100, 135)
  pdf.setFontSize(19)
  pdf.text('Boletín de demostración', 16, 20)
  pdf.setTextColor(24, 43, 56)
  pdf.setFontSize(11)
  pdf.text(`SIGEDIN Académico · Período ${period}`, 16, 29)

  subjects.forEach((subject, index) => {
    const y = 42 + index * 15
    pdf.text(`${subject.code} · ${subject.name}`, 16, y)
    const hasPartials = subject.partials.some(grade => grade !== null)
    const result = subject.grade !== null ? `Definitiva ${subject.grade}`
      : hasPartials ? `Acumulado parcial ${gradeText(accumulatedGrade(subject.partials))}` : 'Evaluaciones pendientes'
    pdf.text(`${academicLabels[subject.status]} · ${result}`, 19, y + 5)
  })
  pdf.save(`boletin-${period}.pdf`)
}
