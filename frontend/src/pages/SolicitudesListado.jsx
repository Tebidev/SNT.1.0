import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import CSVUploadComponentSolicitudes from '../components/CSVUploadComponentSolicitudes'
import ColumnFilter from '../components/ColumnFilter'
import '../styles/components/forms-inline.css'
import ModalSolicitud from '../components/modals/ModalSolicitud'
import '../styles/pages/solicitudes-listado.css'
import { formatearFecha } from '../utils/dateUtils'
import { handleInputChange, handleRowClick, handleCloseModal, handleSave } from '../utils/formUtils'
import { handleLimpiarFiltros } from '../utils/filterUtils'

function SolicitudesListado() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    // Cargar período del localStorage
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [solicitudes, setSolicitudes] = useState([])
  const [solicitudesCompletas, setSolicitudesCompletas] = useState([]) // Datos completos sin filtrar
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSolicitud, setSelectedSolicitud] = useState(null)
  const [formData, setFormData] = useState(null)
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)
  const [filtrosColumna, setFiltrosColumna] = useState({}) // Filtros dinámicos por columna
  const [registrosConErrores, setRegistrosConErrores] = useState([]) // Registros con errores de CSV
  const registrosPorPagina = 100

  // Manejar cambio de filtros por columna
  const handleFiltroColumnaChange = (columna, valor) => {
    setFiltrosColumna(prev => ({
      ...prev,
      [columna]: valor
    }))
    setPaginaActual(1)
  }

  // Filtrar datos localmente en memoria
  const aplicarFiltros = (datos) => {
    let datosFiltrados = datos

    // Aplicar filtros dinámicos por columna
    Object.entries(filtrosColumna).forEach(([columna, valores]) => {
      if (valores && (Array.isArray(valores) ? valores.length > 0 : valores.trim())) {
        const valoresFiltro = Array.isArray(valores) ? valores : [valores]
        datosFiltrados = datosFiltrados.filter(sol => {
          const valorCelda = String(sol[columna] || '')
          return valoresFiltro.some(v => valorCelda === v)
        })
      }
    })

    return datosFiltrados
  }

  // Cargar todos los datos
  const cargarTodosDatos = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Cargar todos los registros sin paginación (limit muy grande)
      let url = `http://localhost:5000/api/v1/solicitudes?limit=100000&offset=0`
      if (empresaActual && empresaActual.empresa_id) {
        url += `&empresa_id=${empresaActual.empresa_id}`
      }
      if (periodoActual) {
        url += `&periodo=${periodoActual}`
      }

      console.log('Cargando solicitudes desde:', url)
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      // Usar datos directamente sin mapeo
      const solicitudesFormateadas = data.data || []

      // Guardar todo en memoria
      setSolicitudesCompletas(solicitudesFormateadas)
      setPaginaActual(1)
    } catch (err) {
      console.error('Error al cargar solicitudes:', err)
      setError(err.message)
      setSolicitudesCompletas([])
    } finally {
      setLoading(false)
    }
  }, [empresaActual?.empresa_id, periodoActual])

  // Cargar datos cuando cambian empresa o período
  useEffect(() => {
    cargarTodosDatos()
  }, [cargarTodosDatos])

  // Aplicar filtros cuando cambian
  useEffect(() => {
    const datosFiltrados = aplicarFiltros(solicitudesCompletas)
    setTotalRegistros(datosFiltrados.length)
    
    // Aplicar paginación sobre datos filtrados
    const offset = (paginaActual - 1) * registrosPorPagina
    const solicitudesPaginadas = datosFiltrados.slice(offset, offset + registrosPorPagina)
    setSolicitudes(solicitudesPaginadas)
  }, [solicitudesCompletas, filtrosColumna, paginaActual])

  // Escuchar cambios de empresa y período desde el navbar
  useEffect(() => {
    const handleEmpresaChanged = () => {
      setPaginaActual(1) // Volver a la página 1 cuando cambia empresa
    }

    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado')
      setPeriodoActual(nuevoPeriodo || '')
      setPaginaActual(1) // Volver a la página 1 cuando cambia período
    }
    
    window.addEventListener('empresaChanged', handleEmpresaChanged)
    window.addEventListener('periodoChanged', handlePeriodoChanged)
    
    return () => {
      window.removeEventListener('empresaChanged', handleEmpresaChanged)
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [empresaActual])

  // Mapeo de colores por empresa
  const empresaColores = {
    '99': { bg: '#1C2430', hover: '#2A3442', text: '#FFFFFF' },  // Chilquinta
    '1': { bg: '#5C3F0D', hover: '#6B4B12', text: '#FFFFFF' },   // Litoral
    '2': { bg: '#001F40', hover: '#002850', text: '#FFFFFF' },   // Edecsa
    '4': { bg: '#1A2A16', hover: '#223020', text: '#FFFFFF' },   // Luzlinares
    '3': { bg: '#4A0000', hover: '#5A0000', text: '#FFFFFF' }    // Luzparral
  }

  const colorActual = empresaActual && empresaColores[empresaActual.cd_empresa]
    ? empresaColores[empresaActual.cd_empresa]
    : { bg: '#1C2430', hover: '#2A3442', text: '#FFFFFF' }

  const csvUploadRef = React.useRef(null)

  // Wrappers para funciones utils que necesitan setters del componente
  const onRowClick = (solicitud) => {
    handleRowClick(solicitud, setSelectedSolicitud, setFormData)
  }

  const onCloseModal = () => {
    handleCloseModal(setSelectedSolicitud, setFormData)
  }

  const onInputChange = (key, value) => {
    handleInputChange(formData, key, value, setFormData)
  }

  const onSave = () => {
    handleSave(onCloseModal)
  }

  const onLimpiarFiltros = () => {
    handleLimpiarFiltros(setFiltrosColumna, setPaginaActual)
  }

  const handleSalirCSV = () => {
    setRegistrosConErrores([])
    if (csvUploadRef.current) {
      csvUploadRef.current.limpiarArchivo()
    }
  }

  const handleValidationError = React.useCallback((registrosError) => {
    console.log('handleValidationError llamado con:', registrosError)
    setRegistrosConErrores(registrosError)
  }, [])

  const handleEliminarTodos = useCallback(async () => {
    if (!empresaActual?.empresa_id) {
      alert('❌ Por favor, selecciona una empresa')
      return
    }

    if (!periodoActual) {
      alert('❌ Por favor, selecciona un período')
      return
    }

    const confirmacion = window.confirm(
      `¿Estás seguro de que deseas eliminar TODOS los ${totalRegistros} registros? Esta acción no se puede deshacer.`
    )
    
    if (!confirmacion) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/v1/solicitudes/delete-all?empresa_id=${empresaActual.empresa_id}&periodo=${periodoActual}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al eliminar registros')
      }

      const result = await response.json()
      alert(`✓ ${result.message}`)
      cargarTodosDatos()
      setRegistrosConErrores([])
    } catch (err) {
      alert(`❌ Error: ${err.message}`)
    }
  }, [empresaActual, periodoActual, totalRegistros, cargarTodosDatos])

  return (
    <div className="solicitudes-listado-wrapper">
      <h2 className="solicitudes-listado-title">Carga de Solicitudes</h2>
      
      <CSVUploadComponentSolicitudes
        ref={csvUploadRef}
        onUploadSuccess={() => {
          cargarTodosDatos()
          setRegistrosConErrores([])
        }}
        onValidationError={handleValidationError}
        empresaActual={empresaActual}
        periodoActual={periodoActual}
        title="Importar Solicitudes desde TXT/CSV"
      />

      {error && (
        <div className="solicitudes-listado-error-message">
          Error al cargar solicitudes: {error}
        </div>
      )}

      {loading ? (
        <div className="solicitudes-listado-loading">
          Cargando solicitudes...
        </div>
      ) : (
        <>
          {registrosConErrores.length > 0 && (
            <div className="solicitudes-listado-error-section">
              <div className="solicitudes-listado-error-section-header">
                <div>
                  <h3>⚠️ {registrosConErrores.length} registros con errores de validación</h3>
                  <div className="solicitudes-listado-error-instruction">
                    Corrige los siguientes registros y vuelve a cargar el archivo
                  </div>
                </div>
                <button 
                  onClick={handleSalirCSV}
                  className="solicitudes-listado-exit-button"
                >
                  Salir
                </button>
              </div>
            </div>
          )}

          {registrosConErrores.length > 0 ? (
            <div className="solicitudes-listado-table-container">
              <table className="solicitudes-listado-table">
                <thead>
                  <tr>
                    <th>Fila</th>
                    <th>Campo con Error</th>
                  </tr>
                </thead>
                <tbody>
                  {registrosConErrores.flatMap((reg) =>
                    reg.errores.map((campo, index) => {
                      const valor = reg.datosObject?.[campo] || 'NULL'
                      
                      return (
                        <tr 
                          key={`${reg.linea}-${index}`} 
                          className="solicitudes-listado-table-row-error"
                        >
                          <td className="solicitudes-listado-error-row-line">
                            {reg.linea}
                          </td>
                          <td className="solicitudes-listado-error-row-content">
                            <span className="solicitudes-listado-error-field">{campo}</span>
                            <span className="solicitudes-listado-error-value">({valor})</span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="solicitudes-listado-empty">
              Sin registros cargados
            </div>
          ) : (
            <>
              {Object.keys(filtrosColumna).some(key => filtrosColumna[key] && (Array.isArray(filtrosColumna[key]) ? filtrosColumna[key].length > 0 : String(filtrosColumna[key]).trim())) && (
                <div className="solicitudes-listado-filtros-activos">
                  <button onClick={onLimpiarFiltros} className="btn-limpiar-filtros">
                    ✕ Limpiar filtros
                  </button>
                </div>
              )}
              <div className="solicitudes-listado-table-container">
                <table className="solicitudes-listado-table">
                  <thead>
                    <tr>
                      <th>ID Solicitud</th>
                      <th>Empresa</th>
                      <th>Tipo Solicitud</th>
                      <th>Estado</th>
                      <th>Fecha Solicitud</th>
                      <th>En Plazo</th>
                      <th>Oficina</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solicitudes.map((sol, idx) => (
                      <tr 
                        key={idx} 
                        onClick={() => onRowClick(sol)} 
                        className={`solicitudes-listado-table-row empresa-${empresaActual?.cd_empresa || '99'}`}
                      >
                        <td>{sol.solicitud_id || sol.id}</td>
                        <td>{sol.empresa_id}</td>
                        <td>{sol.tipo_solicitud}</td>
                        <td>{sol.estado}</td>
                        <td>{formatearFecha(sol.fecha_solicitud)}</td>
                        <td>{sol.en_plazo}</td>
                        <td>{sol.nm_oficina}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="solicitudes-listado-footer">
                <div className="solicitudes-listado-info">
                  <span>Registros: <strong>{(paginaActual - 1) * registrosPorPagina + 1} - {Math.min(paginaActual * registrosPorPagina, totalRegistros)}</strong> de <strong>{totalRegistros}</strong></span>
                  {totalRegistros > 0 && (
                    <button
                      onClick={handleEliminarTodos}
                      className="solicitudes-listado-delete-all-button"
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#FF5252'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#FF6B6B'}
                    >
                      🗑️ Eliminar Todos
                    </button>
                  )}
                </div>

                <div className="solicitudes-listado-pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(1)}
                    disabled={paginaActual === 1}
                    title="Primera página"
                  >
                    « Primera
                  </button>
                  
                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(paginaActual - 1)}
                    disabled={paginaActual === 1}
                    title="Página anterior"
                  >
                    ‹ Anterior
                  </button>

                  <div className="pagination-info">
                    Página <strong>{paginaActual}</strong> de <strong>{Math.ceil(totalRegistros / registrosPorPagina)}</strong>
                  </div>

                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(paginaActual + 1)}
                    disabled={paginaActual >= Math.ceil(totalRegistros / registrosPorPagina)}
                    title="Página siguiente"
                  >
                    Siguiente ›
                  </button>

                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(Math.ceil(totalRegistros / registrosPorPagina))}
                    disabled={paginaActual >= Math.ceil(totalRegistros / registrosPorPagina)}
                    title="Última página"
                  >
                    Última »
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {selectedSolicitud && (
        <ModalSolicitud
          isOpen={!!selectedSolicitud}
          solicitud={selectedSolicitud}
          formData={formData}
          onClose={onCloseModal}
          onInputChange={onInputChange}
          onSave={onSave}
        />
      )}
    </div>
  )
}

export default SolicitudesListado
