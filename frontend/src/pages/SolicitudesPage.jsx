import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Solicitudes from './Solicitudes'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function SolicitudesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('solicitudes')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/solicitudes') {
      navigate('/solicitudes/listado', { replace: true })
      setCurrentComponent('solicitudes')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('solicitudes')
    } else {
      setCurrentComponent('solicitudes')
    }
  }, [location.pathname, navigate])

  // Opciones del sidebar interno
  const seccionesSolicitudes = [
    { id: 'solicitudes', label: 'Listado', path: '/solicitudes/listado' },
    { id: 'intentos', label: 'Intentos', path: '/solicitudes/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/solicitudes/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'solicitudes':
        return <Solicitudes />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Solicitudes />
    }
  }

  return (
    <div className="solicitudes-page-container">
      {/* Sidebar interno */}
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesSolicitudes.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`solicitudes-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="solicitudes-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="solicitudes-main">
        {renderComponent()}
      </main>
    </div>
  )
}

export default SolicitudesPage
