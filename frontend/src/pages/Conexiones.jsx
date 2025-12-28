import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardConexiones from './DashboardConexiones'
import SolicitudesConexion from './SolicitudesConexion'
import Intentos from './Intentos'
import ConexionesSeccion from './ConexionesSeccion'
import Reportes from './Reportes'
import '../styles/pages/conexiones.css'

function Conexiones() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentComponent, setCurrentComponent] = useState('dashboard')

  // Determinar qué componente mostrar basado en la ruta
  useEffect(() => {
    const pathname = location.pathname
    if (pathname === '/conexiones') {
      navigate('/conexiones/dashboard', { replace: true })
      setCurrentComponent('dashboard')
    } else if (pathname.endsWith('reportes')) {
      setCurrentComponent('reportes')
    } else if (pathname.endsWith('solicitudes')) {
      setCurrentComponent('solicitudes')
    } else if (pathname.endsWith('intentos')) {
      setCurrentComponent('intentos')
    } else if (pathname.endsWith('conexiones')) {
      setCurrentComponent('conexiones')
    } else if (pathname.includes('dashboard')) {
      setCurrentComponent('dashboard')
    } else {
      setCurrentComponent('dashboard')
    }
  }, [location.pathname, navigate])

  // Opciones del sidebar interno
  const seccionesConexiones = [
    { id: 'dashboard', label: 'Dashboard', path: '/conexiones/dashboard' },
    { id: 'solicitudes', label: 'Solicitudes de Conexión', path: '/conexiones/solicitudes' },
    { id: 'intentos', label: 'Intentos', path: '/conexiones/intentos' },
    { id: 'conexiones', label: 'Conexiones', path: '/conexiones/conexiones' },
    { id: 'reportes', label: 'Reportes', path: '/conexiones/reportes' },
  ]

  const isActive = (path) => location.pathname === path

  // Renderizar el componente correspondiente
  const renderComponent = () => {
    switch(currentComponent) {
      case 'dashboard':
        return <DashboardConexiones />
      case 'solicitudes':
        return <SolicitudesConexion />
      case 'intentos':
        return <Intentos />
      case 'conexiones':
        return <ConexionesSeccion />
      case 'reportes':
        return <Reportes />
      default:
        return <DashboardConexiones />
    }
  }

  return (
    <div className="conexiones-container">
      {/* Sidebar interno */}
      <aside className="conexiones-sidebar">
        <nav className="conexiones-nav">
          {seccionesConexiones.map((seccion) => (
            <a
              key={seccion.id}
              href={seccion.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(seccion.path)
              }}
              className={`conexiones-nav-link ${isActive(seccion.path) ? 'active' : ''}`}
            >
              <span className="conexiones-nav-label">{seccion.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="conexiones-main">
        {renderComponent()}
      </main>
    </div>
  )
}

export default Conexiones
