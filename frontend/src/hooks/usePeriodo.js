import { useState, useEffect } from 'react'

/**
 * Hook para acceder al período seleccionado globalmente
 * Escucha cambios de período en toda la aplicación
 * @returns {string} Período actual en formato YYYY-MM
 */
export const usePeriodoActual = () => {
  const [periodo, setPeriodo] = useState(() => {
    return localStorage.getItem('periodoSeleccionado') || ''
  })

  useEffect(() => {
    const handlePeriodoChanged = () => {
      const nuevoPeriodo = localStorage.getItem('periodoSeleccionado') || ''
      setPeriodo(nuevoPeriodo)
    }

    window.addEventListener('periodoChanged', handlePeriodoChanged)

    return () => {
      window.removeEventListener('periodoChanged', handlePeriodoChanged)
    }
  }, [])

  return periodo
}

export default usePeriodoActual
