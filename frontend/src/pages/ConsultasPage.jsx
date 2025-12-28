import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Consultas from './Consultas'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function ConsultasPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('consultas')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/consultas') {
      navigate('/consultas/listado', { replace: true })
      setCurrentComponent('consultas')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('consultas')
    } else {
      setCurrentComponent('consultas')
    }
  }, [location.pathname, navigate])

  const seccionesConsultas = [
    { id: 'consultas', label: 'Listado', path: '/consultas/listado' },
    { id: 'intentos', label: 'Intentos', path: '/consultas/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/consultas/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'consultas':
        return <Consultas />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Consultas />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesConsultas.map((seccion) => (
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

export default ConsultasPage
