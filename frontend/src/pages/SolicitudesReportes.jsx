import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import '../styles/pages/solicitudes-reportes.css'

function SolicitudesReportes() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [solicitudes, setSolicitudes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  
  // Filtros para reportes
  const [filtros, setFiltros] = useState({
    estado: '',
    tipo_solicitud: '',
    en_plazo: '',
    fechaDesde: '',
    fechaHasta: ''
  })

  const [opcionesFiltro, setOpcionesFiltro] = useState({
    estados: [],
    tipos_solicitud: [],
    en_plazo: ['SI', 'NO']
  })

  // Cargar datos iniciales
  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      let url = `http://localhost:5000/api/v1/solicitudes?limit=100000&offset=0`
      if (empresaActual && empresaActual.empresa_id) {
        url += `&empresa_id=${empresaActual.empresa_id}`
      }
      if (periodoActual) {
        url += `&periodo=${periodoActual}`
      }

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      const solicitudesData = data.data || []
      setSolicitudes(solicitudesData)

      // Extraer opciones de filtro
      const estadosUnicos = [...new Set(solicitudesData.map(s => s.estado).filter(Boolean))]
      const tiposUnicos = [...new Set(solicitudesData.map(s => s.tipo_solicitud).filter(Boolean))]

      setOpcionesFiltro({
        estados: estadosUnicos,
        tipos_solicitud: tiposUnicos,
        en_plazo: ['SI', 'NO']
      })
    } catch (err) {
      console.error('Error al cargar solicitudes:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [empresaActual?.empresa_id, periodoActual])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  useEffect(() => {
    const handleEmpresaChanged = () => {
      cargarDatos()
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
  }, [cargarDatos])

  // Aplicar filtros
  const solicitudesFiltradas = solicitudes.filter(sol => {
    if (filtros.estado && sol.estado !== filtros.estado) return false
    if (filtros.tipo_solicitud && sol.tipo_solicitud !== filtros.tipo_solicitud) return false
    if (filtros.en_plazo && sol.en_plazo !== filtros.en_plazo) return false
    
    if (filtros.fechaDesde) {
      const fechaDesde = new Date(filtros.fechaDesde)
      const fechaSolicitud = new Date(sol.fecha_solicitud)
      if (fechaSolicitud < fechaDesde) return false
    }
    
    if (filtros.fechaHasta) {
      const fechaHasta = new Date(filtros.fechaHasta)
      const fechaSolicitud = new Date(sol.fecha_solicitud)
      if (fechaSolicitud > fechaHasta) return false
    }
    
    return true
  })

  // Exportar a CSV
  const exportarCSV = () => {
    if (solicitudesFiltradas.length === 0) {
      alert('No hay datos para exportar')
      return
    }

    const headers = [
      'ID Solicitud',
      'Empresa',
      'Tipo Solicitud',
      'Estado',
      'Fecha Solicitud',
      'En Plazo',
      'Oficina',
      'Tipo Ingreso',
      'Ejecutivo'
    ]

    const rows = solicitudesFiltradas.map(sol => [
      sol.solicitud_id || sol.id,
      sol.empresa_id,
      sol.tipo_solicitud,
      sol.estado,
      sol.fecha_solicitud ? new Date(sol.fecha_solicitud).toLocaleDateString('es-CL') : '',
      sol.en_plazo,
      sol.nm_oficina || '',
      sol.tipo_ingreso || '',
      sol.ejecutivo || ''
    ])

    let csv = headers.join(',') + '\n'
    csv += rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    
    link.setAttribute('href', url)
    link.setAttribute('download', `solicitudes-reporte-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Exportar a Excel (mediante CSV mejorado)
  const exportarExcel = () => {
    exportarCSV() // Por ahora mismo que CSV, en producción usar librería como xlsx
  }

  // Limpiar filtros
  const limpiarFiltros = () => {
    setFiltros({
      estado: '',
      tipo_solicitud: '',
      en_plazo: '',
      fechaDesde: '',
      fechaHasta: ''
    })
  }

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor
    }))
  }

  return (
    <div className="solicitudes-reportes-wrapper">
      <h2 className="solicitudes-reportes-title">Reportes de Solicitudes</h2>

      {/* Sección de Filtros */}
      <div className="solicitudes-reportes-filters-section">
        <h3 className="solicitudes-reportes-filters-title">Filtros</h3>
        
        <div className="solicitudes-reportes-filters-grid">
          <div className="solicitudes-reportes-filter-group">
            <label htmlFor="estado-filter">Estado</label>
            <select
              id="estado-filter"
              value={filtros.estado}
              onChange={(e) => handleFiltroChange('estado', e.target.value)}
              className="solicitudes-reportes-select"
            >
              <option value="">Todos</option>
              {opcionesFiltro.estados.map(estado => (
                <option key={estado} value={estado}>{estado}</option>
              ))}
            </select>
          </div>

          <div className="solicitudes-reportes-filter-group">
            <label htmlFor="tipo-filter">Tipo Solicitud</label>
            <select
              id="tipo-filter"
              value={filtros.tipo_solicitud}
              onChange={(e) => handleFiltroChange('tipo_solicitud', e.target.value)}
              className="solicitudes-reportes-select"
            >
              <option value="">Todos</option>
              {opcionesFiltro.tipos_solicitud.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>
          </div>

          <div className="solicitudes-reportes-filter-group">
            <label htmlFor="enplazo-filter">En Plazo</label>
            <select
              id="enplazo-filter"
              value={filtros.en_plazo}
              onChange={(e) => handleFiltroChange('en_plazo', e.target.value)}
              className="solicitudes-reportes-select"
            >
              <option value="">Todos</option>
              <option value="SI">SI</option>
              <option value="NO">NO</option>
            </select>
          </div>

          <div className="solicitudes-reportes-filter-group">
            <label htmlFor="fechadesde-filter">Fecha Desde</label>
            <input
              id="fechadesde-filter"
              type="date"
              value={filtros.fechaDesde}
              onChange={(e) => handleFiltroChange('fechaDesde', e.target.value)}
              className="solicitudes-reportes-input"
            />
          </div>

          <div className="solicitudes-reportes-filter-group">
            <label htmlFor="fechahasta-filter">Fecha Hasta</label>
            <input
              id="fechahasta-filter"
              type="date"
              value={filtros.fechaHasta}
              onChange={(e) => handleFiltroChange('fechaHasta', e.target.value)}
              className="solicitudes-reportes-input"
            />
          </div>

          <div className="solicitudes-reportes-filter-group solicitudes-reportes-filter-buttons">
            <button
              onClick={limpiarFiltros}
              className="solicitudes-reportes-btn solicitudes-reportes-btn-secondary"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Sección de Resultados */}
      <div className="solicitudes-reportes-results-section">
        <div className="solicitudes-reportes-results-header">
          <h3>Resultados del Reporte</h3>
          <div className="solicitudes-reportes-results-info">
            <span className="solicitudes-reportes-count">
              {solicitudesFiltradas.length} registros
            </span>
          </div>
        </div>

        {error && (
          <div className="solicitudes-reportes-error">
            Error: {error}
          </div>
        )}

        {loading && (
          <div className="solicitudes-reportes-loading">
            Cargando datos...
          </div>
        )}

        {!loading && solicitudesFiltradas.length > 0 && (
          <>
            <div className="solicitudes-reportes-export-buttons">
              <button
                onClick={exportarCSV}
                className="solicitudes-reportes-btn solicitudes-reportes-btn-primary"
              >
                📥 Exportar a CSV
              </button>
              <button
                onClick={exportarExcel}
                className="solicitudes-reportes-btn solicitudes-reportes-btn-primary"
              >
                📊 Exportar a Excel
              </button>
            </div>

            <div className="solicitudes-reportes-table-container">
              <table className="solicitudes-reportes-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Empresa</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                    <th>En Plazo</th>
                    <th>Oficina</th>
                    <th>Tipo Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudesFiltradas.map((sol, idx) => (
                    <tr key={idx}>
                      <td>{sol.solicitud_id || sol.id}</td>
                      <td>{sol.empresa_id}</td>
                      <td>{sol.tipo_solicitud}</td>
                      <td>{sol.estado}</td>
                      <td>
                        {sol.fecha_solicitud 
                          ? new Date(sol.fecha_solicitud).toLocaleDateString('es-CL') 
                          : '-'
                        }
                      </td>
                      <td>
                        <span className={`solicitudes-reportes-badge solicitudes-reportes-badge-${sol.en_plazo === 'SI' ? 'success' : 'danger'}`}>
                          {sol.en_plazo}
                        </span>
                      </td>
                      <td>{sol.nm_oficina || '-'}</td>
                      <td>{sol.tipo_ingreso || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {!loading && solicitudesFiltradas.length === 0 && solicitudes.length > 0 && (
          <div className="solicitudes-reportes-no-results">
            No hay registros que coincidan con los filtros especificados
          </div>
        )}

        {!loading && solicitudes.length === 0 && (
          <div className="solicitudes-reportes-no-data">
            No hay datos disponibles para generar reportes
          </div>
        )}
      </div>
    </div>
  )
}

export default SolicitudesReportes
