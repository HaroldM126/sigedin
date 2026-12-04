export const requirements = [
  { title: 'Registro de materias firmado', description: 'Resumen de las asignaturas inscritas durante el periodo.', required: true, approved: true },
  { title: 'Recibo de pago de matrícula', description: 'Comprobante de pago del periodo académico.', required: true, approved: true },
  { title: 'Paz y salvo del semestre anterior', description: 'Constancia de cierre del periodo anterior.', required: true, approved: true },
  { title: 'Documentos adicionales', description: 'Requisito opcional.', required: false, approved: false },
]

const required = requirements.filter(item => item.required)
export const requirementProgress = {
  approved: required.filter(item => item.approved).length,
  total: required.length,
}
