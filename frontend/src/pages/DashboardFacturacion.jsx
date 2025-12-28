import React, { useState, useEffect } from 'react'
import '../styles/pages/dashboard-facturacion.css'

function DashboardFacturacion() {
  const [kpis, setKpis] = useState({
    total_facturado: 0,
    facturas_pendientes: 0,
    facturas_pagadas: 0,
    monto_cobrado: 0
  })

  useEffect(() => {
    // Placeholder - actualizar cuando el backend esté listo
    setKpis({
      total_facturado: 2850000,
      facturas_pendientes: 145,
      facturas_pagadas: 892,
      monto_cobrado: 2650000
    })
  }, [])

  return (
    <div className="dashboard-facturacion">
      <h1>Dashboard de Facturación</h1>

      <div className="kpi-container">
        <div className="kpi-card">
          <div className="kpi-label">Total Facturado</div>
          <div className="kpi-value">${kpis.total_facturado.toLocaleString()}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pendientes de Pago</div>
          <div className="kpi-value pending">{kpis.facturas_pendientes}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Facturas Pagadas</div>
          <div className="kpi-value resolved">{kpis.facturas_pagadas}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monto Cobrado</div>
          <div className="kpi-value">${kpis.monto_cobrado.toLocaleString()}</div>
        </div>
      </div>

      <div className="charts-container">
        <div className="chart-card">
          <h3>Facturación por Mes</h3>
          <div className="chart-placeholder">Gráfico temporal</div>
        </div>
        <div className="chart-card">
          <h3>Estado de Pagos</h3>
          <div className="chart-placeholder">Gráfico de estados</div>
        </div>
        <div className="chart-card">
          <h3>Facturación por Empresa</h3>
          <div className="chart-placeholder">Gráfico por empresa</div>
        </div>
        <div className="chart-card">
          <h3>Cobranza</h3>
          <div className="chart-placeholder">Gráfico de cobranza</div>
        </div>
      </div>
    </div>
  )
}

export default DashboardFacturacion
