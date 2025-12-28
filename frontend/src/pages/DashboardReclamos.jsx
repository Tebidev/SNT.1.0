import React, { useState, useEffect } from 'react'
import '../styles/pages/dashboard-reclamos.css'

function DashboardReclamos() {
  const [kpis, setKpis] = useState({
    total: 0,
    pendientes: 0,
    resueltos: 0,
    promedio_resolucion: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchKpis()
  }, [])

  const fetchKpis = async () => {
    try {
      // Placeholder - actualizar cuando el backend esté listo
      setKpis({
        total: 245,
        pendientes: 58,
        resueltos: 187,
        promedio_resolucion: 12.5
      })
    } catch (error) {
      console.error('Error fetching KPIs:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-reclamos">
      <h1>Dashboard de Reclamos</h1>

      <div className="kpi-container">
        <div className="kpi-card">
          <div className="kpi-label">Total Reclamos</div>
          <div className="kpi-value">{kpis.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pendientes</div>
          <div className="kpi-value pending">{kpis.pendientes}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Resueltos</div>
          <div className="kpi-value resolved">{kpis.resueltos}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Prom. Resolución (días)</div>
          <div className="kpi-value">{kpis.promedio_resolucion}</div>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-card">
          <h3>Reclamos por Estado</h3>
          <div className="chart-placeholder">Gráfico de estados</div>
        </div>
        <div className="chart-card">
          <h3>Reclamos por Mes</h3>
          <div className="chart-placeholder">Gráfico temporal</div>
        </div>
        <div className="chart-card">
          <h3>Reclamos por Tipo</h3>
          <div className="chart-placeholder">Gráfico de tipos</div>
        </div>
        <div className="chart-card">
          <h3>Tasa de Resolución</h3>
          <div className="chart-placeholder">Gráfico de tasas</div>
        </div>
      </div>
    </div>
  )
}

export default DashboardReclamos
