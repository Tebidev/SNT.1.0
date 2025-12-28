import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardSolicitudes from './DashboardSolicitudes'
import SolicitudesListado from './SolicitudesListado'
import SolicitudesReportes from './SolicitudesReportes'
import '../styles/pages/solicitudes-main.css'

function SolicitudesMain() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('dashboard')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/solicitudes') {
      navigate('/solicitudes/dashboard', { replace: true })
      setCurrentComponent('dashboard')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('listado')) {
      setCurrentComponent('listado')
    } else if (pathname.includes('dashboard')) {
      setCurrentComponent('dashboard')
    } else {
      setCurrentComponent('dashboard')
    }
  }, [location.pathname, navigate])

  // Opciones del sidebar interno
  const seccionesSolicitudes = [
    { id: 'dashboard', label: 'Dashboard', path: '/solicitudes/dashboard' },
    { id: 'listado', label: 'Carga', path: '/solicitudes/listado' },
    { id: 'reportes', label: 'Reportes', path: '/solicitudes/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'dashboard':
        return <DashboardSolicitudes />
      case 'listado':
        return <SolicitudesListado />
      case 'reportes':
        return <SolicitudesReportes />
      default:
        return <DashboardSolicitudes />
    }
  }

  return (
    <div className="solicitudes-main-container">
      {/* Sidebar interno */}
      <aside className="solicitudes-main-sidebar">
        <nav className="solicitudes-main-nav">
          {seccionesSolicitudes.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`solicitudes-main-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="solicitudes-main-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="solicitudes-main-content">
        {renderComponent()}
      </main>
    </div>
  )
}

export default SolicitudesMain
