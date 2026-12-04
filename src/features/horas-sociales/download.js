export async function downloadCiecytCertificate(student, item) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const margin = 20
  const width = pdf.internal.pageSize.getWidth() - margin * 2

  pdf.setTextColor('#146487')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(18)
  pdf.text('INSTITUCIÓN UNIVERSITARIA DEL PUTUMAYO', margin, 26)
  pdf.setFontSize(13)
  pdf.text('CERTIFICADO DE HORAS SOCIALES · CIECYT', margin, 35)

  pdf.setDrawColor('#f2a326')
  pdf.setLineWidth(1)
  pdf.line(margin, 41, margin + width, 41)

  pdf.setTextColor('#182b38')
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(12)
  const body = pdf.splitTextToSize(
    `Certifica que ${student.name} (Código ${student.code}), estudiante del programa ${student.program}, cumplió satisfactoriamente ${item.horasCumplidas} horas sociales en la propuesta:`,
    width,
  )
  pdf.text(body, margin, 56)

  pdf.setFont('helvetica', 'bold')
  const titleLines = pdf.splitTextToSize(`"${item.propuestaTitulo}"`, width)
  pdf.text(titleLines, margin, 78)

  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(11)
  pdf.setTextColor('#4c606f')
  pdf.text(`Periodo académico: ${item.periodo}`, margin, 102)
  pdf.text(`Supervisor Ciecyt: ${item.supervisor} (${item.supervisorCorreo})`, margin, 110)
  pdf.text(`Fechas de ejecución: ${item.fechaInicio} al ${item.fechaFin}`, margin, 118)
  pdf.text(`Código de verificación: ${item.codigoCertificado ?? 'CIECYT-2026'}`, margin, 126)

  pdf.save(`certificado-ciecyt-${item.periodo}.pdf`)
}
