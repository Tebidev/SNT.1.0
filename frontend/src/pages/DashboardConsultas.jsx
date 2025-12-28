import React, { useState, useEffect } from 'react'
import { useEmpresaActual } from '../hooks/useEmpresa'
import IndicadoresComponent from '../components/IndicadoresComponent'
import GraficoIndicadores from '../components/GraficoIndicadores'
import '../styles/pages/dashboard-consultas.css'

function DashboardConsultas() {
  const empresaActual = useEmpresaActual()
  const [periodoActual, setPeriodoActual] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [indicadorSeleccionado, setIndicadorSeleccionado] = useState('eficiencia')

  console.log('🏢 DashboardConsultas - empresaActual:', empresaActual)
  console.log('🏢 empresaId que se va a pasar:', empresaActual?.cd_empresa || empresaActual?.empresa_id)

  useEffect(() => {
    const handlePeriodoChange = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      setPeriodoActual(nuevoPeriodo)
    }

    const handleIndicadorSeleccionado = (event) => {
      setIndicadorSeleccionado(event.detail.indicador)
    }

    window.addEventListener('periodoChanged', handlePeriodoChange)
    window.addEventListener('indicadorSeleccionado', handleIndicadorSeleccionado)
    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChange)
      window.removeEventListener('indicadorSeleccionado', handleIndicadorSeleccionado)
    }
  }, [])

  return (
    <div className="dashboard-consultas">

      <div className="dashboard-content">
        {/* Sección izquierda: Tarjetas de indicadores */}
        <div className="dashboard-left">
          <IndicadoresComponent />
        </div>

        {/* Sección derecha: Gráficos */}
        <div className="dashboard-right">
          <GraficoIndicadores 
            indicador={indicadorSeleccionado}
            empresaId={empresaActual?.empresa_id || empresaActual?.cd_empresa}
            periodoActual={periodoActual}
          />
        </div>
      </div>
    </div>
  )
}

export default DashboardConsultas
