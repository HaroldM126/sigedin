import { useMemo, useRef, useState } from 'react'
import { CheckCircle2, Eye, FilePenLine, Mail, Phone, Search, Trash2, Upload, User, Users, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { useLocalStorage } from '../../shared/useLocalStorage'
import { convocatoriasGrado, etapasPropuesta, initialPropuestas } from './data'

const ESTADO_TONE = {
  Radicada: 'info',
  'En revisión': 'warning',
  'Con observaciones': 'warning',
  Aprobada: 'success',
  Rechazada: 'danger',
}

export default function ProposalPage() {
  const [propuestas, setPropuestas] = useLocalStorage('sigedin_propuestas_v1', initialPropuestas)
  const [convFiltro, setConvFiltro] = useState('todas')
  const [searchTerm, setSearchTerm] = useState('')
  const [detailItem, setDetailItem] = useState(null)
  const [feedback, setFeedback] = useState('')

  const createDialog = useRef(null)
  const detailDialog = useRef(null)

  const activeConv = convocatoriasGrado.find(c => c.abierta) ?? convocatoriasGrado[0]
  const [formConvId, setFormConvId] = useState(activeConv.id)
  const [modalidad, setModalidad] = useState('Proyecto de Investigación')
  const [titulo, setTitulo] = useState('')
  const [linea, setLinea] = useState('Ingeniería de Software y Desarrollo Web')
  const [asesor, setAsesor] = useState('Mg. Henry Rosero Díaz')
  const [companero, setCompanero] = useState('')
  const [resumen, setResumen] = useState('')
  const [archivoNombre, setArchivoNombre] = useState('anteproyecto_grado_2026.pdf')
  const [formError, setFormError] = useState('')

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return propuestas.filter(item => {
      const okConv = convFiltro === 'todas' || item.convocatoriaId === convFiltro
      const okQ =
        !q ||
        item.titulo.toLowerCase().includes(q) ||
        item.codigo.toLowerCase().includes(q) ||
        item.asesor.toLowerCase().includes(q)
      return okConv && okQ
    })
  }, [propuestas, convFiltro, searchTerm])

  const selectedConvObj = convocatoriasGrado.find(c => c.id === convFiltro)

  function openCreate() {
    setFormConvId(activeConv.id)
    setFormError('')
    createDialog.current.showModal()
  }

  function openDetail(item) {
    setDetailItem(item)
    detailDialog.current.showModal()
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (titulo.trim().length < 15) {
      setFormError('El título debe tener al menos 15 caracteres.')
      return
    }
    if (resumen.trim().length < 25) {
      setFormError('Describe brevemente el objetivo y alcance (mínimo 25 caracteres).')
      return
    }

    const nueva = {
      id: `prop-${Date.now()}`,
      codigo: `PG-20262-${Math.floor(100 + Math.random() * 899)}`,
      convocatoriaId: formConvId,
      titulo: titulo.trim(),
      modalidad,
      linea: linea.trim() || 'Desarrollo de Software',
      estado: 'Radicada',
      etapa: 'Radicada · Pendiente asignación de jurado evaluador',
      etapaPaso: 1,
      asesor: asesor.trim() || 'Por asignar',
      correoAsesor: 'comite.grado@itp.edu.co',
      celularAsesor: '310 555 0140',
      companeros: companero.trim() ? [companero.trim()] : [],
      fechaRadicacion: new Date().toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      archivoNombre: archivoNombre || 'anteproyecto_grado.pdf',
      observacion:
        'Propuesta radicada en plataforma. El Comité Curricular revisará la pertinencia temática.',
      resumen: resumen.trim(),
    }

    setPropuestas(prev => [nueva, ...prev])
    createDialog.current.close()
    setTitulo('')
    setCompanero('')
    setResumen('')
    setConvFiltro('todas')
    setFeedback(`Propuesta ${nueva.codigo} radicada y guardada en tu navegador.`)
  }

  function handleDelete(id) {
    setPropuestas(prev => prev.filter(p => p.id !== id))
    setFeedback('Propuesta retirada de tu sesión.')
  }

  return (
    <div className="content narrow">
      <PageHeading
        title="Inscripción y Seguimiento de Propuesta de Grado"
        subtitle={`${student.program} · Registra tu modalidad de grado y consulta las observaciones del comité.`}
        action={
          <button type="button" className="button" onClick={openCreate}>
            <FilePenLine size={17} aria-hidden="true" />
            Inscribir nueva propuesta
          </button>
        }
      />

      {feedback && (
        <p className="notice mb-4 flex items-center justify-between gap-2" role="status">
          <span>{feedback}</span>
          <button type="button" className="icon-button" aria-label="Ocultar aviso" onClick={() => setFeedback('')}>
            <X size={16} />
          </button>
        </p>
      )}

      {/* Filtros superiores */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm font-semibold">
            Convocatoria de grado
            <select
              className="w-full min-w-0"
              aria-label="Convocatoria de grado"
              value={convFiltro}
              onChange={e => setConvFiltro(e.target.value)}
            >
              <option value="todas">Todas las convocatorias ({propuestas.length})</option>
              {convocatoriasGrado.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} · {c.abierta ? 'Abierta' : 'Cerrada'}
                </option>
              ))}
            </select>
          </label>

          <label className="grid min-w-0 gap-1 text-sm font-semibold">
            Buscar propuesta o asesor
            <div className="relative min-w-0">
              <Search size={16} className="muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                className="field field-search"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Código, título o asesor..."
              />
            </div>
          </label>
        </div>

        {selectedConvObj && !selectedConvObj.abierta && (
          <p className="notice mt-3 text-sm">
            Esta convocatoria cerró el <strong>{selectedConvObj.fechaFin}</strong>. Para radicar
            una nueva propuesta utiliza la convocatoria abierta <strong>{activeConv.periodo}</strong>.
          </p>
        )}
      </Card>

      {/* Listado de propuestas */}
      <div className="mt-5 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide muted">
          Mis propuestas registradas ({filtered.length})
        </h3>
        <Badge tone="success">Convocatoria {activeConv.periodo} abierta</Badge>
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-3 p-6 text-center">
          <p className="font-bold">No tienes propuestas registradas con este filtro.</p>
          <p className="muted mt-1 text-sm">
            Cambia la convocatoria o inscribe una nueva propuesta en línea.
          </p>
          <button type="button" className="button mt-4" onClick={openCreate}>
            Inscribir propuesta ahora
          </button>
        </Card>
      ) : (
        <div className="mt-3 grid gap-4">
          {filtered.map(prop => (
            <Card
              key={prop.id}
              className={`p-4 ${prop.estado === 'Aprobada' ? 'approved' : 'warning-border'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{prop.codigo}</Badge>
                    <Badge tone={ESTADO_TONE[prop.estado] ?? 'neutral'}>{prop.estado}</Badge>
                    <Badge tone="info">{prop.modalidad}</Badge>
                  </div>
                  <h3 className="mt-2 text-lg font-bold leading-snug">{prop.titulo}</h3>
                  <p className="muted mt-1 text-sm">
                    Radicada el {prop.fechaRadicacion} · Línea: {prop.linea}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="button outline text-sm"
                    onClick={() => openDetail(prop)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    Ver detalle
                  </button>
                  {prop.estado === 'Radicada' && (
                    <button
                      type="button"
                      className="button outline text-sm"
                      onClick={() => handleDelete(prop.id)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Retirar
                    </button>
                  )}
                </div>
              </div>

              {/* Barra de etapas */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {etapasPropuesta.map((label, idx) => {
                  const step = idx + 1
                  const active = step <= prop.etapaPaso
                  return (
                    <div key={label}>
                      <progress
                        className="block w-full"
                        value={active ? 1 : 0}
                        max={1}
                        aria-label={`Etapa ${step}: ${label}`}
                      />
                      <span className={`mt-1 block text-xs ${active ? 'font-bold' : 'muted'}`}>
                        {step}. {label}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Datos clave */}
              <div className="mt-4 grid gap-3 border-t border-[var(--border)] pt-3 text-sm sm:grid-cols-3">
                <div className="min-w-0">
                  <span className="muted block text-xs font-semibold">Asesor</span>
                  <strong>{prop.asesor}</strong>
                  <span className="muted block truncate text-xs">{prop.correoAsesor}</span>
                </div>
                <div className="min-w-0">
                  <span className="muted block text-xs font-semibold">Etapa actual</span>
                  <span>{prop.etapa}</span>
                </div>
                <div className="min-w-0">
                  <span className="muted block text-xs font-semibold">Integrantes y archivo</span>
                  <span>
                    {prop.companeros.length > 0
                      ? `Con: ${prop.companeros.join(', ')}`
                      : 'Modalidad individual'}
                  </span>
                  <span className="block truncate text-xs font-semibold text-[var(--brand)]">
                    {prop.archivoNombre}
                  </span>
                </div>
              </div>

              {prop.observacion && (
                <div className="notice mt-3 text-sm">
                  <strong>Observación del comité: </strong>
                  {prop.observacion}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Modal: Inscribir propuesta */}
      <dialog
        ref={createDialog}
        className="modal-dialog surface"
        aria-labelledby="create-prop-title"
        onClick={e => { if (e.target === e.currentTarget) createDialog.current.close() }}
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
            <div>
              <h2 id="create-prop-title">Inscribir nueva propuesta de grado</h2>
              <p className="muted text-sm">Completa la información y adjunta el anteproyecto en PDF.</p>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar formulario"
              onClick={() => createDialog.current.close()}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
            {formError && <p className="notice text-sm" role="alert">{formError}</p>}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold">
                Convocatoria
                <select value={formConvId} onChange={e => setFormConvId(e.target.value)}>
                  {convocatoriasGrado.filter(c => c.abierta).map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-sm font-semibold">
                Modalidad de grado
                <select value={modalidad} onChange={e => setModalidad(e.target.value)}>
                  <option value="Proyecto de Investigación">Proyecto de Investigación</option>
                  <option value="Práctica Empresarial">Práctica Empresarial</option>
                  <option value="Monografía">Monografía</option>
                  <option value="Emprendimiento Tecnológico">Emprendimiento Tecnológico</option>
                  <option value="Seminario de Profundización">Seminario de Profundización</option>
                </select>
              </label>
            </div>

            <label className="grid gap-1 text-sm font-semibold">
              Título de la propuesta *
              <input
                type="text"
                required
                className="field"
                value={titulo}
                onChange={e => setTitulo(e.target.value)}
                placeholder="Ej: Aplicación web accesible para gestión de tutorías..."
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold">
                Línea de investigación
                <input
                  type="text"
                  className="field"
                  value={linea}
                  onChange={e => setLinea(e.target.value)}
                />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Asesor sugerido
                <input
                  type="text"
                  className="field"
                  value={asesor}
                  onChange={e => setAsesor(e.target.value)}
                />
              </label>
            </div>

            <label className="grid gap-1 text-sm font-semibold">
              Compañero(a) opcional
              <input
                type="text"
                className="field"
                value={companero}
                onChange={e => setCompanero(e.target.value)}
                placeholder="Nombre completo si se presenta en pareja"
              />
            </label>

            <label className="grid gap-1 text-sm font-semibold">
              Resumen y objetivo general *
              <textarea
                rows={3}
                required
                className="field"
                value={resumen}
                onChange={e => setResumen(e.target.value)}
                placeholder="Describe el problema, alcance y resultado esperado..."
              />
            </label>

            <label className="grid gap-1 text-sm font-semibold">
              Anteproyecto (PDF máx. 10 MB)
              <span className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--brand)] bg-[var(--subtle)] px-3 py-2 text-sm">
                <span className="flex items-center gap-2 truncate">
                  <Upload size={16} aria-hidden="true" />
                  {archivoNombre}
                </span>
                <span className="badge">Seleccionar PDF</span>
                <input
                  type="file"
                  accept=".pdf"
                  className="sr-only"
                  onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) setArchivoNombre(f.name)
                  }}
                />
              </span>
            </label>

            <div className="mt-2 flex justify-end gap-2 border-t border-[var(--border)] pt-3">
              <button
                type="button"
                className="button outline"
                onClick={() => createDialog.current.close()}
              >
                Cancelar
              </button>
              <button type="submit" className="button">
                <CheckCircle2 size={16} aria-hidden="true" />
                Radicar propuesta
              </button>
            </div>
          </form>
        </div>
      </dialog>

      {/* Modal: Detalle */}
      <dialog
        ref={detailDialog}
        className="modal-dialog surface"
        aria-labelledby="detail-prop-title"
        onClick={e => { if (e.target === e.currentTarget) detailDialog.current.close() }}
      >
        {detailItem && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{detailItem.codigo}</Badge>
                  <Badge tone={ESTADO_TONE[detailItem.estado] ?? 'neutral'}>{detailItem.estado}</Badge>
                </div>
                <h2 id="detail-prop-title" className="mt-2">{detailItem.titulo}</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar detalle"
                onClick={() => detailDialog.current.close()}
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <p>{detailItem.resumen}</p>
              <div className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--subtle)] p-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 font-bold">
                    <User size={15} aria-hidden="true" /> {detailItem.asesor}
                  </p>
                  <p className="muted flex items-center gap-1.5 text-xs">
                    <Mail size={14} aria-hidden="true" /> {detailItem.correoAsesor}
                  </p>
                  <p className="muted flex items-center gap-1.5 text-xs">
                    <Phone size={14} aria-hidden="true" /> {detailItem.celularAsesor}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 font-bold">
                    <Users size={15} aria-hidden="true" />
                    {detailItem.companeros.length ? detailItem.companeros.join(', ') : 'Individual'}
                  </p>
                  <p className="muted text-xs">Modalidad: {detailItem.modalidad}</p>
                  <p className="muted text-xs">Archivo: {detailItem.archivoNombre}</p>
                </div>
              </div>
              {detailItem.observacion && (
                <p className="notice text-sm">
                  <strong>Observación: </strong>
                  {detailItem.observacion}
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-end">
              <button type="button" className="button" onClick={() => detailDialog.current.close()}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
