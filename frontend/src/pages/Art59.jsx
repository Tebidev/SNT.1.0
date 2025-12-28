import React, { useState } from 'react'
import '../styles/pages/art59.css'

function Art59() {
  const [seccionActiva, setSeccionActiva] = useState('solicitudes')

  // Opciones del sidebar interno
  const seccionesArt59 = [
    { id: 'solicitudes', label: 'Solicitudes', title: 'Solicitudes' },
    { id: 'intentos', label: 'Intentos', title: 'Intentos' },
    { id: 'conexiones', label: 'Conexiones', title: 'Conexiones' },
    { id: 'reportes', label: 'Reportes', title: 'Reportes' },
  ]

  const renderSeccion = () => {
    const seccion = seccionesArt59.find(s => s.id === seccionActiva)
    return (
      <div className="seccion-contenido">
        <h2>{seccion.title}</h2>
        <p>Contenido del {seccion.label}</p>
        <p>Esta es una sección placeholder. Aquí irá el contenido específico del artículo.</p>
      </div>
    )
  }

  return (
    <div className="art59-container">
      {/* Sidebar interno */}
      <aside className="art59-sidebar">
        <nav className="art59-nav">
          {seccionesArt59.map((seccion) => (
            <button
              key={seccion.id}
              className={`art59-nav-link ${seccionActiva === seccion.id ? 'active' : ''}`}
              onClick={() => setSeccionActiva(seccion.id)}
            >
              <span className="art59-nav-label">{seccion.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Contenido principal */}
      <main className="art59-main">
        {renderSeccion()}
      </main>
    </div>
  )
}

export default Art59
