import React, { useState, useRef, useEffect } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import CSVUploadComponentConsultas from '../components/CSVUploadComponentConsultas'
import '../styles/pages/consultas-listado.css'

function ConsultasListado() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [consultas, setConsultas] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [validationErrors, setValidationErrors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const csvUploadRef = useRef(null)
  const itemsPerPage = 50

  // Escuchar cambios de período en localStorage
  useEffect(() => {
    const handlePeriodoChange = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      console.log('Período cambió a:', nuevoPeriodo)
      setPeriodoActual(nuevoPeriodo)
    }

    // Escuchar el evento periodoChanged que emite el navbar
    window.addEventListener('periodoChanged', handlePeriodoChange)

    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChange)
    }
  }, [])

  // Escuchar cambios de empresa (el useEmpresaActual ya lo hace, pero agregamos console.log)
  useEffect(() => {
    const handleEmpresaChange = () => {
      console.log('Empresa cambió a:', empresaActual?.empresa_id)
    }

    window.addEventListener('empresaChanged', handleEmpresaChange)

    return () => {
      window.removeEventListener('empresaChanged', handleEmpresaChange)
    }
  }, [empresaActual?.empresa_id])

  // Cargar consultas de la BD
  useEffect(() => {
    const cargarConsultas = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Intentar cargar desde localStorage primero
        const consultasEnCache = localStorage.getItem('consultasCache')
        let todasLasConsultas = consultasEnCache ? JSON.parse(consultasEnCache) : []
        
        // Si no hay en cache o el cache es antiguo, cargar del servidor
        const timestampCache = localStorage.getItem('consultasCacheTimestamp')
        const ahora = Date.now()
        const tresHoras = 3 * 60 * 60 * 1000 // 3 horas en ms
        
        if (!consultasEnCache || !timestampCache || (ahora - parseInt(timestampCache)) > tresHoras) {
          console.log('Cargando consultas del servidor...')
          const url = 'http://localhost:5000/api/v1/consultas'
          
          const response = await fetch(url)
          const data = await response.json()
          
          if (response.ok && data.data) {
            todasLasConsultas = data.data
            // Guardar en localStorage
            localStorage.setItem('consultasCache', JSON.stringify(todasLasConsultas))
            localStorage.setItem('consultasCacheTimestamp', ahora.toString())
            console.log('Consultas guardadas en cache:', todasLasConsultas.length)
          } else {
            setError(data.error || 'Error al cargar las consultas')
            setLoading(false)
            return
          }
        } else {
          console.log('Usando consultas desde cache')
        }
        
        // Filtrar según empresa_id y periodo
        let consultasFiltradas = todasLasConsultas
        
        if (empresaActual?.empresa_id) {
          consultasFiltradas = consultasFiltradas.filter(c => c.empresa_id === empresaActual.empresa_id)
          console.log(`Después de filtrar por empresa ${empresaActual.empresa_id}:`, consultasFiltradas.length)
        }
        
        if (periodoActual) {
          const [año, mes] = periodoActual.split('-')
          consultasFiltradas = consultasFiltradas.filter(c => {
            const fechaParts = c.fecha_solicitud.split('-')
            return fechaParts[0] === año && fechaParts[1] === mes
          })
          console.log(`Después de filtrar por periodo ${periodoActual}:`, consultasFiltradas.length)
        }
        
        console.log('Consultas finales a mostrar:', consultasFiltradas.length)
        setConsultas(consultasFiltradas)
        setCurrentPage(1) // Resetear a primera página
        
      } catch (err) {
        console.error('Error cargando consultas:', err)
        setError(`Error al cargar: ${err.message}`)
      } finally {
        setLoading(false)
      }
    }
    
    cargarConsultas()
  }, [empresaActual?.empresa_id, periodoActual])

  const handleUploadSuccess = (data) => {
    console.log('Nuevas consultas cargadas:', data.data?.length)
    
    // Actualizar cache con los nuevos datos
    const consultasEnCache = localStorage.getItem('consultasCache')
    let todasLasConsultas = consultasEnCache ? JSON.parse(consultasEnCache) : []
    
    // Agregar nuevas consultas al cache
    if (data.data) {
      todasLasConsultas = [...todasLasConsultas, ...data.data]
      localStorage.setItem('consultasCache', JSON.stringify(todasLasConsultas))
      localStorage.setItem('consultasCacheTimestamp', Date.now().toString())
      console.log('Cache actualizado con nuevas consultas')
    }
    
    // Mostrar las nuevas consultas en la tabla
    let consultasFiltradas = todasLasConsultas
    
    if (empresaActual?.empresa_id) {
      consultasFiltradas = consultasFiltradas.filter(c => c.empresa_id === empresaActual.empresa_id)
    }
    
    if (periodoActual) {
      const [año, mes] = periodoActual.split('-')
      consultasFiltradas = consultasFiltradas.filter(c => {
        const fechaParts = c.fecha_solicitud.split('-')
        return fechaParts[0] === año && fechaParts[1] === mes
      })
    }
    
    setConsultas(consultasFiltradas)
    setCurrentPage(1)
    
    if (csvUploadRef.current) {
      csvUploadRef.current.limpiarArchivo()
    }
  }

  const handleValidationError = (errors) => {
    setValidationErrors(errors)
  }

  const handleDeleteAll = async () => {
    if (!empresaActual?.empresa_id || !periodoActual) {
      alert('Debe seleccionar una empresa y período para eliminar.')
      return
    }

    if (window.confirm(`¿Está seguro de que desea eliminar todos los registros de consultas de ${periodoActual}? Esta acción no se puede deshacer.`)) {
      try {
        const response = await fetch(
          `http://localhost:5000/api/v1/consultas/periodo-empresa/eliminar?empresa_id=${empresaActual.empresa_id}&periodo=${periodoActual}`,
          { method: 'DELETE' }
        )
        
        const data = await response.json()
        
        if (response.ok) {
          // Limpiar cache y estado local
          localStorage.removeItem('consultasCache')
          localStorage.removeItem('consultasCacheTimestamp')
          setConsultas([])
          setCurrentPage(1)
          alert(`✓ ${data.message}`)
        } else {
          alert(`Error: ${data.error}`)
        }
      } catch (error) {
        console.error('Error al eliminar consultas:', error)
        alert('Error al eliminar las consultas')
      }
    }
  }

  const totalPages = Math.ceil(consultas.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedConsultas = consultas.slice(startIndex, endIndex)

  return (
    <div className="consultas-listado">
      <CSVUploadComponentConsultas
        ref={csvUploadRef}
        onUploadSuccess={handleUploadSuccess}
        onValidationError={handleValidationError}
        empresaActual={empresaActual?.empresa_id || null}
        periodoActual={periodoActual}
        title="Cargar Consultas desde archivo TXT/CSV"
      />

      <div className="table-section">
        <div className="table-header">
          <h2>Consultas Registradas ({consultas.length})</h2>
          {consultas.length > 0 && (
            <button className="btn-delete-all" onClick={handleDeleteAll}>
              Eliminar Todo
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading-message">Cargando consultas...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : consultas.length === 0 ? (
          <div className="empty-message">
            No hay consultas cargadas. Cargue un archivo para comenzar.
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-container">
              <table className="consultas-table">
                <thead>
                  <tr>
                    <th>Solicitud</th>
                    <th>Empresa</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th>F. Solicitud</th>
                    <th>F. Atención</th>
                    <th>Ejecutivo</th>
                    <th>En Plazo</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedConsultas.map((consulta, idx) => (
                    <tr key={idx}>
                      <td>{consulta.solicitud}</td>
                      <td>{consulta.empresa_id}</td>
                      <td>{consulta.tipo_solicitud}</td>
                      <td>{consulta.estado}</td>
                      <td>{consulta.fecha_solicitud}</td>
                      <td>{consulta.fecha_atencion}</td>
                      <td>{consulta.ejecutivo}</td>
                      <td>{consulta.en_plazo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Anterior
                </button>
                <span className="pagination-info">
                  Página {currentPage} de {totalPages} ({consultas.length} registros)
                </span>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Siguiente
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ConsultasListado
