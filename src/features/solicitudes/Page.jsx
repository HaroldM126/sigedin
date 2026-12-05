import { useMemo, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronUp, FileText, Lock, Plus, Search, Trash2, Upload, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { useLocalStorage } from '../../shared/useLocalStorage'
import { initialSolicitudes, solicitudesCatalogo, unidadesHabilitacion } from './data'

const ESTADO_META = {
  aprobada: { label: 'Aprobada', tone: 'success', borderClass: 'approved' },
  rechazada: { label: 'Rechazada', tone: 'danger', borderClass: 'rejected' },
  pendiente: { label: 'En revisión', tone: 'info', borderClass: 'info-border' },
  falta_doc: { label: 'Falta información', tone: 'warning', borderClass: 'warning-border' },
}

export default function RequestsPage() {
  const [solicitudes, setSolicitudes] = useLocalStorage('sigedin_solicitudes_v1', initialSolicitudes)
  const [estadoFiltro, setEstadoFiltro] = useState('todas')
  const [tipoFiltro, setTipoFiltro] = useState('todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [expanded, setExpanded] = useState({})
  const [selectedTipo, setSelectedTipo] = useState(null)
  const [previewDoc, setPreviewDoc] = useState(null)
  const [feedback, setFeedback] = useState('')

  // Form state
  const [selectedUnits, setSelectedUnits] = useState([])
  const [campoActualizar, setCampoActualizar] = useState('Teléfono celular')
  const [fechaReserva, setFechaReserva] = useState('2026-12-10')
  const [franjaReserva, setFranjaReserva] = useState('6:30 p. m. – 8:30 p. m.')
  const [descripcion, setDescripcion] = useState('')
  const [archivoNombre, setArchivoNombre] = useState('')

  const catalogDialog = useRef(null)
  const formDialog = useRef(null)
  const docDialog = useRef(null)

  const counts = useMemo(() => {
    const c = { todas: solicitudes.length, aprobada: 0, pendiente: 0, falta_doc: 0, rechazada: 0 }
    for (const s of solicitudes) c[s.estado]++
    return c
  }, [solicitudes])

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return solicitudes.filter(s => {
      const okE = estadoFiltro === 'todas' || s.estado === estadoFiltro
      const okT = tipoFiltro === 'todos' || s.tipoId === tipoFiltro
      const okQ =
        !q ||
        s.radicado.toLowerCase().includes(q) ||
        s.tipoNombre.toLowerCase().includes(q) ||
        s.descripcion.toLowerCase().includes(q)
      return okE && okT && okQ
    })
  }, [solicitudes, estadoFiltro, tipoFiltro, searchTerm])

  function openFormForTipo(item) {
    setSelectedTipo(item)
    setSelectedUnits([])
    setDescripcion('')
    setArchivoNombre(item.requierePdf ? 'soporte_solicitud_2026.pdf' : '')
    catalogDialog.current.close()
    formDialog.current.showModal()
  }

  const isFormValid = useMemo(() => {
    if (!selectedTipo) return false
    if (selectedTipo.id === 'habilitacion') {
      return selectedUnits.length >= 1 && selectedUnits.length <= 2 && Boolean(archivoNombre)
    }
    if (selectedTipo.id === 'reserva_equipo') {
      return Boolean(fechaReserva) && descripcion.trim().length >= 10
    }
    return descripcion.trim().length >= 12 && (!selectedTipo.requierePdf || Boolean(archivoNombre))
  }, [selectedTipo, selectedUnits, archivoNombre, fechaReserva, descripcion])

  function handleSubmit(event) {
    event.preventDefault()
    if (!selectedTipo || !isFormValid) return

    const unitNames = unidadesHabilitacion
      .filter(u => selectedUnits.includes(u.id))
      .map(u => `${u.nombre} (${u.codigo})`)

    const descFinal =
      selectedTipo.id === 'habilitacion'
        ? `Solicitud de habilitación para: ${unitNames.join(', ')}. ${descripcion.trim()}`
        : selectedTipo.id === 'actualizacion'
          ? `Actualización de ${campoActualizar}: ${descripcion.trim()}`
          : selectedTipo.id === 'reserva_equipo'
            ? `Reserva para el ${fechaReserva} (${franjaReserva}): ${descripcion.trim()}`
            : descripcion.trim()

    const nuevo = {
      id: `sol-${Date.now()}`,
      radicado: `N.º ${Math.floor(10000 + Math.random() * 8999)}`,
      tipoId: selectedTipo.id,
      tipoNombre: `Solicitud de ${selectedTipo.nombre.toLowerCase()}`,
      fecha: new Date().toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      periodo: student.period,
      estado: 'pendiente',
      descripcion: descFinal.trim(),
      documentoNombre: archivoNombre || undefined,
      eliminable: true,
    }

    setSolicitudes(prev => [nuevo, ...prev])
    formDialog.current.close()
    setSelectedTipo(null)
    setDescripcion('')
    setFeedback(`Solicitud ${nuevo.radicado} radicada y guardada en tu historial.`)
  }

  function handleDelete(id) {
    setSolicitudes(prev => prev.filter(s => s.id !== id))
    setFeedback('Solicitud eliminada del historial.')
  }

  return (
    <div className="content narrow">
      <PageHeading
        title="Gestión de Solicitudes Académicas"
        subtitle="Radica trámites, consulta observaciones directas y previsualiza tus documentos adjuntos."
        action={
          <button type="button" className="button" onClick={() => catalogDialog.current.showModal()}>
            <Plus size={17} aria-hidden="true" />
            Nueva solicitud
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

      {/* Filtros */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-2">
          {[
            ['todas', `Todas (${counts.todas})`],
            ['pendiente', `En revisión (${counts.pendiente})`],
            ['aprobada', `Aprobadas (${counts.aprobada})`],
            ['falta_doc', `Falta info (${counts.falta_doc})`],
            ['rechazada', `Rechazadas (${counts.rechazada})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setEstadoFiltro(id)}
              className={`text-xs ${estadoFiltro === id ? 'button' : 'button outline'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search size={15} className="muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              aria-label="Buscar por radicado o descripción"
              className="field field-search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por radicado o motivo..."
            />
          </div>

          <select
            aria-label="Filtrar por tipo de solicitud"
            value={tipoFiltro}
            onChange={e => setTipoFiltro(e.target.value)}
          >
            <option value="todos">Todos los tipos de solicitud</option>
            {solicitudesCatalogo.map(t => (
              <option key={t.id} value={t.id}>{t.nombre}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Lista de solicitudes */}
      <div className="mt-4 grid gap-3">
        {filtered.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="font-bold">No hay solicitudes con los filtros seleccionados.</p>
          </Card>
        ) : (
          filtered.map(sol => {
            const meta = ESTADO_META[sol.estado] ?? ESTADO_META.pendiente
            const isOpen = Boolean(expanded[sol.id])
            const showObsInline = Boolean(sol.observacion) && (sol.estado === 'rechazada' || sol.estado === 'falta_doc')

            return (
              <Card key={sol.id} className={`p-4 ${meta.borderClass}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="muted text-xs font-semibold">
                      {sol.radicado} · {sol.fecha} · Periodo {sol.periodo}
                    </span>
                    <h3 className="mt-0.5 font-bold">{sol.tipoNombre}</h3>
                  </div>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>

                <p className={`muted mt-2 text-sm ${isOpen ? '' : 'line-clamp-2'}`}>
                  {sol.descripcion}
                </p>

                {/* Observación visible sin clic adicional cuando hay rechazo o falta de información */}
                {(showObsInline || (isOpen && sol.observacion)) && sol.observacion && (
                  <p className="notice mt-3 text-sm">
                    <strong>Observación: </strong>
                    {sol.observacion}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="button outline text-xs"
                      onClick={() => setExpanded(p => ({ ...p, [sol.id]: !p[sol.id] }))}
                    >
                      {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {isOpen ? 'Ocultar detalle' : 'Ver detalle'}
                    </button>

                    {sol.documentoNombre && (
                      <button
                        type="button"
                        className="button outline text-xs"
                        onClick={() => {
                          setPreviewDoc(sol)
                          docDialog.current.showModal()
                        }}
                      >
                        <FileText size={14} aria-hidden="true" />
                        Ver adjunto ({sol.documentoNombre})
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sol.estado === 'rechazada' && (
                      <button
                        type="button"
                        className="button text-xs"
                        onClick={() => {
                          const cat = solicitudesCatalogo.find(c => c.id === sol.tipoId)
                          if (cat && cat.habilitada) openFormForTipo(cat)
                          else catalogDialog.current.showModal()
                        }}
                      >
                        Volver a radicar
                      </button>
                    )}
                    {sol.eliminable && (
                      <button
                        type="button"
                        className="button outline text-xs"
                        onClick={() => handleDelete(sol.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })
        )}
      </div>

      {/* Modal Catálogo */}
      <dialog
        ref={catalogDialog}
        className="modal-dialog surface"
        aria-labelledby="catalog-title"
        onClick={e => { if (e.target === e.currentTarget) catalogDialog.current.close() }}
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
            <div>
              <h2 id="catalog-title">¿Qué necesitas pedir?</h2>
              <p className="muted text-sm">Selecciona un trámite disponible para el periodo vigente.</p>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar catálogo"
              onClick={() => catalogDialog.current.close()}
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {solicitudesCatalogo.map(item => (
              <button
                key={item.id}
                type="button"
                disabled={!item.habilitada}
                onClick={() => openFormForTipo(item)}
                className="surface flex flex-col justify-between rounded-xl border p-3.5 text-left transition hover:border-[var(--brand)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <strong>{item.nombre}</strong>
                    {item.habilitada ? (
                      <Badge tone="success">Disponible</Badge>
                    ) : (
                      <Badge>
                        <Lock size={12} aria-hidden="true" /> Cerrada
                      </Badge>
                    )}
                  </div>
                  <p className="muted mt-1.5 text-xs">{item.descripcion}</p>
                </div>
                <span className="muted mt-2 block text-xs font-semibold">{item.plazoTexto}</span>
              </button>
            ))}
          </div>
        </div>
      </dialog>

      {/* Modal Formulario Dinámico */}
      <dialog
        ref={formDialog}
        className="modal-dialog surface"
        aria-labelledby="req-form-title"
        onClick={e => { if (e.target === e.currentTarget) formDialog.current.close() }}
      >
        {selectedTipo && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <h2 id="req-form-title">Nueva solicitud · {selectedTipo.nombre}</h2>
                <p className="muted text-xs">{selectedTipo.plazoTexto}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar formulario"
                onClick={() => formDialog.current.close()}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
              {/* Bloque informativo en lugar de select readonly engañoso */}
              <div className="rounded-lg border border-[var(--border)] bg-[var(--subtle)] p-3 text-sm">
                <span className="muted block text-xs font-semibold">Programa y periodo</span>
                <strong>{student.program} · Periodo {student.period}</strong>
              </div>

              <div className="notice text-xs">
                <strong>Condiciones del trámite:</strong>
                <ul className="mt-1 list-disc pl-4">
                  {selectedTipo.reglas.map(r => <li key={r}>{r}</li>)}
                </ul>
              </div>

              {selectedTipo.id === 'habilitacion' && (
                <div className="grid gap-2">
                  <span className="text-sm font-semibold">Asignaturas a habilitar (máximo 2)</span>
                  {unidadesHabilitacion.map(u => {
                    const checked = selectedUnits.includes(u.id)
                    return (
                      <label
                        key={u.id}
                        className={`surface flex items-start gap-2.5 rounded-lg border p-2.5 text-xs ${
                          u.elegible ? 'cursor-pointer' : 'opacity-65'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!u.elegible}
                          checked={checked}
                          onChange={() => {
                            setSelectedUnits(prev =>
                              prev.includes(u.id)
                                ? prev.filter(x => x !== u.id)
                                : prev.length < 2
                                  ? [...prev, u.id]
                                  : prev,
                            )
                          }}
                        />
                        <div className="flex-1">
                          <strong>{u.nombre} ({u.codigo})</strong> · Nota: {u.nota?.toFixed(1) ?? 'Pend.'}
                          {!u.elegible && <p className="muted">{u.motivoBloqueo}</p>}
                        </div>
                      </label>
                    )
                  })}
                </div>
              )}

              {selectedTipo.id === 'actualizacion' && (
                <label className="grid gap-1 text-sm font-semibold">
                  Dato a actualizar
                  <select value={campoActualizar} onChange={e => setCampoActualizar(e.target.value)}>
                    <option value="Teléfono celular">Teléfono celular</option>
                    <option value="Correo alterno">Correo alterno</option>
                    <option value="Nombres o apellidos">Nombres o apellidos</option>
                    <option value="Documento de identidad">Documento de identidad</option>
                  </select>
                </label>
              )}

              {selectedTipo.id === 'reserva_equipo' && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm font-semibold">
                    Fecha
                    <input
                      type="date"
                      className="field"
                      value={fechaReserva}
                      onChange={e => setFechaReserva(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-sm font-semibold">
                    Franja horaria
                    <select value={franjaReserva} onChange={e => setFranjaReserva(e.target.value)}>
                      <option value="8:00 a. m. – 10:00 a. m.">8:00 a. m. – 10:00 a. m.</option>
                      <option value="2:00 p. m. – 4:00 p. m.">2:00 p. m. – 4:00 p. m.</option>
                      <option value="6:30 p. m. – 8:30 p. m.">6:30 p. m. – 8:30 p. m.</option>
                    </select>
                  </label>
                </div>
              )}

              <label className="grid gap-1 text-sm font-semibold">
                Detalle de la solicitud *
                <textarea
                  rows={3}
                  className="field"
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  placeholder="Explica claramente tu solicitud (mínimo 12 caracteres)..."
                />
              </label>

              {selectedTipo.requierePdf && (
                <label className="grid gap-1 text-sm font-semibold">
                  Soporte o recibo (PDF máx. 5 MB)
                  <span className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--brand)] bg-[var(--subtle)] px-3 py-2 text-sm">
                    <span className="flex items-center gap-2 truncate">
                      <Upload size={16} aria-hidden="true" />
                      {archivoNombre || 'Elegir archivo PDF'}
                    </span>
                    <span className="badge">Adjuntar</span>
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
              )}

              <div className="mt-2 flex justify-end gap-2 border-t border-[var(--border)] pt-3">
                <button
                  type="button"
                  className="button outline"
                  onClick={() => formDialog.current.close()}
                >
                  Cancelar
                </button>
                <button type="submit" disabled={!isFormValid} className="button">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Enviar solicitud
                </button>
              </div>
            </form>
          </div>
        )}
      </dialog>

      {/* Modal Adjunto */}
      <dialog
        ref={docDialog}
        className="modal-dialog surface"
        aria-labelledby="doc-preview-title"
        onClick={e => { if (e.target === e.currentTarget) docDialog.current.close() }}
      >
        {previewDoc && (
          <div className="p-5 text-center">
            <FileText size={38} className="mx-auto text-[var(--brand)]" aria-hidden="true" />
            <h2 id="doc-preview-title" className="mt-2">{previewDoc.documentoNombre}</h2>
            <p className="muted mt-1 text-sm">
              Adjunto verificado para <strong>{previewDoc.tipoNombre}</strong> ({previewDoc.radicado}).
            </p>
            <button type="button" className="button mt-4" onClick={() => docDialog.current.close()}>
              Cerrar
            </button>
          </div>
        )}
      </dialog>
    </div>
  )
}
