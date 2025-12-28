import React, { useState, useEffect, useCallback } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import conexionService from '../services/conexionService'
import ColumnFilter from '../components/ColumnFilter'
import ModalConexion from '../components/modals/ModalConexion'
import '../styles/pages/conexiones.css'
import '../styles/pages/conexiones-seccion.css'

function ConexionesSeccion() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [conexiones, setConexiones] = useState([])
  const [conexionesCompletas, setConexionesCompletas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalRegistros, setTotalRegistros] = useState(0)
  const [filtrosColumna, setFiltrosColumna] = useState({})
  const [selectedConexion, setSelectedConexion] = useState(null)
  const [formData, setFormData] = useState(null)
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
        datosFiltrados = datosFiltrados.filter(conexion => {
          const valorCelda = String(conexion[columna] || '')
          return valoresFiltro.some(v => valorCelda === v)
        })
      }
    })

    return datosFiltrados
  }

  const handleRowClick = (conexion) => {
    setSelectedConexion(conexion)
    setFormData({ ...conexion })
  }

  const handleCloseModal = () => {
    setSelectedConexion(null)
    setFormData(null)
  }

  const handleInputChange = (key, value) => {
    setFormData({ ...formData, [key]: value })
  }

  const handleSave = () => {
    handleCloseModal()
  }

  const cargarTodosDatos = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      if (!empresaActual || !periodoActual) {
        setConexionesCompletas([])
        return
      }

      const response = await conexionService.listarConexiones(
        empresaActual.empresa_id,
        periodoActual
      )

      if (response.success) {
        const conexionesFormateadas = response.registros.map(con => con)
        setConexionesCompletas(conexionesFormateadas)
        setPaginaActual(1)
      } else {
        setError(response.message || 'Error al cargar conexiones')
        setConexionesCompletas([])
      }
    } catch (err) {
      setError(err.message || 'Error al cargar conexiones')
      setConexionesCompletas([])
    } finally {
      setLoading(false)
    }
  }, [empresaActual?.empresa_id, periodoActual])

  useEffect(() => {
    cargarTodosDatos()
  }, [cargarTodosDatos])

  useEffect(() => {
    const conexionesFiltradas = aplicarFiltros(conexionesCompletas)
    setTotalRegistros(conexionesFiltradas.length)
    
    const offset = (paginaActual - 1) * registrosPorPagina
    const conexionesPaginadas = conexionesFiltradas.slice(offset, offset + registrosPorPagina)
    setConexiones(conexionesPaginadas)
  }, [conexionesCompletas, paginaActual, filtrosColumna])

  useEffect(() => {
    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado')
      setPeriodoActual(nuevoPeriodo || '')
      setPaginaActual(1)
    }
    
    window.addEventListener('periodoChanged', handlePeriodoChanged)
    
    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [])

  const handleCalcularConexiones = async () => {
    if (!empresaActual) {
      setError('Por favor selecciona una empresa')
      return
    }

    if (!periodoActual) {
      setError('Por favor selecciona un período')
      return
    }

    setLoading(true)
    setError(null)
    setResultado(null)

    try {
      const response = await conexionService.calcularConexiones(
        empresaActual.empresa_id,
        periodoActual
      )
      setResultado({
        success: response.success,
        message: response.message,
        registros_conectados: response.registros_conectados || 0,
        registros_pendientes: response.registros_pendientes || 0,
        registros_totales: response.registros_totales || 0
      })
      // Recargar la tabla después de calcular
      setTimeout(cargarTodosDatos, 1000)
    } catch (err) {
      setError(err.message || 'Error al calcular conexiones')
    } finally {
      setLoading(false)
    }
  }

  const totalPaginas = Math.ceil(totalRegistros / registrosPorPagina)

  return (
    <div className="solicitudes-wrapper">
      <h2 className="solicitudes-title">Conexiones</h2>
      
      {error && (
        <div className="solicitudes-error-message">
          {error}
        </div>
      )}

      {loading && !conexionesCompletas.length ? (
        <div className="solicitudes-loading">
          Cargando conexiones...
        </div>
      ) : (
        <>
          {/* Sección de cálculo de conexiones */}
          {!conexionesCompletas.length && (
            <div className="conexiones-calcular-section">
              <div className="action-description">
                <h3>Calcular Conexiones</h3>
                <p>
                  Este proceso cruza los datos de solicitudes e intentos para crear la tabla de conexiones.
                  Se obtiene la información de cada solicitud junto con el primer intento que tiene fecha de ejecución.
                </p>
                {empresaActual && periodoActual && (
                  <p className="conexiones-seccion-success-message">
                    ✓ Empresa: <strong>{empresaActual.nombre}</strong> | Período: <strong>{periodoActual}</strong>
                  </p>
                )}
              </div>

              <button
                className="btn-calcular"
                onClick={handleCalcularConexiones}
                disabled={loading || !empresaActual || !periodoActual}
              >
                {loading ? 'Calculando...' : 'Calcular Conexiones'}
              </button>
            </div>
          )}

          {resultado && resultado.success && (
            <div className="resultado-success">
              <div className="resultado-icon">✓</div>
              <div className="resultado-content">
                <h3>{resultado.message}</h3>
                <p>Conexiones Exitosas: <strong>{resultado.registros_conectados}</strong> | Pendientes: <strong>{resultado.registros_pendientes}</strong> | Total: <strong>{resultado.registros_totales}</strong></p>
              </div>
            </div>
          )}

          {conexionesCompletas.length === 0 ? (
            <div className="solicitudes-empty">
              Sin registros para el periodo
            </div>
          ) : (
            <>
              {/* Tabla de conexiones */}
              <div className="solicitudes-table-container">
                <table className="solicitudes-table">
                  <thead>
                    <tr>
                      <th>Registro</th>
                      <th>RUT</th>
                      <th>Nombre</th>
                      <th>Comuna</th>
                      <th>Potencia</th>
                      <th>Tarifa</th>
                      <th>F. Conexión</th>
                      <th>Días</th>
                    </tr>
                    <tr className="filtros-encabezado">
                      <th><ColumnFilter columna="registro" valor={filtrosColumna.registro || ''} onChange={(val) => handleFiltroColumnaChange('registro', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={conexionesCompletas} /></th>
                      <th><ColumnFilter columna="rut" valor={filtrosColumna.rut || ''} onChange={(val) => handleFiltroColumnaChange('rut', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={conexionesCompletas} /></th>
                      <th><ColumnFilter columna="nombre" valor={filtrosColumna.nombre || ''} onChange={(val) => handleFiltroColumnaChange('nombre', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={conexionesCompletas} /></th>
                      <th><ColumnFilter columna="comuna" valor={filtrosColumna.comuna || ''} onChange={(val) => handleFiltroColumnaChange('comuna', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={conexionesCompletas} /></th>
                      <th></th>
                      <th><ColumnFilter columna="tarifa" valor={filtrosColumna.tarifa || ''} onChange={(val) => handleFiltroColumnaChange('tarifa', val)} filtrosAplicados={filtrosColumna} empresa_id={empresaActual?.empresa_id} periodo={periodoActual} solicitudesCompletas={conexionesCompletas} /></th>
                      <th></th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {conexiones.map((conexion, index) => (
                      <tr key={`${conexion.registro}-${index}`} onClick={() => handleRowClick(conexion)} className="solicitudes-table-row">
                        <td>{conexion.registro}</td>
                        <td>{conexion.rut}</td>
                        <td>{conexion.nombre}</td>
                        <td>{conexion.comuna}</td>
                        <td>{conexion.potencia}</td>
                        <td>{conexion.tarifa}</td>
                        <td>{conexion.fecha_conexion ? conexion.fecha_conexion.split('T')[0] : '-'}</td>
                        <td>{conexion.dias_conexion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer con paginación */}
              <div className="solicitudes-footer">
                <div className="solicitudes-info">
                  <span>Registros: <strong>{(paginaActual - 1) * registrosPorPagina + 1} - {Math.min(paginaActual * registrosPorPagina, totalRegistros)}</strong> de <strong>{totalRegistros}</strong></span>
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
                    Página <strong>{paginaActual}</strong> de <strong>{totalPaginas}</strong>
                  </div>

                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(paginaActual + 1)}
                    disabled={paginaActual >= totalPaginas}
                    title="Página siguiente"
                  >
                    Siguiente ›
                  </button>

                  <button
                    className="pagination-btn"
                    onClick={() => setPaginaActual(totalPaginas)}
                    disabled={paginaActual >= totalPaginas}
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

      {selectedConexion && (
        <ModalConexion
          isOpen={!!selectedConexion}
          conexion={selectedConexion}
          formData={formData}
          onClose={handleCloseModal}
          onInputChange={handleInputChange}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default ConexionesSeccion
