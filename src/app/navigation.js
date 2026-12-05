import { BookOpen, ClipboardList, House, Settings, ChartNoAxesColumn, GraduationCap, Heart, FilePenLine, HandHeart } from 'lucide-react'
import HomePage from '../features/inicio/Page'
import RequirementsPage from '../features/requisitos/Page'
import StudyPlanPage from '../features/plan/Page'
import RegistrationPage from '../features/unidades/Page'
import GradesPage from '../features/notas/Page'
import CoursesPage from '../features/cursos/Page'
import WellbeingPage from '../features/bienestar/Page'
import ProposalPage from '../features/propuesta/Page'
import SocialHoursPage from '../features/horas-sociales/Page'
import RequestsPage from '../features/solicitudes/Page'
import ClearancePage from '../features/paz-y-salvo/Page'
import ProfilePage from '../features/mis-datos/Page'

export const profileRoute = { path: '/mis-datos', label: 'Mis datos', title: 'Mis datos', Page: ProfilePage }

export const navigation = [
  { path: '/', label: 'Inicio', title: 'Inicio', icon: House, Page: HomePage },
  {
    label: 'Matrícula', icon: ClipboardList, children: [
      { path: '/requisitos', label: 'Req. Inscripción y Matrícula', title: 'Requisitos', Page: RequirementsPage },
      { path: '/registro-de-unidades-y-horario', label: 'Reg. de Unidades y Horario', title: 'Reg. de Unidades y Horario', Page: RegistrationPage, soon: true },
    ],
  },
  { path: '/plan-de-estudios', label: 'Plan de Estudios', title: 'Plan de estudios', icon: BookOpen, Page: StudyPlanPage },
  { path: '/notas', label: 'Notas y boletín', title: 'Notas y boletín', icon: ChartNoAxesColumn, Page: GradesPage },
  { path: '/cursos-requisito-grado', label: 'Cursos Req. Grado', title: 'Cursos Req. Grado', icon: GraduationCap, Page: CoursesPage },
  { path: '/bienestar-universitario', label: 'Actividades Bienestar U.', title: 'Actividades Bienestar U.', icon: Heart, Page: WellbeingPage },
  { path: '/propuesta-de-grado', label: 'Inscribir Propuesta Grado', title: 'Inscribir Propuesta Grado', icon: FilePenLine, Page: ProposalPage },
  { path: '/horas-sociales', label: 'Horas sociales (Ciecyt)', title: 'Horas sociales (Ciecyt)', icon: HandHeart, Page: SocialHoursPage },
  {
    label: 'Servicios en Línea', icon: Settings, children: [
      { path: '/solicitudes', label: 'Solicitudes', title: 'Solicitudes', Page: RequestsPage },
      { path: '/paz-y-salvo', label: 'Paz y Salvo', title: 'Paz y Salvo', Page: ClearancePage },
    ],
  },
]
