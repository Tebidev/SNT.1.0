import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Pagos from './Pagos'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function PagosPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('pagos')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/pagos') {
      navigate('/pagos/listado', { replace: true })
      setCurrentComponent('pagos')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('pagos')
    } else {
      setCurrentComponent('pagos')
    }
  }, [location.pathname, navigate])

  const seccionesPagos = [
    { id: 'pagos', label: 'Listado', path: '/pagos/listado' },
    { id: 'intentos', label: 'Intentos', path: '/pagos/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/pagos/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'pagos':
        return <Pagos />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Pagos />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesPagos.map((seccion) => (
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

export default PagosPage
