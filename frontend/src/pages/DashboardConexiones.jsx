import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import '../styles/pages/dashboard-conexiones.css'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title)

function DashboardConexiones() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalSolicitudes: 0,
    solicitudesConIntentos: 0,
    solicitudesConectadas: 0,
    solicitudesPendientes: 0,
  })

  // Mapeo de colores profesionales por empresa
  const empresaColores = {
    '99': { primary: '#3B82F6', secondary: '#60A5FA', accent: '#EF4444', light: '#DBEAFE' },
    '1': { primary: '#F59E0B', secondary: '#FBBF24', accent: '#EF4444', light: '#FEF3C7' },
    '2': { primary: '#06B6D4', secondary: '#22D3EE', accent: '#EF4444', light: '#CFFAFE' },
    '4': { primary: '#10B981', secondary: '#34D399', accent: '#EF4444', light: '#D1FAE5' },
    '3': { primary: '#EF5350', secondary: '#EF9A9A', accent: '#FF9800', light: '#FFEBEE' }
  }

  const colorActual = empresaActual && empresaColores[empresaActual.cd_empresa]
    ? empresaColores[empresaActual.cd_empresa]
    : empresaColores['99']

  const cargarDatos = useCallback(async (periodoParam = periodoActual) => {
    try {
      setLoading(true)

      // Construir URL del nuevo endpoint KPIs
      let urlKpis = `http://localhost:5000/api/v1/conexiones/kpis`
      const params = new URLSearchParams()
      
      if (empresaActual && empresaActual.empresa_id) {
        params.append('empresa_id', empresaActual.empresa_id)
      }
      if (periodoParam) {
        params.append('periodo', periodoParam)
      }
      
      if (params.toString()) {
        urlKpis += '?' + params.toString()
      }

      console.log('Cargando datos para período:', periodoParam, 'URL:', urlKpis)

      const responseKpis = await fetch(urlKpis)
      const dataKpis = await responseKpis.json()
      
      if (dataKpis.success && dataKpis.data) {
        const newStats = {
          totalSolicitudes: dataKpis.data.total_solicitudes || 0,
          solicitudesConIntentos: dataKpis.data.solicitudes_con_intentos || 0,
          solicitudesConectadas: dataKpis.data.solicitudes_conectadas || 0,
          solicitudesPendientes: dataKpis.data.solicitudes_pendientes || 0
        }

        setStats(newStats)
      } else {
        console.error('Error en respuesta KPIs:', dataKpis)
        setStats({
          totalSolicitudes: 0,
          solicitudesConIntentos: 0,
          solicitudesConectadas: 0,
          solicitudesPendientes: 0
        })
      }
    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err)
      setStats({
        totalSolicitudes: 0,
        solicitudesConIntentos: 0,
        solicitudesConectadas: 0,
        solicitudesPendientes: 0
      })
    } finally {
      setLoading(false)
    }
  }, [empresaActual, periodoActual])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  useEffect(() => {
    // Reload data whenever periodo changes
    cargarDatos(periodoActual)
  }, [periodoActual])

  useEffect(() => {
    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      setPeriodoActual(nuevoPeriodo)
    }

    window.addEventListener('periodoChanged', handlePeriodoChanged)
    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [])

  if (loading) {
    return (
      <div className="dashboard-conexiones-container">
        <h2 className="dashboard-conexiones-title">Dashboard</h2>
        <div className="dashboard-loading">Cargando datos...</div>
      </div>
    )
  }

  const porcentajeConIntentos = stats.totalSolicitudes > 0 
    ? ((stats.solicitudesConIntentos / stats.totalSolicitudes) * 100).toFixed(1)
    : 0

  const porcentajeConectadas = stats.totalSolicitudes > 0
    ? ((stats.solicitudesConectadas / stats.totalSolicitudes) * 100).toFixed(1)
    : 0

  const porcentajePendientes = stats.totalSolicitudes > 0
    ? ((stats.solicitudesPendientes / stats.totalSolicitudes) * 100).toFixed(1)
    : 0

  // Datos para gráfico de donuts (estado de conexión)
  const estadoConexionData = {
    labels: ['Conectadas', 'Pendientes'],
    datasets: [{
      data: [
        stats.solicitudesConectadas || 0, 
        stats.solicitudesPendientes || 0
      ],
      backgroundColor: [
        colorActual.primary,
        'rgba(229, 231, 235, 0.5)'
      ],
      borderColor: ['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)'],
      borderWidth: 3,
      borderRadius: 6,
      hoverBorderWidth: 4,
      hoverOffset: 8
    }]
  }

  // Datos para gráfico de donuts (solicitudes con intentos)
  const intentosConexionData = {
    labels: ['Con Intentos', 'Sin Intentos'],
    datasets: [{
      data: [
        stats.solicitudesConIntentos || 0,
        Math.max(0, (stats.totalSolicitudes || 0) - (stats.solicitudesConIntentos || 0))
      ],
      backgroundColor: [
        colorActual.secondary,
        'rgba(229, 231, 235, 0.5)'
      ],
      borderColor: ['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.1)'],
      borderWidth: 3,
      borderRadius: 6,
      hoverBorderWidth: 4,
      hoverOffset: 8
    }]
  }

  // Datos para gráfico de barras (resumen)
  const resumenData = {
    labels: ['Total', 'Con Intentos', 'Conectadas', 'Pendientes'],
    datasets: [{
      label: 'Cantidad de Solicitudes',
      data: [
        stats.totalSolicitudes || 0,
        stats.solicitudesConIntentos || 0,
        stats.solicitudesConectadas || 0,
        stats.solicitudesPendientes || 0
      ],
      backgroundColor: [colorActual.primary, colorActual.secondary, colorActual.accent, 'var(--color-light)'],
      borderColor: 'var(--border)',
      borderWidth: 1.5,
      borderRadius: 4
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'var(--text-primary)',
          font: { 
            size: 14, 
            weight: '600',
            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          generateLabels: (chart) => {
            const datasets = chart.data.datasets
            const labels = chart.data.labels || []
            return labels.map((label, i) => ({
              text: label,
              fillStyle: datasets[0].backgroundColor[i],
              hidden: false,
              index: i,
              pointStyle: 'circle'
            }))
          }
        },
        position: 'bottom'
      },
      tooltip: {
        enabled: true,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13 },
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0)
            const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0
            return `${context.label}: ${context.parsed} (${percentage}%)`
          }
        }
      }
    }
  }

  return (
    <div className="dashboard-conexiones-container">
      <div className="dashboard-header">
        <h2 className="dashboard-conexiones-title">
          Dashboard Conexiones
        </h2>
        {empresaActual && (
          <div className="dashboard-empresa-badge">
            <span className="badge-label">{empresaActual.nombre}</span>
          </div>
        )}
      </div>

      {/* Layout principal: 2 columnas (cards izquierda, gráficos derecha) */}
      <div className="dashboard-main">
        {/* Columna izquierda: Tarjetas de resumen */}
        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Total de Solicitudes</h3>
            <p className="dashboard-card-value">{stats.totalSolicitudes}</p>
          </div>

          <div className="dashboard-card">
            <h3>Con Intentos</h3>
            <p className="dashboard-card-value">{stats.solicitudesConIntentos}</p>
            <p className="dashboard-card-percentage">{porcentajeConIntentos}%</p>
          </div>

          <div className="dashboard-card">
            <h3>Conectados</h3>
            <p className="dashboard-card-value">{stats.solicitudesConectadas}</p>
            <p className="dashboard-card-percentage">{porcentajeConectadas}%</p>
          </div>

          <div className="dashboard-card">
            <h3>Pendientes</h3>
            <p className="dashboard-card-value">{stats.solicitudesPendientes}</p>
            <p className="dashboard-card-percentage">{porcentajePendientes}%</p>
          </div>
        </div>

        {/* Columna derecha: Gráficos */}
        <div className="dashboard-charts">
          <div className="dashboard-chart-container">
            <div className="chart-header">
              <h3>Estado de Conexión</h3>
              <p className="chart-subtitle">Distribución de conectadas vs pendientes</p>
            </div>
            <div className="chart-wrapper">
              <Doughnut data={estadoConexionData} options={chartOptions} />
            </div>
          </div>

          <div className="dashboard-chart-container">
            <div className="chart-header">
              <h3>Solicitudes con Intentos</h3>
              <p className="chart-subtitle">Proporción de intentos realizados</p>
            </div>
            <div className="chart-wrapper">
              <Doughnut data={intentosConexionData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardConexiones
