import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import CSVUploadComponentIntentos from '../components/CSVUploadComponentIntentos'
import ColumnFilter from '../components/ColumnFilter'
import '../styles/components/forms-inline.css'
import ModalIntento from '../components/modals/ModalIntento'
import '../styles/pages/intentos.css'
import '../styles/pages/intentos-table.css'

function Intentos() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [intentos, setIntentos] = useState([])
  const [intentosCompletos, setIntentosCompletos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedIntento, setSelectedIntento] = useState(null)
  const [formData, setFormData] = useState(null)
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)
  const [registrosConErrores, setRegistrosConErrores] = useState([])
  const [filtrosColumna, setFiltrosColumna] = useState({})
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
        datosFiltrados = datosFiltrados.filter(intento => {
          const valorCelda = String(intento[columna] || '')
          return valoresFiltro.some(v => valorCelda === v)
        })
      }
    })

    return datosFiltrados
  }

  const cargarTodosDatos = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      let url = `http://localhost:5000/api/v1/intentos-conexion?limit=100000&offset=0`
      if (empresaActual && empresaActual.empresa_id) {
        url += `&empresa_id=${empresaActual.empresa_id}`
      }
      if (periodoActual) {
        url += `&periodo=${periodoActual}`
      }

      console.log('Cargando intentos desde:', url)
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      const intentosFormateados = data.data.map(intento => intento)

      setIntentosCompletos(intentosFormateados)
      setPaginaActual(1)
    } catch (err) {
      console.error('Error al cargar intentos:', err)
      setError(err.message)
      setIntentosCompletos([])
    } finally {
      setLoading(false)
    }
  }, [empresaActual?.empresa_id, periodoActual])

  useEffect(() => {
    cargarTodosDatos()
  }, [cargarTodosDatos])

  useEffect(() => {
    const intentosFiltrados = aplicarFiltros(intentosCompletos)
    setTotalRegistros(intentosFiltrados.length)
    
    const offset = (paginaActual - 1) * registrosPorPagina
    const intentosPaginados = intentosFiltrados.slice(offset, offset + registrosPorPagina)
    console.log('intentosCompletos:', intentosCompletos.length)
    console.log('intentosFiltrados:', intentosFiltrados.length)
    console.log('intentosPaginados:', intentosPaginados.length)
    setIntentos(intentosPaginados)
  }, [intentosCompletos, paginaActual, filtrosColumna])

  useEffect(() => {
    const handleEmpresaChanged = () => {
      setPaginaActual(1)
    }

    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado')
      setPeriodoActual(nuevoPeriodo || '')
      setPaginaActual(1)
    }
    
    window.addEventListener('empresaChanged', handleEmpresaChanged)
    window.addEventListener('periodoChanged', handlePeriodoChanged)
    
    return () => {
      window.removeEventListener('empresaChanged', handleEmpresaChanged)
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [empresaActual])

  const csvUploadRef = React.useRef(null)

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
      `¿Estás seguro de que deseas eliminar TODOS los ${totalRegistros} intentos de ${empresaActual?.nombre || 'la empresa'} en el período ${periodoActual}? Esta acción no se puede deshacer.`
    )
    
    if (!confirmacion) {
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/v1/intentos-conexion/delete-all?empresa_id=${empresaActual.empresa_id}&periodo=${periodoActual}`,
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

  const handleRowClick = (intento) => {
    setSelectedIntento(intento)
    setFormData({ ...intento })
  }

  const handleCloseModal = () => {
    setSelectedIntento(null)
    setFormData(null)
  }

  const handleInputChange = (key, value) => {
    setFormData({ ...formData, [key]: value })
  }

  const handleSave = () => {
    console.log('Guardando:', formData)
    handleCloseModal()
  }

  const handleLimpiarFiltros = () => {
    setFiltrosColumna({})
    setPaginaActual(1)
  }

  const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina)

  return (
    <div className="solicitudes-wrapper">
      <h2 className="solicitudes-title">Intentos de Conexión</h2>
      {!intentosCompletos.length && (
        <CSVUploadComponentIntentos
          ref={csvUploadRef}
          onUploadSuccess={() => {
            cargarTodosDatos()
            setRegistrosConErrores([])
          }}
          onValidationError={handleValidationError}
          empresaActual={empresaActual}
          periodoActual={periodoActual}
          endpoint="http://localhost:5000/api/v1/intentos-conexion/bulk"
          title="Cargar CSV - Intentos de Conexión"
          validatePeriod={false}
        />
      )}

      {error && (
        <div className="solicitudes-error-message">
          Error al cargar intentos: {error}
        </div>
      )}

      {loading ? (
        <div className="solicitudes-loading">
          Cargando intentos...
        </div>
      ) : (
        <>
          {registrosConErrores.length > 0 && (
            <div className="solicitudes-error-section">
              <div className="solicitudes-error-section-header">
                <div>
                  <h3>⚠️ {registrosConErrores.length} registros con errores de validación - Se muestran a continuación para su corrección</h3>
                  <div className="solicitudes-error-instruction">
                    Corrige los siguientes registros y vuelve a cargar el CSV
                  </div>
                </div>
                <button 
                  onClick={handleSalirCSV}
                  className="solicitudes-exit-button"
                >
                  Salir
                </button>
              </div>
            </div>
          )}

          {registrosConErrores.length > 0 ? (
            <div className="solicitudes-table-container">
              <table className="solicitudes-table">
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
                          className="solicitudes-table-row-error"
                        >
                          <td className="solicitudes-error-row-line">
                            {reg.linea}
                          </td>
                          <td className="solicitudes-error-row-content">
                            <span className="solicitudes-error-field">{campo}</span>
                            <span className="solicitudes-error-value">({valor})</span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          ) : intentosCompletos.length === 0 ? (
            <div className="solicitudes-empty">
              Sin registros para el periodo
            </div>
          ) : (
            <>
              <div className="solicitudes-table-container">
            <table className="solicitudes-table">
              <thead>
                <tr>
                  <th>Solicitud</th>
                  <th>Producto</th>
                  <th>Tipo Solicitud</th>
                  <th>Intentos</th>
                  <th>Promedio Días</th>
                  <th>F. Prim. OT</th>
                  <th>Fecha Pago</th>
                  <th>Monto Pago</th>
                </tr>
                <tr className="filtros-encabezado">
                  <th><ColumnFilter columna="Solicitud" valor={filtrosColumna.Solicitud || ''} onChange={(val) => handleFiltroColumnaChange('Solicitud', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={intentosCompletos} /></th>
                  <th><ColumnFilter columna="Producto" valor={filtrosColumna.Producto || ''} onChange={(val) => handleFiltroColumnaChange('Producto', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={intentosCompletos} /></th>
                  <th><ColumnFilter columna="TipoSolicitud" valor={filtrosColumna.TipoSolicitud || ''} onChange={(val) => handleFiltroColumnaChange('TipoSolicitud', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={intentosCompletos} /></th>
                  <th><ColumnFilter columna="Intentos" valor={filtrosColumna.Intentos || ''} onChange={(val) => handleFiltroColumnaChange('Intentos', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={intentosCompletos} /></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {console.log('Renderizando tabla con intentos:', intentos.length)}
                {intentos.map((intento, index) => (
                  <tr 
                    key={`${intento.ID_EMP_SOL_PRO}-${index}`}
                    onClick={() => handleRowClick(intento)}
                    className={`solicitudes-table-row empresa-${empresaActual?.cd_empresa || '99'}`}
                  >
                    <td>{intento.Solicitud}</td>
                    <td>{intento.Producto}</td>
                    <td>{intento.TipoSolicitud}</td>
                    <td>{intento.Intentos}</td>
                    <td>{intento.PromedioIntentos_dias}</td>
                    <td>{intento.FechaPrimOT}</td>
                    <td>{intento.FechaPago}</td>
                    <td>{intento.MontoPago}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            </>
          )}

          <div className="solicitudes-footer">
            {registrosConErrores.length > 0 ? (
              <div className="solicitudes-info">
                <span>Cantidad de registros con errores: <strong>{registrosConErrores.length}</strong></span>
              </div>
            ) : (
              <>
                <div className="solicitudes-info">
                  <span>Registros: <strong>{(paginaActual - 1) * registrosPorPagina + 1} - {Math.min(paginaActual * registrosPorPagina, totalRegistros)}</strong> de <strong>{totalRegistros}</strong></span>
                  {totalRegistros > 0 && (
                    <button
                      onClick={handleEliminarTodos}
                      className="solicitudes-delete-all-button"
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#FF5252'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#FF6B6B'}
                    >
                      🗑️ Eliminar Todos
                    </button>
                  )}
                </div>

                <div className="solicitudes-pagination">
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

      {selectedIntento && (
        <ModalIntento
          isOpen={!!selectedIntento}
          intento={selectedIntento}
          formData={formData}
          onClose={handleCloseModal}
          onInputChange={handleInputChange}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default Intentos
