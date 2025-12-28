/**
 * Formatea un RUT chileno
 * @param {string|number} rut - RUT sin formato
 * @param {string|number} dv - Dígito verificador
 * @returns {string} RUT formateado (ej: 12.345.678-9)
 */
export const formatRut = (rut, dv) => {
  if (!rut) return ''
  
  const rutStr = rut.toString()
  const formattedRut = rutStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  
  return dv ? `${formattedRut}-${dv}` : formattedRut
}

/**
 * Limpia el formato de un RUT
 * @param {string} rut - RUT formateado
 * @returns {string} RUT sin puntos ni guión
 */
export const cleanRut = (rut) => {
  if (!rut) return ''
  return rut.replace(/\./g, '').replace(/-/g, '')
}
