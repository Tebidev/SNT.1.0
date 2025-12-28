import React from 'react'
import { Link } from 'react-router-dom'
import '../styles/pages/dashboard.css'

function Dashboard() {
  return (
    <div className="dashboard-wrapper">
      <h1 className="dashboard-h1">
        Dashboard SNT
      </h1>
      <p className="dashboard-intro">
        Bienvenido al sistema de gestión de empresas distribuidoras
      </p>
      
      <div className="dashboard-grid">
        <Link 
          to="/empresas" 
          className="card-base dashboard-card-link dashboard-card-active"
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--primary-color)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)'
          }}
        >
          <h3>
            📊 Empresas
          </h3>
          <p>
            Gestiona todas las empresas distribuidoras registradas en el sistema
          </p>
        </Link>

        <div className="card-base dashboard-card dashboard-card-disabled">
          <h3>
            📋 Reportes
          </h3>
          <p>
            Próximamente...
          </p>
        </div>

        <div className="card-base dashboard-card dashboard-card-disabled">
          <h3>
            ⚙️ Configuración
          </h3>
          <p>
            Próximamente...
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
