import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardFacturacion from './DashboardFacturacion'
import FacturacionListado from './FacturacionListado'
import FacturacionReportes from './FacturacionReportes'
import '../styles/pages/facturacion-main.css'

function FacturacionMain() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('dashboard')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/facturacion') {
      navigate('/facturacion/dashboard', { replace: true })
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
  const seccionesFacturacion = [
    { id: 'dashboard', label: 'Dashboard', path: '/facturacion/dashboard' },
    { id: 'listado', label: 'Carga', path: '/facturacion/listado' },
    { id: 'reportes', label: 'Reportes', path: '/facturacion/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'dashboard':
        return <DashboardFacturacion />
      case 'listado':
        return <FacturacionListado />
      case 'reportes':
        return <FacturacionReportes />
      default:
        return <DashboardFacturacion />
    }
  }

  return (
    <div className="facturacion-main-container">
      {/* Sidebar interno */}
      <aside className="facturacion-main-sidebar">
        <nav className="facturacion-main-nav">
          {seccionesFacturacion.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`facturacion-main-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="facturacion-main-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="facturacion-main-content">
        {renderComponent()}
      </main>
    </div>
  )
}

export default FacturacionMain
