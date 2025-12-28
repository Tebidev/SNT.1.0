import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import CSVUploadComponent from '../components/CSVUploadComponent'
import CSVUploadComponentSolicitudes from '../components/CSVUploadComponentSolicitudes'
import ColumnFilter from '../components/ColumnFilter'
import '../styles/components/forms-inline.css'
import ModalSolicitud from '../components/modals/ModalSolicitud'
import '../styles/pages/solicitudes-conexion.css'
import { formatearFecha } from '../utils/dateUtils'
import { handleInputChange, handleRowClick, handleCloseModal, handleSave } from '../utils/formUtils'
import { handleLimpiarFiltros, handleSalirCSV } from '../utils/filterUtils'

function SolicitudesConexion() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    // Cargar período del localStorage
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [solicitudesConexion, setSolicitudesConexion] = useState([])
  const [solicitudesConexionCompletas, setSolicitudesConexionCompletas] = useState([]) // Datos completos sin filtrar
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSolicitudConexion, setSelectedSolicitudConexion] = useState(null)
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
    // Nota: empresa y período ya están filtrados en el backend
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
      let url = `http://localhost:5000/api/v1/solicitudes-conexion?limit=100000&offset=0`
      if (empresaActual && empresaActual.empresa_id) {
        url += `&empresa_id=${empresaActual.empresa_id}`
      }
      if (periodoActual) {
        url += `&periodo=${periodoActual}`
      }

      console.log('Cargando desde:', url)
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      // Usar datos directamente sin mapeo
      const solicitudesConexionFormateadas = data.data.map(sol => sol)

      // Guardar todo en memoria
      setSolicitudesConexionCompletas(solicitudesConexionFormateadas)
      setPaginaActual(1)
    } catch (err) {
      console.error('Error al cargar solicitudes de conexión:', err)
      setError(err.message)
      setSolicitudesConexionCompletas([])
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
    const datosFiltrados = aplicarFiltros(solicitudesConexionCompletas)
    setTotalRegistros(datosFiltrados.length)
    
    // Aplicar paginación sobre datos filtrados
    const offset = (paginaActual - 1) * registrosPorPagina
    const solicitudesConexionPaginadas = datosFiltrados.slice(offset, offset + registrosPorPagina)
    setSolicitudesConexion(solicitudesConexionPaginadas)
  }, [solicitudesConexionCompletas, filtrosColumna, paginaActual])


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

  // Función para verificar si una celda tiene error de validación
  const celdaTieneError = (solicitudConexionId, nombreCampo) => {
    const registroError = registrosConErrores.find(reg => reg.id === solicitudConexionId)
    if (!registroError) return false
    return registroError.errores.some(error => error.includes(nombreCampo))
  }

  // Datos mock removidos - ahora se cargan desde la BD

  const csvUploadRef = React.useRef(null)

  // Wrappers para funciones utils que necesitan setters del componente
  const onRowClick = (solicitudConexion) => {
    handleRowClick(solicitudConexion, setSelectedSolicitudConexion, setFormData)
  }

  const onCloseModal = () => {
    handleCloseModal(setSelectedSolicitudConexion, setFormData)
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

  const onSalirCSV = () => {
    handleSalirCSV(setRegistrosConErrores, csvUploadRef)
  }

  const handleValidationError = React.useCallback((registrosError) => {
    console.log('handleValidationError llamado con:', registrosError)
    console.log('Cantidad de registros:', registrosError.length)
    if (registrosError.length > 0) {
      console.log('Primer registro:', JSON.stringify(registrosError[0], null, 2))
    }
    setRegistrosConErrores(registrosError)
  }, [])

  const handleEliminarTodos = useCallback(async () => {
    // Validar que haya empresa y período seleccionados
    if (!empresaActual?.empresa_id) {
      alert('❌ Por favor, selecciona una empresa')
      return
    }

    if (!periodoActual) {
      alert('❌ Por favor, selecciona un período')
      return
    }

    // Confirmación antes de eliminar
    const confirmacion = window.confirm(
      `¿Estás seguro de que deseas eliminar TODOS los ${totalRegistros} registros de ${empresaActual?.nombre || 'la empresa'} en el período ${periodoActual}? Esta acción no se puede deshacer.`
    )
    
    if (!confirmacion) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/v1/solicitudes-conexion/delete-all?empresa_id=${empresaActual.empresa_id}&periodo=${periodoActual}`,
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
      
      // Recargar los datos
      cargarTodosDatos()
      setRegistrosConErrores([])
    } catch (err) {
      alert(`❌ Error: ${err.message}`)
    }
  }, [empresaActual, periodoActual, totalRegistros, cargarTodosDatos])

  return (
    <div className="solicitudes-conexion-wrapper">
      <h2 className="solicitudes-conexion-title">Solicitudes de Conexión</h2>
      <CSVUploadComponent 
        ref={csvUploadRef}
        onUploadSuccess={() => {
          // Recargar los datos cuando se suba un nuevo CSV
          cargarTodosDatos()
          setRegistrosConErrores([]) // Limpiar errores previos
        }}
        onValidationError={handleValidationError}
        empresaActual={empresaActual}
        periodoActual={periodoActual}
      />

      <CSVUploadComponentSolicitudes
        onUploadSuccess={() => {
          // Recargar los datos cuando se suba un nuevo archivo de solicitudes
          cargarTodosDatos()
          setRegistrosConErrores([]) // Limpiar errores previos
        }}
        onValidationError={handleValidationError}
        empresaActual={empresaActual}
        periodoActual={periodoActual}
        title="Importar Solicitudes desde TXT/CSV"
      />

      {error && (
        <div className="solicitudes-conexion-error-message">
          Error al cargar solicitudes de conexión: {error}
        </div>
      )}

      {loading ? (
        <div className="solicitudes-conexion-loading">
          Cargando solicitudes de conexión...
        </div>
      ) : (
        <>
          {registrosConErrores.length > 0 && (
            <div className="solicitudes-conexion-error-section">
              <div className="solicitudes-conexion-error-section-header">
                <div>
                  <h3>⚠️ {registrosConErrores.length} registros con errores de validación - Se muestran a continuación para su corrección</h3>
                  <div className="solicitudes-conexion-error-instruction">
                    Corrige los siguientes registros y vuelve a cargar el CSV
                  </div>
                </div>
                <button 
                  onClick={onSalirCSV}
                  className="solicitudes-conexion-exit-button"
                >
                  Salir
                </button>
              </div>
            </div>
          )}

          {registrosConErrores.length > 0 ? (
            <div className="solicitudes-conexion-table-container">
              <table className="solicitudes-conexion-table">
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
                          className="solicitudes-conexion-table-row-error"
                        >
                          <td className="solicitudes-conexion-error-row-line">
                            {reg.linea}
                          </td>
                          <td className="solicitudes-conexion-error-row-content">
                            <span className="solicitudes-conexion-error-field">{campo}</span>
                            <span className="solicitudes-conexion-error-value">({valor})</span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : solicitudesConexion.length === 0 ? (
            <div className="solicitudes-conexion-empty">
              Sin registros para el periodo
            </div>
          ) : (
            <>
              {Object.keys(filtrosColumna).some(key => filtrosColumna[key] && (Array.isArray(filtrosColumna[key]) ? filtrosColumna[key].length > 0 : String(filtrosColumna[key]).trim())) && (
                <div className="solicitudes-conexion-filtros-activos">
                  <button onClick={onLimpiarFiltros} className="btn-limpiar-filtros">
                    ✕ Limpiar filtros
                  </button>
                </div>
              )}
              <div className="solicitudes-conexion-table-container">
                <table className="solicitudes-conexion-table">
              <thead>
                <tr>
                  <th>{registrosConErrores.length > 0 ? 'Registro' : 'Solicitud'}</th>
                  <th>{registrosConErrores.length > 0 ? 'Campos con Error' : 'Producto'}</th>
                  {registrosConErrores.length === 0 && (
                    <>
                      <th>Tipo Req.</th>
                      <th>Comuna</th>
                      <th>Densidad</th>
                      <th>Tarifa</th>
                      <th>Categoría</th>
                      <th>Tipo Obra</th>
                    </>
                  )}
                </tr>
                {registrosConErrores.length === 0 && (
                <tr className="filtros-encabezado">
                  <th><ColumnFilter columna="solicitud" valor={filtrosColumna.solicitud || ''} onChange={(val) => handleFiltroColumnaChange('solicitud', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="producto" valor={filtrosColumna.producto || ''} onChange={(val) => handleFiltroColumnaChange('producto', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="tipo_requerimiento" valor={filtrosColumna.tipo_requerimiento || ''} onChange={(val) => handleFiltroColumnaChange('tipo_requerimiento', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="comuna" valor={filtrosColumna.comuna || ''} onChange={(val) => handleFiltroColumnaChange('comuna', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="densidad" valor={filtrosColumna.densidad || ''} onChange={(val) => handleFiltroColumnaChange('densidad', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="tarifa" valor={filtrosColumna.tarifa || ''} onChange={(val) => handleFiltroColumnaChange('tarifa', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="categoria" valor={filtrosColumna.categoria || ''} onChange={(val) => handleFiltroColumnaChange('categoria', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                  <th><ColumnFilter columna="tipo_obra" valor={filtrosColumna.tipo_obra || ''} onChange={(val) => handleFiltroColumnaChange('tipo_obra', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={solicitudesConexionCompletas} /></th>
                </tr>
                )}
              </thead>
              <tbody>
                {solicitudesConexion.map((sol) => (
                  <tr 
                    key={sol.id} 
                    onClick={() => onRowClick(sol)} 
                    className={`solicitudes-conexion-table-row empresa-${empresaActual?.cd_empresa || '99'}`}
                  >
                    <td>{sol.solicitud}</td>
                    <td>{sol.producto}</td>
                    <td>{sol.tipo_requerimiento}</td>
                    <td>{sol.comuna}</td>
                    <td>{sol.densidad}</td>
                    <td>{sol.tarifa}</td>
                    <td>{sol.categoria}</td>
                    <td>{sol.tipo_obra}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="solicitudes-conexion-footer">
            {registrosConErrores.length > 0 ? (
              <div className="solicitudes-conexion-info">
                <span>Cantidad de registros con errores: <strong>{registrosConErrores.length}</strong></span>
              </div>
            ) : (
              <>
                <div className="solicitudes-conexion-info">
                  <span>Registros: <strong>{(paginaActual - 1) * registrosPorPagina + 1} - {Math.min(paginaActual * registrosPorPagina, totalRegistros)}</strong> de <strong>{totalRegistros}</strong></span>
                  {totalRegistros > 0 && (
                    <button
                      onClick={handleEliminarTodos}
                      className="solicitudes-conexion-delete-all-button"
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#FF5252'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#FF6B6B'}
                    >
                      🗑️ Eliminar Todos
                    </button>
                  )}
                </div>

                <div className="solicitudes-conexion-pagination">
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
              </>
            )}
          </div>
            </>
          )}
        </>
      )}

      {selectedSolicitudConexion && (
        <ModalSolicitud
          isOpen={!!selectedSolicitudConexion}
          solicitud={selectedSolicitudConexion}
          formData={formData}
          onClose={onCloseModal}
          onInputChange={onInputChange}
          onSave={onSave}
        />
      )}
    </div>
  )
}

export default SolicitudesConexion
