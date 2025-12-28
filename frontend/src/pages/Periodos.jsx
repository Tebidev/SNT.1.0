import React, { useState, useEffect } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import { getAllPeriodos, crearPeriodo, eliminarPeriodo } from '../services/periodoService'
import '../styles/pages/periodos.css'

function Periodos() {
  const empresaActual = useEmpresaActual()
  const [periodos, setPeriodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [anoSeleccionado, setAnoSeleccionado] = useState(null)
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [formData, setFormData] = useState({
    periodo_fec: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchPeriodos()
  }, [])

  // Escuchar cambios de período
  useEffect(() => {
    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      setPeriodoSeleccionado(nuevoPeriodo)
    }

    window.addEventListener('periodoChanged', handlePeriodoChanged)
    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [])

  // Establecer el año seleccionado al primer año disponible
  useEffect(() => {
    if (periodos.length > 0 && !anoSeleccionado) {
      const anosUnicos = [...new Set(periodos.map(p => p.ano))]
      const anoMasReciente = Math.max(...anosUnicos)
      setAnoSeleccionado(anoMasReciente)
    }
  }, [periodos])

  const fetchPeriodos = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllPeriodos()
      // Ordenar por fecha descendente (más reciente primero)
      const ordenados = data.sort((a, b) => new Date(b.periodo_fec) - new Date(a.periodo_fec))
      setPeriodos(ordenados)
    } catch (err) {
      console.error('Error al cargar períodos:', err)
      setError('Error al cargar los períodos')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectPeriodo = (periodo) => {
    // Limpiar datos específicos del período anterior
    localStorage.removeItem('filtrosColumna')
    localStorage.removeItem('paginaActual')
    localStorage.removeItem('selectedSolicitud')
    localStorage.removeItem('formDataSolicitud')
    
    // Guardar el período seleccionado en formato YYYY-MM
    const periodoFormato = `${periodo.ano}-${String(periodo.mes).padStart(2, '0')}`
    localStorage.setItem('periodoSeleccionado', periodoFormato)
    setPeriodoSeleccionado(periodoFormato)
    
    // Disparar evento para que otros componentes se actualicen
    window.dispatchEvent(new Event('periodoChanged'))
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.periodo_fec) {
      setError('Debe seleccionar una fecha')
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      
      // Convertir la fecha al formato correcto (YYYY-MM-DD)
      const [ano, mes] = formData.periodo_fec.split('-')
      const fechaFormato = `${ano}-${mes}-01` // Primer día del mes
      
      await crearPeriodo({ periodo_fec: fechaFormato })
      
      setSuccessMessage('Período creado exitosamente')
      setFormData({ periodo_fec: '' })
      setShowForm(false)
      
      // Recargar la lista
      setTimeout(() => {
        fetchPeriodos()
        setSuccessMessage('')
      }, 1500)
    } catch (err) {
      console.error('Error al crear período:', err)
      setError(err.response?.data?.error || 'Error al crear el período')
    } finally {
      setSubmitting(false)
    }
  }

  const formatearFecha = (fecha) => {
    if (!fecha) return '-'
    try {
      const date = new Date(fecha)
      if (isNaN(date.getTime())) return '-'
      const dia = String(date.getDate()).padStart(2, '0')
      const mes = String(date.getMonth() + 1).padStart(2, '0')
      const año = date.getFullYear()
      return `${dia}-${mes}-${año}`
    } catch (error) {
      return '-'
    }
  }

  // Obtener años únicos y ordenarlos descendente
  const anosUnicos = periodos.length > 0 
    ? [...new Set(periodos.map(p => p.ano))].sort((a, b) => b - a)
    : []

  // Crear un mapa de períodos por mes para el año seleccionado
  const periodicosDelAno = anoSeleccionado
    ? periodos.filter(p => p.ano === anoSeleccionado)
    : []

  const mapaPeriodosPorMes = {}
  periodicosDelAno.forEach(p => {
    mapaPeriodosPorMes[p.mes] = p
  })

  // Array de meses con información (sin colores individuales)
  const meses = [
    { nombre: 'ENERO', numero: 1, dias: 31 },
    { nombre: 'FEBRERO', numero: 2, dias: anoSeleccionado && ((anoSeleccionado % 4 === 0 && anoSeleccionado % 100 !== 0) || anoSeleccionado % 400 === 0) ? 29 : 28 },
    { nombre: 'MARZO', numero: 3, dias: 31 },
    { nombre: 'ABRIL', numero: 4, dias: 30 },
    { nombre: 'MAYO', numero: 5, dias: 31 },
    { nombre: 'JUNIO', numero: 6, dias: 30 },
    { nombre: 'JULIO', numero: 7, dias: 31 },
    { nombre: 'AGOSTO', numero: 8, dias: 31 },
    { nombre: 'SEPTIEMBRE', numero: 9, dias: 30 },
    { nombre: 'OCTUBRE', numero: 10, dias: 31 },
    { nombre: 'NOVIEMBRE', numero: 11, dias: 30 },
    { nombre: 'DICIEMBRE', numero: 12, dias: 31 }
  ]

  // Mapeo de colores por empresa
  const empresaColores = {
    '99': '#AAB4C2',    // Chilquinta
    '1': '#D99C2B',     // Litoral
    '2': '#035AA6',     // Casablanca/Edecsa
    '4': '#588C3F',     // Luzlinares
    '3': '#BF2626'      // Luzparral
  }

  const colorEmpresa = empresaActual?.cd_empresa 
    ? empresaColores[empresaActual.cd_empresa] || '#667eea'
    : '#667eea'

  const getColorParaMes = (mes) => {
    // Si no hay período seleccionado, todos usan el color gris
    if (!periodoSeleccionado) {
      return '#556273'
    }
    
    // Comparar el período del mes con el período seleccionado
    const mesFormato = `${anoSeleccionado}-${String(mes.numero).padStart(2, '0')}`
    
    // Si este mes coincide con el período seleccionado, usa color de empresa
    if (mesFormato === periodoSeleccionado) {
      return colorEmpresa
    }
    
    // Si hay un período en este mes (diferente al seleccionado), usa gris
    return '#556273'
  }

  return (
    <div className="periodos-wrapper">
      <div className="periodos-header">
        <h2 className="periodos-title">Gestión de Períodos</h2>
        <button 
          className="btn-crear-periodo"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancelar' : '+ Crear Período'}
        </button>
      </div>

      {successMessage && (
        <div className="periodos-success-message">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="periodos-error-message">
          {error}
        </div>
      )}

      {showForm && (
        <div className="periodos-form-container">
          <form onSubmit={handleSubmit} className="periodos-form">
            <div className="form-group">
              <label htmlFor="periodo_fec">Selecciona el período (Mes/Año):</label>
              <input
                type="month"
                id="periodo_fec"
                name="periodo_fec"
                value={formData.periodo_fec}
                onChange={handleInputChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-submit"
                disabled={submitting}
              >
                {submitting ? 'Creando...' : 'Crear Período'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="periodos-loading">
          Cargando períodos...
        </div>
      ) : periodos.length === 0 ? (
        <div className="periodos-empty">
          No hay períodos registrados
        </div>
      ) : (
        <div className="periodos-list-container">
          <div className="periodos-filter-section">
            <div className="periodos-count">
              Total de períodos: <strong>{periodos.length}</strong>
            </div>

            <div className="periodos-year-filter">
              <label htmlFor="ano-select">Filtrar por año:</label>
              <select
                id="ano-select"
                value={anoSeleccionado || ''}
                onChange={(e) => setAnoSeleccionado(parseInt(e.target.value))}
                className="year-select"
              >
                {anosUnicos.map(ano => (
                  <option key={ano} value={ano}>
                    {ano}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="periodos-grid">
            {meses.map((mes) => {
              const periodoEnMes = mapaPeriodosPorMes[mes.numero]
              const colorMes = getColorParaMes(mes)
              
              // Verificar si este período es el seleccionado actualmente
              const estaSeleccionado = periodoEnMes && periodoSeleccionado === `${periodoEnMes.ano}-${String(periodoEnMes.mes).padStart(2, '0')}`
              
              return (
                <div 
                  key={mes.numero} 
                  className={`card-base periodo-mes-card ${periodoEnMes ? 'activo' : 'inactivo'} ${estaSeleccionado ? 'selected' : ''}`}
                  style={{
                    borderTopColor: colorMes,
                    '--mes-color': colorMes,
                    cursor: periodoEnMes ? 'pointer' : 'default'
                  }}
                  onClick={() => {
                    if (periodoEnMes) {
                      handleSelectPeriodo(periodoEnMes)
                    }
                  }}
                >
                  <div className="mes-header" style={{ backgroundColor: colorMes }}>
                    {mes.nombre}
                  </div>
                  <div className="mes-content">
                    <div className="mes-dias">
                      {mes.dias}
                    </div>
                    {periodoEnMes && (
                      <div className="mes-periodo-badge">
                        {estaSeleccionado ? '★ Seleccionado' : '✓ Período'}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default Periodos
