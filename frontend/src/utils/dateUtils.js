/**
 * Utilities para manejo de fechas
 * Funciones centralizadas para formateo y validación de fechas
 */

/**
 * Formatea una fecha al formato DD-MM-YYYY
 * @param {string|Date} fecha - Fecha a formatear (puede ser string ISO o Date)
 * @param {string} formato - Formato deseado: 'DD-MM-YYYY' (default), 'YYYY-MM-DD', 'YYYY-MM'
 * @returns {string} Fecha formateada o '-' si es inválida
 */
export const formatearFecha = (fecha, formato = 'DD-MM-YYYY') => {
  if (!fecha) return '-'
  
  try {
    const date = new Date(fecha)
    if (isNaN(date.getTime())) return '-'
    
    const dia = String(date.getDate()).padStart(2, '0')
    const mes = String(date.getMonth() + 1).padStart(2, '0')
    const año = date.getFullYear()
    
    switch (formato) {
      case 'DD-MM-YYYY':
        return `${dia}-${mes}-${año}`
      case 'YYYY-MM-DD':
        return `${año}-${mes}-${dia}`
      case 'YYYY-MM':
        return `${año}-${mes}`
      default:
        return `${dia}-${mes}-${año}`
    }
  } catch (error) {
    return '-'
  }
}

/**
 * Valida si una fecha es válida
 * @param {string} dateString - Fecha a validar (formatos: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY)
 * @returns {boolean} true si la fecha es válida
 */
export const isValidDate = (dateString) => {
  if (!dateString) return false
  
  // Aceptar formatos: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY
  const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{2}-\d{2}-\d{4}$|^\d{2}\/\d{2}\/\d{4}$/
  if (!dateRegex.test(dateString)) return false
  
  try {
    const date = new Date(dateString)
    return !isNaN(date.getTime())
  } catch {
    return false
  }
}

/**
 * Parsea una fecha y extrae año, mes, día
 * @param {string} dateString - Fecha en formato DD-MM-YYYY, DD/MM/YYYY o YYYY-MM-DD
 * @returns {object} { año, mes, dia } o null si es inválida
 */
export const parseDateComponents = (dateString) => {
  if (!dateString) return null
  
  const dateTrim = String(dateString).trim()
  let año, mes, dia
  
  // Formato YYYY-MM-DD
  if (dateTrim.includes('-') && dateTrim.split('-')[0].length === 4) {
    const [a, m, d] = dateTrim.split('-')
    año = a
    mes = m
    dia = d
  }
  // Formato DD-MM-YYYY
  else if (dateTrim.includes('-') && dateTrim.split('-')[2]?.length === 4) {
    const [d, m, a] = dateTrim.split('-')
    año = a
    mes = m
    dia = d
  }
  // Formato DD/MM/YYYY
  else if (dateTrim.includes('/')) {
    const [d, m, a] = dateTrim.split('/')
    año = a
    mes = m
    dia = d
  }
  else {
    return null
  }
  
  return { año: parseInt(año), mes: parseInt(mes), dia: parseInt(dia) }
}

/**
 * Convierte una fecha a formato YYYY-MM-DD
 * @param {string} dateString - Fecha en formato DD-MM-YYYY, DD/MM/YYYY o YYYY-MM-DD
 * @returns {string} Fecha en formato YYYY-MM-DD o null si es inválida
 */
export const toISODateFormat = (dateString) => {
  const components = parseDateComponents(dateString)
  if (!components) return null
  
  const { año, mes, dia } = components
  return `${año}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

/**
 * Obtiene el período (YYYY-MM) a partir de una fecha
 * @param {string} dateString - Fecha en diversos formatos
 * @returns {string} Período en formato YYYY-MM o null si es inválida
 */
export const getPeriodFromDate = (dateString) => {
  const components = parseDateComponents(dateString)
  if (!components) return null
  
  const { año, mes } = components
  return `${año}-${String(mes).padStart(2, '0')}`
}

/**
 * Calcula si es año bisiesto
 * @param {number} año - Año a verificar
 * @returns {boolean} true si es bisiesto
 */
export const isLeapYear = (año) => {
  return (año % 4 === 0 && año % 100 !== 0) || (año % 400 === 0)
}

/**
 * Obtiene la cantidad de días en un mes
 * @param {number} mes - Mes (1-12)
 * @param {number} año - Año (para febrero)
 * @returns {number} Cantidad de días
 */
export const getDaysInMonth = (mes, año) => {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (mes === 2 && isLeapYear(año)) {
    return 29
  }
  return days[mes - 1] || 0
}

/**
 * Suma días a una fecha
 * @param {string|Date} fecha - Fecha inicial
 * @param {number} days - Días a sumar (puede ser negativo)
 * @returns {Date} Nueva fecha
 */
export const addDays = (fecha, days) => {
  const date = new Date(fecha)
  date.setDate(date.getDate() + days)
  return date
}

/**
 * Calcula la diferencia en días entre dos fechas
 * @param {string|Date} fecha1 - Primera fecha
 * @param {string|Date} fecha2 - Segunda fecha
 * @returns {number} Diferencia en días
 */
export const daysDifference = (fecha1, fecha2) => {
  const date1 = new Date(fecha1)
  const date2 = new Date(fecha2)
  const diffTime = Math.abs(date2 - date1)
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}
