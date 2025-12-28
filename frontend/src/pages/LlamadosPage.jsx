import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Llamados from './Llamados'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function LlamadosPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('llamados')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/llamados') {
      navigate('/llamados/listado', { replace: true })
      setCurrentComponent('llamados')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('llamados')
    } else {
      setCurrentComponent('llamados')
    }
  }, [location.pathname, navigate])

  const seccionesLlamados = [
    { id: 'llamados', label: 'Listado', path: '/llamados/listado' },
    { id: 'intentos', label: 'Intentos', path: '/llamados/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/llamados/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'llamados':
        return <Llamados />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Llamados />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesLlamados.map((seccion) => (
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

      <main className="solicitudes-main">
        {renderComponent()}
      </main>
    </div>
  )
}

export default LlamadosPage
