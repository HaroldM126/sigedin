import { useMemo, useRef, useState } from 'react'
import { AlertTriangle, Building2, CheckCircle2, Download, FileCheck2, QrCode, RefreshCw, ShieldCheck, X } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import { useLocalStorage } from '../../shared/useLocalStorage'
import { initialMatriculasPazYSalvo } from './data'
import { downloadPazYSalvoPdf } from './download'

export default function ClearancePage() {
  const [matriculas, setMatriculas] = useLocalStorage(
    'sigedin_paz_y_salvo_v1',
    initialMatriculasPazYSalvo,
  )
  const [selectedId, setSelectedId] = useState(matriculas[0].id)
  const [feedback, setFeedback] = useState('')
  const previewDialog = useRef(null)

  const currentMat = useMemo(
    () => matriculas.find(m => m.id === selectedId) ?? matriculas[0],
    [matriculas, selectedId],
  )

  const pendientes = currentMat.dependencias.filter(d => !d.alDia).length
  const alDiaCount = currentMat.dependencias.length - pendientes
  const todoAlDia = pendientes === 0

  function handleResolve(depId) {
    setMatriculas(prev =>
      prev.map(m =>
        m.id !== currentMat.id
          ? m
          : {
              ...m,
              dependencias: m.dependencias.map(d =>
                d.id !== depId
                  ? d
                  : {
                      ...d,
                      alDia: true,
                      fechaValidacion: new Date().toLocaleDateString('es-CO', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      }),
                      observacion: 'Regularizado en línea mediante simulación. Al día.',
                    },
              ),
            },
      ),
    )
    setFeedback('Dependencia regularizada. Todas las áreas están al día.')
  }

  return (
    <div className="content narrow">
      <PageHeading
        title="Estado y Generación de Paz y Salvo"
        subtitle="Verifica el visto bueno de las 7 dependencias institucionales antes de generar tu certificado digital."
        action={
          <button
            type="button"
            disabled={!todoAlDia}
            className="button"
            onClick={() => previewDialog.current.showModal()}
          >
            <Download size={16} aria-hidden="true" />
            Generar Paz y Salvo PDF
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

      {/* Selección y resumen */}
      <Card className={`p-4 ${todoAlDia ? 'approved' : 'warning-border'}`}>
        <div className="grid gap-3 md:grid-cols-2">
          {/* Información estática del programa (reemplaza el select readonly del SIGEDIN real) */}
          <div className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--subtle)] px-3 py-2">
            <span className="muted block text-xs font-semibold">Programa académico</span>
            <strong className="text-sm">{currentMat.programa}</strong>
          </div>

          <label className="grid min-w-0 gap-1 text-xs font-semibold">
            <span className="muted">Matrícula / Periodo a consultar</span>
            <select className="w-full min-w-0" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
              {matriculas.map(m => (
                <option key={m.id} value={m.id}>
                  {m.periodo} · {m.semestre} ({m.dependencias.every(d => d.alDia) ? 'Al día' : 'Con novedad'})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
          <div className="flex items-start gap-2.5">
            {todoAlDia ? (
              <ShieldCheck size={22} className="shrink-0 text-[var(--green)]" aria-hidden="true" />
            ) : (
              <AlertTriangle size={22} className="shrink-0 text-[var(--accent)]" aria-hidden="true" />
            )}
            <div>
              <strong>
                {todoAlDia
                  ? '¡Estás completamente a paz y salvo!'
                  : `Tienes ${pendientes} novedad pendiente por regularizar`}
              </strong>
              <p className="muted text-sm">
                {todoAlDia
                  ? `${alDiaCount} de ${currentMat.dependencias.length} dependencias validadas para ${currentMat.periodo}.`
                  : 'Revisa el área marcada como pendiente abajo o simula su regularización.'}
              </p>
            </div>
          </div>
          <Badge tone={todoAlDia ? 'success' : 'warning'}>
            {alDiaCount} / {currentMat.dependencias.length} al día
          </Badge>
        </div>
      </Card>

      {/* Grilla de las 7 dependencias */}
      <h3 className="mt-5 text-sm font-bold uppercase tracking-wide muted">
        Validación de las 7 dependencias institucionales
      </h3>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {currentMat.dependencias.map(dep => (
          <Card
            key={dep.id}
            className={`flex flex-col justify-between p-4 ${dep.alDia ? 'approved' : 'warning-border'}`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Building2 size={18} className="shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  <div>
                    <h4 className="font-bold">{dep.nombre}</h4>
                    <p className="muted text-xs">{dep.responsable}</p>
                  </div>
                </div>
                <Badge tone={dep.alDia ? 'success' : 'warning'}>
                  {dep.alDia ? (
                    <>
                      <CheckCircle2 size={12} aria-hidden="true" /> Al día
                    </>
                  ) : (
                    'Pendiente'
                  )}
                </Badge>
              </div>
              <p className="muted mt-3 text-xs">{dep.observacion}</p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-xs">
              <span className="muted">Validado: {dep.fechaValidacion}</span>
              {!dep.alDia && (
                <button
                  type="button"
                  className="button text-xs"
                  onClick={() => handleResolve(dep.id)}
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  Simular pago
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Modal Certificado Digital */}
      <dialog
        ref={previewDialog}
        className="modal-dialog surface"
        aria-labelledby="pys-preview-title"
        onClick={e => { if (e.target === e.currentTarget) previewDialog.current.close() }}
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
            <div>
              <h2 id="pys-preview-title">Certificado Digital de Paz y Salvo</h2>
              <p className="muted text-xs">Código: {currentMat.codigoVerificacion}</p>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar certificado"
              onClick={() => previewDialog.current.close()}
            >
              <X size={20} />
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--subtle)] p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div>
                <p className="text-xs font-bold uppercase text-[var(--brand)]">
                  Institución Universitaria del Putumayo
                </p>
                <p className="mt-1 font-bold">{student.name} · {student.code}</p>
                <p className="muted text-xs">{currentMat.programa} · {currentMat.periodo}</p>
              </div>
              <div className="surface rounded-lg border p-2 text-center">
                <QrCode size={42} className="mx-auto text-[var(--brand)]" aria-hidden="true" />
                <span className="muted block text-[10px] font-bold">{currentMat.codigoVerificacion}</span>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {currentMat.dependencias.map(d => (
                <div key={d.id} className="surface flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs">
                  <strong>{d.nombre}</strong>
                  <span className="flex items-center gap-1 font-bold text-[var(--green)]">
                    <FileCheck2 size={13} aria-hidden="true" />
                    Aprobado
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="button outline" onClick={() => previewDialog.current.close()}>
              Cerrar
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                downloadPazYSalvoPdf(student, currentMat)
                setFeedback(`Paz y Salvo descargado (${currentMat.codigoVerificacion}).`)
              }}
            >
              <Download size={16} aria-hidden="true" />
              Descargar PDF
            </button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
