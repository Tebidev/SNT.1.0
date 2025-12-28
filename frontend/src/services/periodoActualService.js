/**
 * Servicio para acceder y gestionar el período seleccionado globalmente
 * Utiliza localStorage para persistencia entre sesiones
 */

/**
 * Obtiene el período seleccionado actualmente
 * @returns {string} Período en formato YYYY-MM o string vacío si no está definido
 */
export const getPeriodoActual = () => {
  return localStorage.getItem('periodoSeleccionado') || ''
}

/**
 * Establece el período seleccionado
 * @param {string} periodo - Período en formato YYYY-MM
 */
export const setPeriodoActual = (periodo) => {
  localStorage.setItem('periodoSeleccionado', periodo)
  // Disparar evento para notificar a otros componentes
  window.dispatchEvent(new Event('periodoChanged'))
}

/**
 * Limpia el período seleccionado
 */
export const clearPeriodoActual = () => {
  localStorage.removeItem('periodoSeleccionado')
  window.dispatchEvent(new Event('periodoChanged'))
}

/**
 * Hook de React para usar el período seleccionado (alternativa a useState)
 * Este servicio también proporciona utilidades para acceder globalmente sin necesidad de hook
 */
export default {
  getPeriodoActual,
  setPeriodoActual,
  clearPeriodoActual
}
