import React from 'react'
import { Link } from 'react-router-dom'
import '../styles/pages/notfound.css'

function NotFound() {
  return (
    <div className="notfound-wrapper">
      <div className="notfound-container">
        <h1 className="notfound-h1">
          404
        </h1>
        <h2 className="notfound-h2">
          Página no encontrada
        </h2>
        <p className="notfound-p">
          La página que buscas no existe o ha sido movida
        </p>
        
        <Link 
          to="/" 
          className="notfound-link"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#1e40af'
            e.currentTarget.style.transform = 'translateY(-2px)'
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary-color)'
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          ← Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export default NotFound
