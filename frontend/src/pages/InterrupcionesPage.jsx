import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Interrupciones from './Interrupciones'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function InterrupcionesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('interrupciones')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/interrupciones') {
      navigate('/interrupciones/listado', { replace: true })
      setCurrentComponent('interrupciones')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('interrupciones')
    } else {
      setCurrentComponent('interrupciones')
    }
  }, [location.pathname, navigate])

  const seccionesInterrupciones = [
    { id: 'interrupciones', label: 'Listado', path: '/interrupciones/listado' },
    { id: 'intentos', label: 'Intentos', path: '/interrupciones/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/interrupciones/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'interrupciones':
        return <Interrupciones />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Interrupciones />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesInterrupciones.map((seccion) => (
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

export default InterrupcionesPage
