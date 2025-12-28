import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import { solicitudService } from '../services/solicitudService'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import Chart from 'chart.js/auto'
import '../styles/pages/dashboard-solicitudes.css'

function DashboardSolicitudes() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [kpis, setKpis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [chartDataEstado, setChartDataEstado] = useState(null)
  const [chartDataEmpresa, setChartDataEmpresa] = useState(null)
  const [chartDataTipo, setChartDataTipo] = useState(null)
  const [chartDataTiendapo, setChartDataTiendapo] = useState(null)

  const cargarKPIs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await solicitudService.getKpis(empresaActual?.empresa_id, periodoActual)
      setKpis(data)
      procesarDatos(data)
    } catch (err) {
      console.error('Error al cargar KPIs:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [empresaActual?.empresa_id, periodoActual])

  const procesarDatos = (datos) => {
    // Gráfico por Estado
    if (datos.por_estado) {
      const estados = Object.keys(datos.por_estado)
      const valores = Object.values(datos.por_estado)
      const colores = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
      
      setChartDataEstado({
        labels: estados,
        datasets: [{
          data: valores,
          backgroundColor: colores.slice(0, estados.length),
          borderColor: '#1C2430',
          borderWidth: 2
        }]
      })
    }

    // Gráfico por Empresa
    if (datos.por_empresa) {
      const empresas = Object.keys(datos.por_empresa)
      const valores = Object.values(datos.por_empresa)
      const colores = ['#5C3F0D', '#001F40', '#1A2A16', '#4A0000', '#2A3F5F']
      
      setChartDataEmpresa({
        labels: empresas,
        datasets: [{
          label: 'Cantidad de Solicitudes',
          data: valores,
          backgroundColor: colores.slice(0, empresas.length),
          borderColor: '#FFFFFF',
          borderWidth: 1
        }]
      })
    }

    // Gráfico por Tipo de Solicitud
    if (datos.por_tipo_solicitud) {
      const tipos = Object.keys(datos.por_tipo_solicitud)
      const valores = Object.values(datos.por_tipo_solicitud)
      const colores = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
      
      setChartDataTipo({
        labels: tipos,
        datasets: [{
          label: 'Cantidad',
          data: valores,
          backgroundColor: colores.slice(0, tipos.length),
          borderColor: '#1C2430',
          borderWidth: 2
        }]
      })
    }

    // Gráfico por Tipo de Ingreso
    if (datos.por_tipo_ingreso) {
      const tipos = Object.keys(datos.por_tipo_ingreso)
      const valores = Object.values(datos.por_tipo_ingreso)
      const colores = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
      
      setChartDataTiendapo({
        labels: tipos,
        datasets: [{
          label: 'Cantidad',
          data: valores,
          backgroundColor: colores.slice(0, tipos.length),
          borderColor: '#1C2430',
          borderWidth: 2
        }]
      })
    }
  }

  useEffect(() => {
    cargarKPIs()
  }, [cargarKPIs])

  useEffect(() => {
    const handleEmpresaChanged = () => {
      cargarKPIs()
    }

    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado')
      setPeriodoActual(nuevoPeriodo || '')
    }
    
    window.addEventListener('empresaChanged', handleEmpresaChanged)
    window.addEventListener('periodoChanged', handlePeriodoChanged)
    
    return () => {
      window.removeEventListener('empresaChanged', handleEmpresaChanged)
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [cargarKPIs])

  if (loading) {
    return <div className="dashboard-solicitudes-loading">Cargando dashboard...</div>
  }

  if (error && !kpis) {
    return <div className="dashboard-solicitudes-error">Error: {error}</div>
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#FFFFFF',
          font: {
            size: 12,
            family: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          color: '#FFFFFF'
        },
        grid: {
          color: '#2A3F5F'
        }
      },
      x: {
        ticks: {
          color: '#FFFFFF'
        },
        grid: {
          color: '#2A3F5F'
        }
      }
    }
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#FFFFFF',
          font: {
            size: 12,
            family: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
          },
          padding: 15
        }
      }
    }
  }

  return (
    <div className="dashboard-solicitudes-wrapper">
      <h2 className="dashboard-solicitudes-title">Dashboard de Solicitudes</h2>

      {/* KPIs principales */}
      {kpis && (
        <div className="dashboard-solicitudes-kpis">
          <div className="dashboard-solicitudes-kpi-card">
            <div className="kpi-icon">📊</div>
            <div className="kpi-content">
              <div className="kpi-value">{kpis.total_solicitudes}</div>
              <div className="kpi-label">Total Solicitudes</div>
            </div>
          </div>

          <div className="dashboard-solicitudes-kpi-card">
            <div className="kpi-icon">✓</div>
            <div className="kpi-content">
              <div className="kpi-value">{kpis.en_plazo?.SI || 0}</div>
              <div className="kpi-label">En Plazo</div>
            </div>
          </div>

          <div className="dashboard-solicitudes-kpi-card">
            <div className="kpi-icon">⏰</div>
            <div className="kpi-content">
              <div className="kpi-value">{kpis.en_plazo?.NO || 0}</div>
              <div className="kpi-label">Fuera de Plazo</div>
            </div>
          </div>

          <div className="dashboard-solicitudes-kpi-card">
            <div className="kpi-icon">📈</div>
            <div className="kpi-content">
              <div className="kpi-value">{kpis.tasa_cumplimiento || 0}%</div>
              <div className="kpi-label">Tasa Cumplimiento</div>
            </div>
          </div>

          <div className="dashboard-solicitudes-kpi-card">
            <div className="kpi-icon">⏱️</div>
            <div className="kpi-content">
              <div className="kpi-value">{kpis.promedio_dias || 0}</div>
              <div className="kpi-label">Promedio Días</div>
            </div>
          </div>
        </div>
      )}

      {/* Gráficos */}
      <div className="dashboard-solicitudes-charts">
        <div className="dashboard-solicitudes-chart-card">
          <h3 className="chart-title">Solicitudes por Estado</h3>
          {chartDataEstado && (
            <div className="chart-container">
              <Doughnut data={chartDataEstado} options={doughnutOptions} />
            </div>
          )}
        </div>

        <div className="dashboard-solicitudes-chart-card">
          <h3 className="chart-title">Solicitudes por Empresa</h3>
          {chartDataEmpresa && (
            <div className="chart-container">
              <Bar data={chartDataEmpresa} options={chartOptions} />
            </div>
          )}
        </div>

        <div className="dashboard-solicitudes-chart-card">
          <h3 className="chart-title">Solicitudes por Tipo</h3>
          {chartDataTipo && (
            <div className="chart-container">
              <Doughnut data={chartDataTipo} options={doughnutOptions} />
            </div>
          )}
        </div>

        <div className="dashboard-solicitudes-chart-card">
          <h3 className="chart-title">Solicitudes por Tipo de Ingreso</h3>
          {chartDataTiendapo && (
            <div className="chart-container">
              <Bar data={chartDataTiendapo} options={chartOptions} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardSolicitudes
