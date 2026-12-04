export async function downloadPazYSalvoPdf(student, matricula) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const margin = 18
  const width = pdf.internal.pageSize.getWidth() - margin * 2

  pdf.setTextColor('#146487')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  pdf.text('INSTITUCIÓN UNIVERSITARIA DEL PUTUMAYO', margin, 25)
  pdf.setFontSize(13)
  pdf.text('CERTIFICADO DIGITAL DE PAZ Y SALVO', margin, 34)

  pdf.setDrawColor('#78b82d')
  pdf.setLineWidth(1)
  pdf.line(margin, 40, margin + width, 40)

  pdf.setTextColor('#182b38')
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(11)
  pdf.text(`Estudiante: ${student.name} · Código: ${student.code}`, margin, 52)
  pdf.text(`${matricula.programa} · Periodo ${matricula.periodo} (${matricula.semestre})`, margin, 60)
  pdf.text(`Código de verificación digital: ${matricula.codigoVerificacion}`, margin, 68)

  let y = 84
  pdf.setFont('helvetica', 'bold')
  pdf.text('Dependencias validadas:', margin, y)
  y += 10

  for (const dep of matricula.dependencias) {
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor('#182b38')
    pdf.text(`• ${dep.nombre}`, margin, y)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor('#386515')
    pdf.text(`Al día (${dep.fechaValidacion})`, margin + 70, y)
    y += 9
  }

  pdf.setTextColor('#4c606f')
  pdf.setFontSize(10)
  pdf.text('Documento válido digitalmente sin requerir firmas físicas presenciales.', margin, y + 10)

  pdf.save(`paz-y-salvo-${matricula.periodo}.pdf`)
}
