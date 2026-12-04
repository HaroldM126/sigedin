import { classes, days, slots } from './schedule'

export async function downloadSchedule(period) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const lessons = [...classes].sort((a, b) => a.day - b.day || a.slot - b.slot)
  const margin = 16
  const width = pdf.internal.pageSize.getWidth() - margin * 2

  function addHeader() {
    pdf.setTextColor('#146487')
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(21)
    pdf.text('Horario de clases', margin, 23)
    pdf.setTextColor('#4c606f')
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)
    pdf.text(`SIGEDIN Académico · Periodo ${period}`, margin, 31)
    pdf.setDrawColor('#cdd7e2')
    pdf.line(margin, 36, margin + width, 36)
    return 46
  }

  let y = addHeader()
  for (const lesson of lessons) {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(12)
    const title = pdf.splitTextToSize(`${days[lesson.day]} · ${lesson.name}`, width)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    const times = slots.slice(lesson.slot, lesson.slot + lesson.duration)
    const details = pdf.splitTextToSize(`${lesson.teacher} · ${lesson.room}\n${times.join(' / ')}`, width)
    const height = title.length * 6 + details.length * 5 + 9

    if (y + height > pdf.internal.pageSize.getHeight() - margin) {
      pdf.addPage()
      y = addHeader()
    }

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(12)
    pdf.setTextColor('#182b38')
    pdf.text(title, margin, y)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    pdf.setTextColor('#4c606f')
    pdf.text(details, margin, y + title.length * 6)
    y += height
  }

  pdf.save(`horario-${period}.pdf`)
}
