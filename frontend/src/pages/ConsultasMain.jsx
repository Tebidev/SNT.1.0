import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardConsultas from './DashboardConsultas'
import ConsultasListado from './ConsultasListado'
import ConsultasReportes from './ConsultasReportes'
import '../styles/pages/consultas-main.css'

function ConsultasMain() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('dashboard')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/consultas') {
      navigate('/consultas/dashboard', { replace: true })
      setCurrentComponent('dashboard')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('data')) {
      setCurrentComponent('data')
    } else if (pathname.includes('dashboard')) {
      setCurrentComponent('dashboard')
    } else {
      setCurrentComponent('dashboard')
    }
  }, [location.pathname, navigate])

  // Opciones del sidebar interno
  const seccionesConsultas = [
    { id: 'dashboard', label: 'Dashboard', path: '/consultas/dashboard' },
    { id: 'data', label: 'Data', path: '/consultas/data' },
    { id: 'reportes', label: 'Reportes', path: '/consultas/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'dashboard':
        return <DashboardConsultas />
      case 'data':
        return <ConsultasListado />
      case 'reportes':
        return <ConsultasReportes />
      default:
        return <DashboardConsultas />
    }
  }

  return (
    <div className="consultas-main-container">
      {/* Sidebar interno */}
      <aside className="consultas-main-sidebar">
        <nav className="consultas-main-nav">
          {seccionesConsultas.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`consultas-main-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="consultas-main-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="consultas-main-content">
        {renderComponent()}
      </main>
    </div>
  )
}

export default ConsultasMain
