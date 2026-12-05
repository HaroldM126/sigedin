import { useEffect, useRef, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Badge, Card, PageHeading } from '../../shared/ui'
import { student } from '../../shared/student'
import EditableFields from './EditableFields'
import InstitutionalAccount from './InstitutionalAccount'

const tabs = [
  ['personal', 'Información personal'],
  ['contact', 'Datos de contacto'],
  ['residence', 'Información de residencia'],
  ['account', 'Cuenta institucional y fotografía'],
  ['academic', 'Información académica y datos adicionales'],
]

const contactFields = [
  {
    key: 'email', label: 'Correo personal', type: 'email', verification: 'Pendiente de verificación', length: 254,
    help: 'Usa un correo ficticio, por ejemplo estudiante@example.org.',
    validate: value => /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) ? '' : 'Ingresa un correo válido, con usuario y dominio.',
  },
  {
    key: 'phone', label: 'Teléfono', type: 'tel', length: 18, help: 'Ingresa 10 dígitos. Puedes incluir espacios o guiones.',
    validate: value => /^[\d -]+$/.test(value) && value.replace(/[ -]/g, '').length === 10
      ? '' : 'El teléfono debe tener 10 dígitos.',
  },
]

const residenceFields = [
  {
    key: 'city', label: 'Municipio', length: 80, help: 'Escribe el nombre del municipio de residencia.',
    validate: value => (value.match(/\p{L}/gu)?.length ?? 0) >= 2 && /^[\p{L} .'-]+$/u.test(value)
      ? '' : 'Ingresa un municipio con al menos dos letras.',
  },
  {
    key: 'address', label: 'Dirección', length: 120, help: 'Usa una dirección ficticia con al menos cinco caracteres.',
    validate: value => value.length >= 5 ? '' : 'La dirección debe tener al menos cinco caracteres.',
  },
]

function RestrictedFields({ title, fields }) {
  return (
    <Card className="p-4 sm:p-5">
      <h2>{title}</h2>
      <p className="muted my-3">Para modificar los datos restringidos, acude a Admisiones y Registro.</p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {fields.map(([label, value]) => <div className="rounded-lg bg-[var(--subtle)] p-3" key={label}>
          <dt className="muted text-sm">{label}</dt>
          <dd className="font-semibold">{value}</dd>
          <dd className="mt-2"><Badge><LockKeyhole size={14} aria-hidden="true" /> No editable</Badge></dd>
        </div>)}
      </dl>
    </Card>
  )
}

export default function ProfilePage() {
  const [active, setActive] = useState(0)
  const buttons = useRef([])
  const [contact, setContact] = useState({ email: 'valentina.demo@example.org', phone: '300 000 0000' })
  const [residence, setResidence] = useState({ city: 'Mocoa', address: 'Calle Ficticia 00-00' })
  const [photoFile, setPhotoFile] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [linked, setLinked] = useState(false)

  useEffect(() => {
    const url = photoFile ? URL.createObjectURL(photoFile) : null
    setPhoto(url)
    return () => { if (url) URL.revokeObjectURL(url) }
  }, [photoFile])

  function handleTabKey(event) {
    const last = tabs.length - 1
    const nextIndex = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (nextIndex === undefined) return
    event.preventDefault()
    setActive(nextIndex)
    buttons.current[nextIndex].focus()
  }

  const panels = [
    <RestrictedFields title="Información personal" fields={[
      ['Nombre completo', student.name], ['Identificación de demostración', student.code],
    ]} />,
    <EditableFields title="Datos de contacto" fields={contactFields} values={contact} onSave={setContact} />,
    <EditableFields title="Información de residencia" fields={residenceFields} values={residence} onSave={setResidence} />,
    <InstitutionalAccount photo={photo} onPhotoChange={setPhotoFile} linked={linked} onLinkChange={setLinked} />,
    <RestrictedFields title="Información académica y datos adicionales" fields={[
      ['Programa', student.program], ['Semestre', student.semester], ['Grupo', student.group],
      ['Período académico', student.period], ['Plan de estudios', student.plan], ['Estado', student.status],
    ]} />,
  ]

  return (
    <div className="content narrow">
      <PageHeading title="Perfil estudiantil" subtitle="Datos de demostración. Los cambios se mantienen mientras permaneces en Mis datos." />
      <div role="tablist" aria-label="Secciones de Mis datos"
        className="surface mb-4 flex flex-wrap gap-1 rounded-xl border p-2" onKeyDown={handleTabKey}>
        {tabs.map(([id, label], index) => <button key={id} type="button" role="tab" id={`profile-tab-${id}`}
          ref={element => { buttons.current[index] = element }}
          aria-selected={active === index} aria-controls={`profile-panel-${id}`} tabIndex={active === index ? 0 : -1}
          className="min-h-10 rounded-md border border-transparent px-3 py-1 text-left font-semibold hover:bg-[var(--subtle)] aria-selected:border-[var(--brand)] aria-selected:bg-[var(--subtle)] aria-selected:text-[var(--brand)]"
          onClick={() => setActive(index)}>{label}</button>)}
      </div>
      {tabs.map(([id], index) => <div key={id} id={`profile-panel-${id}`} role="tabpanel"
        aria-labelledby={`profile-tab-${id}`} tabIndex={0} hidden={active !== index}>{panels[index]}</div>)}
    </div>
  )
}
