import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Reposiciones from './Reposiciones'
import Intentos from './Intentos'
import Reportes from './Reportes'
import '../styles/pages/solicitudes.css'

function ReposicionesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('reposiciones')

  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/reposiciones') {
      navigate('/reposiciones/listado', { replace: true })
      setCurrentComponent('reposiciones')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.includes('listado')) {
      setCurrentComponent('reposiciones')
    } else {
      setCurrentComponent('reposiciones')
    }
  }, [location.pathname, navigate])

  const seccionesReposiciones = [
    { id: 'reposiciones', label: 'Listado', path: '/reposiciones/listado' },
    { id: 'intentos', label: 'Intentos', path: '/reposiciones/intentos' },
    { id: 'reportes', label: 'Reportes', path: '/reposiciones/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  const renderComponent = () => {
    switch(currentComponent) {
      case 'reposiciones':
        return <Reposiciones />
      case 'intentos':
        return <Intentos />
      case 'reportes':
        return <Reportes />
      default:
        return <Reposiciones />
    }
  }

  return (
    <div className="solicitudes-page-container">
      <aside className="solicitudes-sidebar">
        <nav className="solicitudes-nav">
          {seccionesReposiciones.map((seccion) => (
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

export default ReposicionesPage
