export const convocatoriasGrado = [
  {
    id: 'conv-2026-2',
    nombre: 'Convocatoria 2026-2 · 01 nov al 15 dic de 2026',
    fechaFin: '15 de dic de 2026',
    abierta: true,
    periodo: '2026-2',
  },
  {
    id: 'conv-2026-1',
    nombre: 'Convocatoria 2026-1 · 15 may al 10 jun de 2026',
    fechaFin: '10 de jun de 2026',
    abierta: false,
    periodo: '2026-1',
  },
  {
    id: 'conv-2025-2',
    nombre: 'Convocatoria 2025-2 · 16 jun al 26 jun de 2025',
    fechaFin: '26 de jun de 2025',
    abierta: false,
    periodo: '2025-2',
  },
]

export const initialPropuestas = [
  {
    id: 'prop-1',
    codigo: 'PG-20262-041',
    convocatoriaId: 'conv-2026-2',
    titulo: 'Plataforma web interactiva con analítica visual para seguimiento de permanencia estudiantil en el ITP',
    modalidad: 'Proyecto de Investigación',
    linea: 'Ingeniería de Software y Analítica Educativa',
    estado: 'En revisión',
    etapa: 'Evaluación por Comité Curricular',
    etapaPaso: 2,
    asesor: 'Mg. Henry Rosero Díaz',
    correoAsesor: 'h.rosero@itp.edu.co',
    celularAsesor: '315 480 2290',
    companeros: ['Carlos Andrés Benavides'],
    fechaRadicacion: '18 nov 2026',
    archivoNombre: 'propuesta_permanencia_v2.pdf',
    observacion:
      'El comité solicita precisar los indicadores de retención temprana y adjuntar el cronograma de validación con estudiantes.',
    resumen:
      'Diseño e implementación de un tablero interactivo frontend centrado en la experiencia de usuario para detectar alertas tempranas académicas.',
  },
  {
    id: 'prop-2',
    codigo: 'PG-20261-018',
    convocatoriaId: 'conv-2026-1',
    titulo: 'Prototipo de sistema de turnos digitales para atención administrativa en sede Mocoa',
    modalidad: 'Práctica Empresarial',
    linea: 'Transformación Digital Regional',
    estado: 'Aprobada',
    etapa: 'Propuesta aprobada · Listo para desarrollo',
    etapaPaso: 4,
    asesor: 'Ing. Luis Eduardo Jurado',
    correoAsesor: 'l.jurado@itp.edu.co',
    celularAsesor: '311 720 1140',
    companeros: [],
    fechaRadicacion: '24 may 2026',
    archivoNombre: 'carta_aceptacion_practica.pdf',
    observacion: 'Aprobada por unanimidad en acta 014 del Comité de Trabajos de Grado.',
    resumen: 'Solución web ligera para agilizar filas presenciales en registro y control académico.',
  },
]

export const etapasPropuesta = ['Radicada', 'Comité', 'Ajustes', 'Aprobada']
