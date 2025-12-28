import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Reclamos from './Reclamos'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function ReclamosPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('reclamos')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/reclamos') {
      navigate('/reclamos/listado', { replace: true })
      setCurrentComponent('reclamos')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('reclamos')
    } else {
      setCurrentComponent('reclamos')
    }
  }, [location.pathname, navigate])

  const seccionesReclamos = [
    { id: 'reclamos', label: 'Listado', path: '/reclamos/listado' },
    { id: 'intentos', label: 'Intentos', path: '/reclamos/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/reclamos/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'reclamos':
        return <Reclamos />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Reclamos />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesReclamos.map((seccion) => (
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

export default ReclamosPage
