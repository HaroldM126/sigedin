import { useMemo, useRef, useState } from 'react'
import { Award, CheckCircle2, Clock, Download, Eye, Mail, PlusCircle, Search, UserCheck, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { useLocalStorage } from '../../shared/useLocalStorage'
import { convocatoriasCiecyt, horasRequeridas, initialParticipaciones } from './data'
import { downloadCiecytCertificate } from './download'

const ESTADO_TONE = {
  Cumple: 'success',
  'En curso': 'info',
  Pendiente: 'warning',
}

export default function SocialHoursPage() {
  const [participaciones, setParticipaciones] = useLocalStorage(
    'sigedin_ciecyt_v1',
    initialParticipaciones,
  )
  const [searchTerm, setSearchTerm] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('todos')
  const [detailItem, setDetailItem] = useState(null)
  const [certItem, setCertItem] = useState(null)
  const [feedback, setFeedback] = useState('')

  const detailDialog = useRef(null)
  const certDialog = useRef(null)

  const totalCumplidas = useMemo(
    () =>
      participaciones
        .filter(p => p.estado === 'Cumple')
        .reduce((acc, p) => acc + p.horasCumplidas, 0),
    [participaciones],
  )

  const horasEnCurso = useMemo(
    () =>
      participaciones
        .filter(p => p.estado !== 'Cumple')
        .reduce((acc, p) => acc + p.horasAsignadas, 0),
    [participaciones],
  )

  const completo = totalCumplidas >= horasRequeridas

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return participaciones.filter(item => {
      const okEstado = estadoFiltro === 'todos' || item.estado === estadoFiltro
      const okQ =
        !q ||
        item.propuestaTitulo.toLowerCase().includes(q) ||
        item.supervisor.toLowerCase().includes(q) ||
        item.periodo.toLowerCase().includes(q)
      return okEstado && okQ
    })
  }, [participaciones, estadoFiltro, searchTerm])

  const registeredTitles = useMemo(
    () => new Set(participaciones.map(p => p.propuestaTitulo)),
    [participaciones],
  )

  function openDetail(item) {
    setDetailItem(item)
    detailDialog.current.showModal()
  }

  function openCertificate(item) {
    setCertItem(item)
    certDialog.current.showModal()
  }

  function handleRegister(conv) {
    const nuevo = {
      id: `cie-${Date.now()}`,
      propuestaTitulo: conv.titulo,
      periodo: student.period,
      programa: student.program,
      supervisor: conv.supervisor,
      supervisorCorreo: 'ciecyt@itp.edu.co',
      horasAsignadas: conv.horasOfrecidas,
      horasCumplidas: 0,
      estado: 'En curso',
      estadoDetalle: 'Postulación registrada · En ejecución',
      fechaInicio: '04 dic 2026',
      fechaFin: conv.cierre,
      descripcion: `Participación en proyecto ${conv.area} (${conv.modalidad}).`,
      certificadoDisponible: false,
    }
    setParticipaciones(prev => [nuevo, ...prev])
    setFeedback(`Te postulaste a "${conv.titulo}" (+${conv.horasOfrecidas} horas).`)
  }

  return (
    <div className="content narrow">
      <PageHeading
        title="Seguimiento de Horas Sociales (Ciecyt)"
        subtitle={`${student.program} · SNIES 105603 · Las horas suman cuando cumples tu plan de trabajo y Ciecyt finaliza la propuesta.`}
      />

      {feedback && (
        <p className="notice mb-4 flex items-center justify-between gap-2" role="status">
          <span>{feedback}</span>
          <button type="button" className="icon-button" aria-label="Ocultar aviso" onClick={() => setFeedback('')}>
            <X size={16} />
          </button>
        </p>
      )}

      {/* Resumen de avance */}
      <Card className={`p-5 ${completo ? 'approved' : 'warning-border'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="text-lg">
              {totalCumplidas} de {horasRequeridas} horas obligatorias
            </strong>
            {totalCumplidas > horasRequeridas && (
              <span className="muted ml-2 text-sm">
                (+{totalCumplidas - horasRequeridas} h adicionales acumuladas)
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {horasEnCurso > 0 && (
              <Badge tone="info">
                <Clock size={14} aria-hidden="true" />
                {horasEnCurso} h en curso
              </Badge>
            )}
            <Badge tone={completo ? 'success' : 'warning'}>
              {completo ? 'Requisito completo' : `Faltan ${horasRequeridas - totalCumplidas} horas`}
            </Badge>
          </div>
        </div>
        <progress
          className="mt-3 block w-full"
          value={Math.min(totalCumplidas, horasRequeridas)}
          max={horasRequeridas}
          aria-label={`Horas sociales: ${totalCumplidas} de ${horasRequeridas}`}
        />
      </Card>

      {/* Mis participaciones Ciecyt */}
      <Card className="mt-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-bold">Mis participaciones Ciecyt ({filtered.length})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={15} className="muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar proyecto o supervisor"
                className="field field-search text-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Proyecto o supervisor..."
              />
            </div>
            <select
              aria-label="Filtrar por estado"
              value={estadoFiltro}
              onChange={e => setEstadoFiltro(e.target.value)}
            >
              <option value="todos">Todos los estados</option>
              <option value="Cumple">Cumple</option>
              <option value="En curso">En curso</option>
              <option value="Pendiente">Pendiente</option>
            </select>
          </div>
        </div>

        {/* Tabla escritorio con encabezado visible en la columna de acciones */}
        <div className="table-scroll mt-4 hidden md:block">
          <table className="bulletin">
            <thead>
              <tr>
                <th scope="col">Propuesta</th>
                <th scope="col">Horas</th>
                <th scope="col">Estado</th>
                <th scope="col">Supervisor</th>
                <th scope="col" className="text-right">Certificado y detalle</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.propuestaTitulo}</strong>
                    <small className="muted">Periodo {item.periodo} · {item.programa}</small>
                  </td>
                  <td>
                    <strong>{item.estado === 'Cumple' ? item.horasCumplidas : item.horasAsignadas}</strong>
                  </td>
                  <td>
                    <Badge tone={ESTADO_TONE[item.estado] ?? 'neutral'}>{item.estado}</Badge>
                    <small className="muted mt-1">{item.estadoDetalle}</small>
                  </td>
                  <td>
                    <strong>{item.supervisor}</strong>
                    <small className="muted">{item.supervisorCorreo}</small>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        className="button outline text-xs"
                        onClick={() => openDetail(item)}
                      >
                        <Eye size={14} aria-hidden="true" />
                        Detalle
                      </button>
                      {item.certificadoDisponible && (
                        <button
                          type="button"
                          className="button text-xs"
                          onClick={() => openCertificate(item)}
                        >
                          <Download size={14} aria-hidden="true" />
                          Certificado
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tarjetas móviles sin ocultar supervisor ni correo */}
        <div className="mt-4 grid gap-3 md:hidden">
          {filtered.map(item => (
            <Card key={item.id} className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={ESTADO_TONE[item.estado] ?? 'neutral'}>{item.estado}</Badge>
                <strong className="text-sm text-[var(--brand)]">
                  {item.estado === 'Cumple' ? item.horasCumplidas : item.horasAsignadas} horas
                </strong>
              </div>
              <h4 className="mt-2 font-bold">{item.propuestaTitulo}</h4>
              <p className="muted text-xs">Periodo {item.periodo} · {item.estadoDetalle}</p>
              <div className="mt-2 border-t border-[var(--border)] pt-2 text-xs">
                <p><strong>Supervisor:</strong> {item.supervisor}</p>
                <p className="muted">{item.supervisorCorreo}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="button outline flex-1 text-xs"
                  onClick={() => openDetail(item)}
                >
                  <Eye size={14} aria-hidden="true" />
                  Detalle
                </button>
                {item.certificadoDisponible && (
                  <button
                    type="button"
                    className="button flex-1 text-xs"
                    onClick={() => openCertificate(item)}
                  >
                    <Download size={14} aria-hidden="true" />
                    Certificado
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </Card>

      {/* Convocatorias abiertas Ciecyt */}
      <Card className="mt-5 p-4">
        <h3 className="font-bold">Convocatorias abiertas Ciecyt</h3>
        <p className="muted text-sm">Postúlate en línea para sumar horas sociales adicionales.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {convocatoriasCiecyt.map(conv => {
            const yaInscrito = registeredTitles.has(conv.titulo)
            return (
              <Card key={conv.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="info">{conv.area}</Badge>
                    <Badge tone="success">+{conv.horasOfrecidas} h</Badge>
                  </div>
                  <h4 className="mt-2 font-bold">{conv.titulo}</h4>
                  <p className="muted mt-1 text-xs">
                    Supervisor: {conv.supervisor} · {conv.modalidad}
                  </p>
                  <p className="muted text-xs">
                    Cupos: {conv.cuposDisponibles} · Cierre: {conv.cierre}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={yaInscrito}
                  onClick={() => handleRegister(conv)}
                  className={`mt-3 w-full text-sm ${yaInscrito ? 'button outline' : 'button'}`}
                >
                  {yaInscrito ? (
                    <>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      Ya estás inscrito
                    </>
                  ) : (
                    <>
                      <PlusCircle size={15} aria-hidden="true" />
                      Postularme
                    </>
                  )}
                </button>
              </Card>
            )
          })}
        </div>
      </Card>

      {/* Modal Detalle */}
      <dialog
        ref={detailDialog}
        className="modal-dialog surface"
        aria-labelledby="ciecyt-detail-title"
        onClick={e => { if (e.target === e.currentTarget) detailDialog.current.close() }}
      >
        {detailItem && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <Badge tone={ESTADO_TONE[detailItem.estado] ?? 'neutral'}>{detailItem.estado}</Badge>
                <h2 id="ciecyt-detail-title" className="mt-2">{detailItem.propuestaTitulo}</h2>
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
              <p>{detailItem.descripcion}</p>
              <div className="grid gap-3 rounded-lg border border-[var(--border)] bg-[var(--subtle)] p-3 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-1.5 font-bold">
                    <UserCheck size={15} aria-hidden="true" /> {detailItem.supervisor}
                  </p>
                  <p className="muted flex items-center gap-1.5 text-xs">
                    <Mail size={14} aria-hidden="true" /> {detailItem.supervisorCorreo}
                  </p>
                </div>
                <div>
                  <p className="font-bold">
                    {detailItem.horasCumplidas} / {detailItem.horasAsignadas} horas
                  </p>
                  <p className="muted text-xs">
                    {detailItem.fechaInicio} al {detailItem.fechaFin}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button type="button" className="button" onClick={() => detailDialog.current.close()}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Modal Certificado */}
      <dialog
        ref={certDialog}
        className="modal-dialog surface"
        aria-labelledby="ciecyt-cert-title"
        onClick={e => { if (e.target === e.currentTarget) certDialog.current.close() }}
      >
        {certItem && (
          <div className="p-5">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <h2 id="ciecyt-cert-title">Certificado de Horas Sociales — Ciecyt</h2>
                <p className="muted text-xs">Código: {certItem.codigoCertificado}</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Cerrar certificado"
                onClick={() => certDialog.current.close()}
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--subtle)] p-5 text-center text-sm">
              <Award size={36} className="mx-auto text-[var(--brand)]" aria-hidden="true" />
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[var(--brand)]">
                Institución Universitaria del Putumayo · CIECYT
              </p>
              <p className="mt-3">
                Certifica que <strong>{student.name}</strong> ({student.code}) cumplió{' '}
                <strong>{certItem.horasCumplidas} horas sociales</strong> en el proyecto:
              </p>
              <p className="surface mt-2 rounded-lg border p-3 font-bold">
                “{certItem.propuestaTitulo}”
              </p>
              <p className="muted mt-2 text-xs">
                Periodo {certItem.periodo} · Supervisor: {certItem.supervisor}
              </p>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button type="button" className="button outline" onClick={() => certDialog.current.close()}>
                Cerrar
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  downloadCiecytCertificate(student, certItem)
                  setFeedback(`Certificado PDF descargado (${certItem.codigoCertificado}).`)
                }}
              >
                <Download size={16} aria-hidden="true" />
                Descargar PDF
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
