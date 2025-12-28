import React, { useState, useEffect } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import '../styles/components/grafico-indicadores.css'

/**
 * GraficoIndicadores - Sistema Cartesiano Real
 * 
 * Arquitectura:
 * - Eje Y: dominio numérico [0, maxValor], altura 300px
 * - Eje X: dominio categórico [12 categorías], ancho flexible
 * - Gráfico: rectángulo cartesiano real, escalas independientes
 * - Barras: mapeadas correctamente al espacio cartesiano
 */
function GraficoIndicadores({ indicador, empresaId, periodoActual }) {
  const empresaActual = useEmpresaActual()
  const [datos, setDatos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ============ CARGAR DATOS ============
  useEffect(() => {
    cargarDatos()
  }, [empresaId, periodoActual, indicador])

  const cargarDatos = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (empresaId) params.append('empresa_id', empresaId)
      params.append('indicador', indicador)
      params.append('meses', 12)

      const url = `http://localhost:5000/api/v1/indicadores/historico?${params}`
      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        const datosFormateados = data.data.datos.map(item => ({
          periodo: item.periodo,
          label: formatearPeriodo(item.periodo),
          valor: item.valor,
          exigencia_minima: item.exigencia_minima,
          exigencia_maxima: item.exigencia_maxima
        }))
        
        console.log('✅ Datos cargados:', indicador)
        setDatos(datosFormateados)
      } else {
        console.error('❌ API Error:', data.error)
        setError(data.error || 'Error al cargar datos')
      }
    } catch (err) {
      console.error('Error:', err)
      setError('No se pudieron cargar los datos')
    } finally {
      setLoading(false)
    }
  }

  const formatearPeriodo = (periodo) => {
    const [año, mes] = periodo.split('-')
    return `${mes}/${año}`
  }

  const getEtiquetaIndicador = () => {
    const etiquetas = {
      rr: 'RR - Respondidas',
      ri: 'RI - Ingresadas',
      rrps: 'RRPS - Presentadas a Superintendencia',
      rrp: 'RRP - Respondidas en Plazo',
      eficiencia: 'Eficiencia (%)',
      eficacia: 'Eficacia (%)',
      oportunidad: 'Oportunidad (%)',
      tiempo_promedio: 'Tiempo Promedio (días)'
    }
    return etiquetas[indicador] || indicador
  }

  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }

  const getColorIndicador = () => {
    const empresaColores = {
      '99': '#AAB4C2', '1': '#D99C2B', '2': '#035AA6', '4': '#588C3F', '3': '#BF2626'
    }
    const idToUse = empresaActual?.cd_empresa || empresaActual?.empresa_id || empresaId
    const empresaIdStr = idToUse?.toString()
    return (empresaIdStr && empresaColores[empresaIdStr]) ? empresaColores[empresaIdStr] : '#3B82F6'
  }

  const getColorLinea = () => {
    const coloresLinea = {
      '99': '#FF0000', '1': '#0B7ABF', '2': '#03A678', '4': '#F2D027', '3': '#0080FF'
    }
    const idToUse = empresaActual?.cd_empresa || empresaActual?.empresa_id || empresaId
    const empresaIdStr = idToUse?.toString()
    return (empresaIdStr && coloresLinea[empresaIdStr]) ? coloresLinea[empresaIdStr] : '#FF0000'
  }

  if (loading) return <div className="grafico-loading">Cargando datos...</div>
  if (error) return <div className="grafico-error">{error}</div>

  // ============ GENERAR DATOS PARA MOSTRAR ============
  function generarMeses12() {
    const meses = []
    const [año, mes] = periodoActual.split('-')
    let currentYear = parseInt(año)
    let currentMonth = parseInt(mes)
    
    for (let i = 12; i >= 0; i--) {
      let calcMonth = currentMonth - i
      let calcYear = currentYear
      
      while (calcMonth <= 0) {
        calcMonth += 12
        calcYear -= 1
      }
      
      const periodo = `${calcYear}-${String(calcMonth).padStart(2, '0')}`
      const datosDelMes = datos.find(d => d.periodo === periodo)
      
      meses.push({
        periodo,
        label: formatearPeriodo(periodo),
        valor: datosDelMes ? datosDelMes.valor : null,
        conDatos: !!datosDelMes
      })
    }
    return meses
  }

  const datosParaMostrar = generarMeses12()
  const valoresReales = datosParaMostrar.filter(d => d.conDatos).map(d => d.valor)
  
  // Escala Y: encontrar máximo y redondear
  let maxValor = 100
  if (valoresReales.length > 0) {
    const maxValorReal = Math.max(...valoresReales)
    if (maxValorReal > 0) {
      const redondeo = Math.pow(10, Math.floor(Math.log10(maxValorReal)))
      maxValor = Math.ceil(maxValorReal / redondeo) * redondeo
    }
  }
  const minValor = 0
  const rango = maxValor - minValor

  if (valoresReales.length === 0) {
    return (
      <div className="grafico-container">
        <div className="grafico-header">
          <h3>{getEtiquetaIndicador()}</h3>
          <p>Últimos 12 meses</p>
        </div>
        <div className="sin-datos-container">
          <div className="sin-datos">Sin datos disponibles</div>
        </div>
      </div>
    )
  }

  // Línea de tendencia
  const puntosLinea = datosParaMostrar
    .map((item, idx) => {
      const valor = item.conDatos ? item.valor : 0
      const porcentaje = (valor - minValor) / rango * 100
      const x = ((idx + 0.5) / datosParaMostrar.length) * 100
      const y = 100 - porcentaje
      return `${x},${y}`
    })
    .join(' ')

  return (
    <div className="grafico-container" style={{ '--color-indicador': getColorLinea() }}>
      {/* HEADER */}
      <div className="grafico-header">
        <h3>{getEtiquetaIndicador()}</h3>
        <p>Últimos 12 meses</p>
      </div>

      {/* LÍNEA DE TENDENCIA MINI */}
      <div className="grafico-linea-mini">
        <svg className="linea-tendencia-mini" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={puntosLinea}
            fill="none"
            stroke={getColorLinea()}
            strokeWidth="3"
            strokeDasharray="5,5"
            vectorEffect="non-scaling-stroke"
            opacity={1}
          />
        </svg>
      </div>

      {/* SECCIÓN DE PROGRESO */}
      <div className="grafico-progreso-section">
        <div className="progreso-info">
          <span className="progreso-label">Valor Actual</span>
          <span className="progreso-valor">
            {datosParaMostrar[datosParaMostrar.length - 1]?.valor?.toFixed(2).replace('.', ',') || '0,0'}
          </span>
        </div>
        <div className="progreso-bar-container">
          <div 
            className="progreso-bar" 
            style={{
              width: `${Math.min((datosParaMostrar[datosParaMostrar.length - 1]?.valor || 0) / maxValor * 100, 100)}%`,
              backgroundColor: getColorIndicador()
            }}
          />
        </div>
        <div className="progreso-max">Máx: {maxValor.toFixed(0)}</div>
      </div>

      {/* GRÁFICO CARTESIANO CON CSS GRID */}
      <div className="grafico-wrapper">
        <div className="grafico-cartesiano">
          {/* EJE Y: Valores numéricos */}
          <div className="eje-y">
            <div className="eje-y-valor">{maxValor.toFixed(0)}</div>
            <div className="eje-y-valor">{(minValor + rango * 0.75).toFixed(0)}</div>
            <div className="eje-y-valor">{(minValor + rango / 2).toFixed(0)}</div>
            <div className="eje-y-valor">{(minValor + rango * 0.25).toFixed(0)}</div>
            <div className="eje-y-valor">{minValor.toFixed(0)}</div>
          </div>

          {/* PLOT AREA: Barras */}
          <div className="plot-area">
            <div className="grafico-chart">
              {datosParaMostrar.map((item, idx) => {
                const valor = item.conDatos ? item.valor : 0
                const altoPorcentaje = (valor - minValor) / rango * 100
                const colorBarra = getColorIndicador()
                
                return (
                  <div key={idx} className="barra-grupo">
                    <div className="barra-contenedor">
                      <div
                        className="barra"
                        style={{
                          height: `${altoPorcentaje}%`,
                          backgroundColor: hexToRgba(colorBarra, 1),
                          borderColor: colorBarra,
                          borderWidth: '2px',
                          borderStyle: 'solid',
                          opacity: item.conDatos ? 1 : 0.4
                        }}
                      >
                        {altoPorcentaje > 0 && (
                          <div className="barra-valor">
                            {parseFloat(valor).toFixed(1).replace('.', ',')}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* GRID SPACER: Celda auxiliar para alinear eje X */}
          <div className="grid-spacer"></div>

          {/* EJE X: Etiquetas */}
          <div className="eje-x-container">
            {datosParaMostrar.map((item, idx) => (
              <div key={`label-${idx}`} className="eje-x-label">
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GraficoIndicadores
