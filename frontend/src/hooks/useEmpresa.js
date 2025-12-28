import { useState, useEffect } from 'react'

/**
 * Hook personalizado para acceder a la empresa seleccionada desde cualquier componente
 * Escucha cambios en tiempo real cuando se actualiza la empresa en el Navbar
 * @returns {Object} Objeto con la información de la empresa actual
 */
export const useEmpresaActual = () => {
  const [empresa, setEmpresa] = useState(() => {
    const empresaJson = localStorage.getItem('empresaActual')
    return empresaJson ? JSON.parse(empresaJson) : null
  })

  useEffect(() => {
    // Escuchar el evento de cambio de empresa
    const handleEmpresaChange = () => {
      const empresaJson = localStorage.getItem('empresaActual')
      setEmpresa(empresaJson ? JSON.parse(empresaJson) : null)
    }

    window.addEventListener('empresaChanged', handleEmpresaChange)
    
    return () => {
      window.removeEventListener('empresaChanged', handleEmpresaChange)
    }
  }, [])

  return empresa
}

/**
 * Función auxiliar para obtener la empresa actual desde cualquier parte de la app
 * @returns {Object} Objeto con la información de la empresa actual
 */
export const getEmpresaActual = () => {
  const empresaJson = localStorage.getItem('empresaActual')
  return empresaJson ? JSON.parse(empresaJson) : null
}
