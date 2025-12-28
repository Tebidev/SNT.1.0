import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardReclamos from './DashboardReclamos'
import ReclamosListado from './ReclamosListado'
import ReclamosReportes from './ReclamosReportes'
import '../styles/pages/reclamos-main.css'

function ReclamosMain() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('dashboard')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/reclamos') {
      navigate('/reclamos/dashboard', { replace: true })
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
  const seccionesReclamos = [
    { id: 'dashboard', label: 'Dashboard', path: '/reclamos/dashboard' },
    { id: 'listado', label: 'Carga', path: '/reclamos/listado' },
    { id: 'reportes', label: 'Reportes', path: '/reclamos/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'dashboard':
        return <DashboardReclamos />
      case 'listado':
        return <ReclamosListado />
      case 'reportes':
        return <ReclamosReportes />
      default:
        return <DashboardReclamos />
    }
  }

  return (
    <div className="reclamos-main-container">
      {/* Sidebar interno */}
      <aside className="reclamos-main-sidebar">
        <nav className="reclamos-main-nav">
          {seccionesReclamos.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`reclamos-main-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="reclamos-main-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="reclamos-main-content">
        {renderComponent()}
      </main>
    </div>
  )
}

export default ReclamosMain
