import { useState } from 'react'
import { Camera, Link2, LockKeyhole } from 'lucide-react'
import { Badge, Card } from '../../shared/ui'
import { student } from '../../shared/student'

const imageTypes = ['image/jpeg', 'image/png', 'image/webp']

export default function InstitutionalAccount({ photo, onPhotoChange, linked, onLinkChange }) {
  const [photoFeedback, setPhotoFeedback] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [loading, setLoading] = useState(false)

  async function savePhoto(event) {
    event.preventDefault()
    const form = event.currentTarget
    const file = form.elements.photo.files[0]
    setPhotoFeedback('')
    if (!file || !imageTypes.includes(file.type) || file.size > 2 * 1024 * 1024) {
      setPhotoError('Selecciona una imagen JPG, PNG o WebP de hasta 2 MB.')
      return
    }
    setPhotoError('')
    setLoading(true)
    const url = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      onPhotoChange(file)
      form.reset()
      setPhotoFeedback('Fotografía de demostración guardada para esta visita.')
    } catch {
      setPhotoError('No se pudo leer la imagen. Selecciona un archivo válido.')
    } finally {
      URL.revokeObjectURL(url)
      setLoading(false)
    }
  }

  return (
    <Card className="space-y-5 p-4 sm:p-5">
      <h2>Cuenta institucional y fotografía</h2>
      <div className="rounded-lg bg-[var(--subtle)] p-3">
        <p className="muted text-sm">Correo institucional</p>
        <p className="font-semibold [overflow-wrap:anywhere]">estudiante.demo@example.org</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge tone="success">Verificado en la demo</Badge>
          <Badge><LockKeyhole size={14} aria-hidden="true" /> No editable</Badge>
        </div>
      </div>
      <p className="muted text-sm">Para actualizar el correo institucional, acude a Admisiones y Registro.</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold">Cuenta de Google</h3>
          <p role="status" className="muted">{linked ? 'Vinculación simulada activa' : 'Sin vinculación simulada'}</p>
        </div>
        <button className="button outline" type="button" onClick={() => onLinkChange(!linked)}>
          <Link2 size={16} aria-hidden="true" /> {linked ? 'Quitar vínculo de ejemplo' : 'Simular vinculación'}
        </button>
      </div>
      <form className="space-y-2 border-t border-[var(--border)] pt-4" onSubmit={savePhoto} noValidate>
        <div className="flex items-center gap-3">
          {photo ? <img className="h-16 w-16 rounded-lg object-cover" src={photo} alt="Fotografía de carnet de demostración" />
            : <span className="avatar h-12 w-12" aria-hidden="true">{student.initials}</span>}
          <label htmlFor="profile-photo" className="font-bold">Fotografía del carnet</label>
        </div>
        <p id="photo-help" className="muted">Usa una imagen ficticia en formato JPG, PNG o WebP de hasta 2 MB.</p>
        <input className="field" id="profile-photo" name="photo" type="file" disabled={loading}
          accept={imageTypes.join(',')} aria-describedby={photoError ? 'photo-help photo-error' : 'photo-help'}
          aria-invalid={Boolean(photoError)} onChange={() => { setPhotoError(''); setPhotoFeedback('') }} />
        {photoError && <p id="photo-error" role="alert" className="font-semibold">{photoError}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="button" type="submit" disabled={loading}><Camera size={16} aria-hidden="true" />
            {loading ? 'Validando imagen…' : 'Guardar fotografía'}
          </button>
          {photo && <button type="button" className="button outline" disabled={loading} onClick={() => {
            onPhotoChange(null)
            setPhotoFeedback('Fotografía de demostración retirada.')
          }}>Retirar fotografía</button>}
        </div>
        <p role="status" className="font-semibold">{photoFeedback}</p>
      </form>
    </Card>
  )
}
