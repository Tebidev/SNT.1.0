import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Facturacion from './Facturacion'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function FacturacionPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('facturacion')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/facturacion') {
      navigate('/facturacion/listado', { replace: true })
      setCurrentComponent('facturacion')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('facturacion')
    } else {
      setCurrentComponent('facturacion')
    }
  }, [location.pathname, navigate])

  const seccionesFacturacion = [
    { id: 'facturacion', label: 'Listado', path: '/facturacion/listado' },
    { id: 'intentos', label: 'Intentos', path: '/facturacion/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/facturacion/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'facturacion':
        return <Facturacion />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Facturacion />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesFacturacion.map((seccion) => (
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

export default FacturacionPage
