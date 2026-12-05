import { useRef, useState } from 'react'
import { ChevronDown, ChevronsLeft, ChevronsRight, GraduationCap, Menu, Moon, Sun, X } from 'lucide-react'
import { NavLink, Outlet, matchPath, useLocation } from 'react-router-dom'
import { navigation, profileRoute } from './navigation'
import { student } from '../shared/student'
import { useTheme } from '../shared/useTheme'

function MenuLink({ item, compact = false, onNavigate }) {
  const { icon: Icon, path, label, soon } = item
  return (
    <NavLink className={Icon ? 'nav-link' : 'nav-link nav-child'} to={path} end
      title={compact ? label : undefined} onClick={onNavigate}>
      {Icon && <Icon size={19} aria-hidden="true" />}
      <span>{label}</span>
      {soon && <small className="soon">Pronto</small>}
    </NavLink>
  )
}

function Sidebar({ compact, onCollapse, onNavigate, mobile = false }) {
  const { pathname } = useLocation()
  const [closed, setClosed] = useState({})

  return (
    <div className={`sidebar ${compact ? 'sidebar-compact' : ''}`}>
      <div className="brand">
        <GraduationCap size={29} aria-hidden="true" />
        <div><strong>UniPutumayo</strong><small>Portal estudiantil</small></div>
        <button type="button" className="icon-button" onClick={onCollapse}
          aria-label={mobile ? 'Cerrar menú' : compact ? 'Expandir menú' : 'Contraer menú'}>
          {mobile ? <X size={18} /> : compact ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
        </button>
      </div>
      <nav aria-label="Navegación del estudiante">
        {navigation.map(item => {
          if (!item.children) return <MenuLink key={item.path} item={item} compact={compact} onNavigate={onNavigate} />
          const active = item.children.some(child => matchPath(child.path, pathname))
          const expanded = !compact && !closed[item.label]
          return (
            <div key={item.label} className="nav-group">
              <button className="nav-link" type="button" aria-expanded={expanded} data-active={active} title={item.label}
                onClick={compact ? onCollapse : () => setClosed(current => ({
                  ...current, [item.label]: !current[item.label],
                }))}>
                <item.icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
                <ChevronDown size={16} className="group-chevron" aria-hidden="true" />
              </button>
              {expanded && item.children.map(child => <MenuLink key={child.path} item={child} onNavigate={onNavigate} />)}
            </div>
          )
        })}
      </nav>
      <footer className="sidebar-footer">
        <strong>SIGEDIN Académico</strong><br />Institución Universitaria del Putumayo
      </footer>
    </div>
  )
}

export function Layout() {
  const [theme, toggleTheme] = useTheme()
  const [compact, setCompact] = useState(false)
  const drawer = useRef(null)
  const { pathname } = useLocation()
  const title = [...navigation.flatMap(item => item.children ?? [item]), profileRoute]
    .find(item => matchPath(item.path, pathname))?.title ?? 'Página no encontrada'
  const closeDrawer = () => drawer.current.close()

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <Sidebar compact={compact} onCollapse={() => setCompact(value => !value)} />
      </aside>
      <dialog ref={drawer} className="mobile-drawer" aria-label="Menú del estudiante"
        onClick={event => { if (event.target === event.currentTarget) closeDrawer() }}>
        <Sidebar mobile onCollapse={closeDrawer} onNavigate={closeDrawer} />
      </dialog>
      <div className="main-column">
        <header className="topbar">
          <button type="button" className="icon-button mobile-toggle" aria-label="Abrir menú"
            onClick={() => drawer.current.showModal()}><Menu size={22} /></button>
          <h1>{title}</h1>
          <button type="button" className="icon-button" onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Activar tema oscuro' : 'Activar tema claro'}>
            {theme === 'light' ? <Moon size={21} /> : <Sun size={21} />}
          </button>
          <details className="profile">
            <summary aria-label="Perfil estudiantil">
              <span className="avatar">{student.initials}</span>
              <span className="profile-name">{student.name}</span><ChevronDown size={15} />
            </summary>
            <div className="profile-panel surface">
              <strong>{student.name}</strong>
              <p className="muted">{student.code} · Estudiante</p>
              <p>{student.program}</p>
              <p className="muted">{student.semester} · {student.period}</p>
              <NavLink className="button outline mt-3" to={profileRoute.path}
                onClick={event => { event.currentTarget.closest('details').open = false }}>
                {profileRoute.label}
              </NavLink>
            </div>
          </details>
        </header>
        <main key={pathname}><Outlet /></main>
      </div>
    </div>
  )
}
