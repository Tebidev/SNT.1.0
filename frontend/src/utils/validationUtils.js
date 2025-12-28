/**
 * Validación: ID_EMP_SOL_PRO no sea null/vacío
 * @param {string} id - Valor del campo ID_EMP_SOL_PRO
 * @returns {boolean} - true si es válido, false si está vacío
 */
export const validateIDNotNull = (id) => {
  return id && String(id).trim() !== ''
}

/**
 * Validación: EMPRESA_ID coincida con la empresa seleccionada
 * @param {string|number} registroEmpresa - Valor del campo EMPRESA_ID del CSV
 * @param {object} empresaActual - Objeto de empresa seleccionada con propiedad empresa_id
 * @returns {boolean} - true si coincide, false si no coincide
 */
export const validateCompanyMatch = (registroEmpresa, empresaActual) => {
  if (!empresaActual) return true // Si no hay empresa seleccionada, no validar
  
  const registroEmpresaStr = String(registroEmpresa).trim()
  const empresaEsperadaStr = String(empresaActual.empresa_id).trim()
  
  return registroEmpresaStr === empresaEsperadaStr
}

/**
 * Validación: Fecha de ingreso corresponda al período seleccionado
 * Soporta formatos: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY
 * @param {string} fechaIngreso - Valor del campo INGRESO
 * @param {string} periodoActual - Período en formato YYYY-MM
 * @returns {object} - { valido: boolean, periodo: string|null, error: string|null }
 */
export const validateIngresoDate = (fechaIngreso, periodoActual) => {
  if (!fechaIngreso || !periodoActual) {
    return { valido: true, periodo: null, error: null }
  }

  const fechaTrim = String(fechaIngreso).trim()
  let periodo = null
  let esFormatoValido = false

  // Intentar formato YYYY-MM-DD
  if (fechaTrim.includes('-')) {
    const partes = fechaTrim.split('-')
    
    // Formato YYYY-MM-DD
    if (partes.length >= 3 && partes[0].length === 4) {
      periodo = partes[0] + '-' + partes[1]
      esFormatoValido = true
    }
    // Formato DD-MM-YYYY
    else if (partes.length >= 3 && partes[2].length === 4) {
      periodo = partes[2] + '-' + partes[1]
      esFormatoValido = true
    }
  }
  // Intentar formato DD/MM/YYYY
  else if (fechaTrim.includes('/')) {
    const partes = fechaTrim.split('/')
    if (partes.length >= 3 && partes[2].length === 4) {
      periodo = partes[2] + '-' + partes[1]
      esFormatoValido = true
    }
  }

  // Si el formato no es válido
  if (!esFormatoValido) {
    return {
      valido: false,
      periodo: null,
      error: 'Formato de fecha inválido (debe ser YYYY-MM-DD, DD-MM-YYYY o DD/MM/YYYY)'
    }
  }

  // Si el período no coincide
  if (periodo !== periodoActual) {
    return {
      valido: false,
      periodo: periodo,
      error: `Período ${periodo} no coincide con ${periodoActual}`
    }
  }

  return {
    valido: true,
    periodo: periodo,
    error: null
  }
}

/**
 * Validación: ID_EMP_SOL_PRO debe coincidir con formato EMPRESA(5 letras) + SOLICITUD + PRODUCTO
 * Ejemplo: CHILQ1356639091128762 = CHILQ (de CHILQUINTA) + 135663909 (solicitud) + 1128762 (producto)
 * @param {string} id - Valor del campo ID_EMP_SOL_PRO
 * @param {string} solicitud - Valor del campo SOLICITUD
 * @param {string} producto - Valor del campo PRODUCTO
 * @param {string} nombreEmpresa - Nombre de la empresa seleccionada
 * @returns {object} - { valido: boolean, error: string|null, esperado: string|null, actual: string|null }
 */
export const validateIDFormat = (id, solicitud, producto, nombreEmpresa) => {
  if (!id || !solicitud || !producto || !nombreEmpresa) {
    return { valido: true, error: null, esperado: null, actual: null } // No validar si faltan datos
  }

  const idTrim = String(id).trim()
  const solicitudTrim = String(solicitud).trim()
  const productoTrim = String(producto).trim()

  // Obtener las 5 primeras letras del nombre de la empresa (en mayúsculas)
  const empresaPrefijo = nombreEmpresa.substring(0, 5).toUpperCase()

  // Construir el ID esperado: EMPRESA_PREFIJO + SOLICITUD + PRODUCTO
  const idEsperado = empresaPrefijo + solicitudTrim + productoTrim

  // Comparar exactamente
  if (idTrim !== idEsperado) {
    return {
      valido: false,
      error: `ID_EMP_SOL_PRO debe ser ${idEsperado} pero está ${idTrim}`,
      esperado: idEsperado,
      actual: idTrim
    }
  }

  return { valido: true, error: null, esperado: idEsperado, actual: idTrim }
}

/**
 * Validación completa de un registro del CSV
 * @param {object} registro - Objeto con los datos del registro
 * @param {object} headers - Array de nombres de columnas del CSV
 * @param {object} empresaActual - Empresa seleccionada
 * @param {string} periodoActual - Período seleccionado (YYYY-MM)
 * @returns {object} - { errores: [string], valido: boolean }
 */
export const validateRecord = (registro, headers, empresaActual, periodoActual) => {
  const errores = []

  // Obtener índices de los campos
  const idIndex = headers.findIndex(h => h === 'ID_EMP_SOL_PRO')
  const empresaIndex = headers.findIndex(h => h === 'EMPRESA_ID')
  const ingresoIndex = headers.findIndex(h => h === 'INGRESO')

  // Validar ID_EMP_SOL_PRO
  if (idIndex >= 0) {
    const id = registro[idIndex]
    if (!validateIDNotNull(id)) {
      errores.push('ID_EMP_SOL_PRO')
    }
  }

  // Validar EMPRESA_ID
  if (empresaIndex >= 0 && empresaActual) {
    const empresaId = registro[empresaIndex]
    if (!validateCompanyMatch(empresaId, empresaActual)) {
      errores.push('EMPRESA_ID')
    }
  }

  // Validar INGRESO
  if (ingresoIndex >= 0 && periodoActual) {
    const fechaIngreso = registro[ingresoIndex]
    const resultadoValidacion = validateIngresoDate(fechaIngreso, periodoActual)
    if (!resultadoValidacion.valido) {
      errores.push('INGRESO')
    }
  }

  return {
    errores: errores,
    valido: errores.length === 0
  }
}
