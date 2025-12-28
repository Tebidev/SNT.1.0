import React, { useState, useEffect } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import '../styles/components/indicadores.css'

function IndicadoresComponent() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [indicadores, setIndicadores] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [indicadorSeleccionado, setIndicadorSeleccionado] = useState('eficiencia')

  useEffect(() => {
    const handlePeriodoChange = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      setPeriodoActual(nuevoPeriodo)
    }

    window.addEventListener('periodoChanged', handlePeriodoChange)
    return () => window.removeEventListener('periodoChanged', handlePeriodoChange)
  }, [])

  useEffect(() => {
    cargarIndicadores()
  }, [empresaActual?.empresa_id, periodoActual])

  const cargarIndicadores = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (empresaActual?.empresa_id) {
        params.append('empresa_id', empresaActual.empresa_id)
      }
      if (periodoActual) {
        params.append('periodo', periodoActual)
      }

      const response = await fetch(`http://localhost:5000/api/v1/indicadores?${params}`)
      const data = await response.json()

      if (data.success) {
        setIndicadores(data.data)
      } else {
        setError(data.error || 'Error al cargar indicadores')
      }
    } catch (err) {
      console.error('Error al cargar indicadores:', err)
      setError('No se pudieron cargar los indicadores')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="indicadores-loading">Cargando...</div>
  }

  if (error) {
    return <div className="indicadores-error">{error}</div>
  }

  if (!indicadores) {
    return <div className="indicadores-empty">Sin datos</div>
  }

  // Función para determinar si un indicador cumple con la exigencia
  const cumpleExigencia = (indicador, valor, minimo, maximo) => {
    // Si no hay exigencia, siempre cumple
    if (minimo === null && maximo === null) {
      return true
    }
    // Si hay mínimo
    if (minimo !== null && maximo === null) {
      return valor >= minimo
    }
    // Si hay máximo
    if (minimo === null && maximo !== null) {
      return valor <= maximo
    }
    // Si hay ambos
    return valor >= minimo && valor <= maximo
  }

  // Configuración de indicadores
  const indicadoresConfig = [
    {
      key: 'rr',
      label: 'RR (Respondidas)',
      value: indicadores.rr,
      formato: (v) => v.toFixed(0),
      minimo: null,
      maximo: null,
      stats: `Total: ${indicadores.rr}`
    },
    {
      key: 'ri',
      label: 'RI (Ingresadas)',
      value: indicadores.ri,
      formato: (v) => v.toFixed(0),
      minimo: null,
      maximo: null,
      stats: `Total: ${indicadores.ri}`
    },
    {
      key: 'rrps',
      label: 'RRPS (Presentadas)',
      value: indicadores.rrps,
      formato: (v) => v.toFixed(0),
      minimo: null,
      maximo: null,
      stats: `Total: ${indicadores.rrps}`
    },
    {
      key: 'rrp',
      label: 'RRP (En Plazo)',
      value: indicadores.rrp,
      formato: (v) => v.toFixed(0),
      minimo: null,
      maximo: null,
      stats: `Total: ${indicadores.rrp}`
    },
    {
      key: 'eficiencia',
      label: 'Eficiencia',
      value: indicadores.eficiencia,
      formato: (v) => v.toFixed(3).replace('.', ',') + '%',
      minimo: 99.0,
      maximo: null,
      stats: `Exigencia: ≥ 99.0%`
    },
    {
      key: 'eficacia',
      label: 'Eficacia',
      value: indicadores.eficacia,
      formato: (v) => v.toFixed(3).replace('.', ',') + '%',
      minimo: null,
      maximo: null,
      stats: `Sin exigencia`
    },
    {
      key: 'oportunidad',
      label: 'Oportunidad',
      value: indicadores.oportunidad,
      formato: (v) => v.toFixed(3).replace('.', ',') + '%',
      minimo: 99.0,
      maximo: null,
      stats: `Exigencia: ≥ 99.0%`
    },
    {
      key: 'tiempo_promedio',
      label: 'Tiempo Prom. (días)',
      value: indicadores.tiempo_promedio,
      formato: (v) => v.toFixed(3).replace('.', ','),
      minimo: null,
      maximo: 1.0,
      stats: `Exigencia: ≤ 1.0 día`
    }
  ]

  const handleIndicadorClick = (key) => {
    setIndicadorSeleccionado(key)
    // Emitir evento global para actualizar el gráfico
    window.dispatchEvent(new CustomEvent('indicadorSeleccionado', { detail: { indicador: key } }))
  }

  return (
    <div className="indicadores-container">
      <div className="indicadores-grid">
        {indicadoresConfig.map((config) => {
          const cumple = cumpleExigencia(config.key, config.value, config.minimo, config.maximo)
          const statusClass = cumple ? 'cumple-exigencia' : 'no-cumple-exigencia'
          const isSelected = indicadorSeleccionado === config.key

          return (
            <div 
              key={config.key} 
              className={`indicador-card ${statusClass} ${isSelected ? 'selected' : ''}`}
              onClick={() => handleIndicadorClick(config.key)}
              role="button"
              tabIndex={0}
            >
              <div className="indicador-value">{config.formato(config.value)}</div>
              <div className="indicador-content">
                <div className="indicador-label">{config.label}</div>
                <div className="indicador-stats">{config.stats}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default IndicadoresComponent
