/**
 * Utilities para manejo de filtros en tablas
 * Funciones centralizadas para filtrado, paginación y limpieza
 */

/**
 * Limpia todos los filtros de columna
 * Uso: handleLimpiarFiltros(setFiltrosColumna, setPaginaActual)
 * @param {function} setFiltrosColumna - Setter para los filtros
 * @param {function} setPaginaActual - Setter para la página actual
 */
export const handleLimpiarFiltros = (setFiltrosColumna, setPaginaActual) => {
  setFiltrosColumna({})
  if (setPaginaActual) {
    setPaginaActual(1)
  }
}

/**
 * Limpia un filtro específico
 * @param {string} columnName - Nombre de la columna a limpiar
 * @param {object} filtrosColumna - Filtros actuales
 * @param {function} setFiltrosColumna - Setter para los filtros
 */
export const handleLimpiarFiltroColumna = (columnName, filtrosColumna, setFiltrosColumna) => {
  const nuevosFiltros = { ...filtrosColumna }
  delete nuevosFiltros[columnName]
  setFiltrosColumna(nuevosFiltros)
}

/**
 * Aplica un filtro a una columna
 * @param {string} columnName - Nombre de la columna
 * @param {string} filterValue - Valor del filtro
 * @param {object} filtrosColumna - Filtros actuales
 * @param {function} setFiltrosColumna - Setter para los filtros
 * @param {function} setPaginaActual - Setter para resetear a página 1
 */
export const handleAplicarFiltro = (columnName, filterValue, filtrosColumna, setFiltrosColumna, setPaginaActual) => {
  const nuevosFiltros = { ...filtrosColumna }
  
  if (filterValue === '' || filterValue === null) {
    delete nuevosFiltros[columnName]
  } else {
    nuevosFiltros[columnName] = filterValue
  }
  
  setFiltrosColumna(nuevosFiltros)
  
  if (setPaginaActual) {
    setPaginaActual(1) // Resetear a primera página
  }
}

/**
 * Filtra un array de datos según los filtros aplicados
 * @param {array} data - Array de datos a filtrar
 * @param {object} filtrosColumna - Objeto con filtros por columna
 * @returns {array} Datos filtrados
 */
export const aplicarFiltrosAData = (data, filtrosColumna) => {
  if (!filtrosColumna || Object.keys(filtrosColumna).length === 0) {
    return data
  }
  
  return data.filter(registro => {
    return Object.keys(filtrosColumna).every(columnName => {
      const filterValue = String(filtrosColumna[columnName]).toLowerCase()
      const registroValue = String(registro[columnName] || '').toLowerCase()
      return registroValue.includes(filterValue)
    })
  })
}

/**
 * Limpia referencias de CSV después de subida exitosa
 * Uso: handleSalirCSV(setRegistrosConErrores, csvUploadRef)
 * @param {function} setRegistrosConErrores - Setter para errores
 * @param {object} csvUploadRef - Ref del componente CSVUpload
 */
export const handleSalirCSV = (setRegistrosConErrores, csvUploadRef) => {
  setRegistrosConErrores([])
  
  if (csvUploadRef && csvUploadRef.current && csvUploadRef.current.limpiarArchivo) {
    csvUploadRef.current.limpiarArchivo()
  }
}

/**
 * Retorna el estado filtrado y paginado de una tabla
 * @param {array} data - Array de datos
 * @param {object} filtrosColumna - Filtros aplicados
 * @param {number} paginaActual - Página actual (1-indexed)
 * @param {number} registrosPorPagina - Registros por página (default 10)
 * @returns {object} { dataFiltrada, dataPaginada, totalPaginas }
 */
export const getFilteredAndPaginatedData = (data, filtrosColumna, paginaActual, registrosPorPagina = 10) => {
  const dataFiltrada = aplicarFiltrosAData(data, filtrosColumna)
  
  const totalPaginas = Math.ceil(dataFiltrada.length / registrosPorPagina)
  const startIndex = (paginaActual - 1) * registrosPorPagina
  const dataPaginada = dataFiltrada.slice(startIndex, startIndex + registrosPorPagina)
  
  return {
    dataFiltrada,
    dataPaginada,
    totalPaginas,
    totalRegistros: dataFiltrada.length
  }
}

/**
 * Obtiene el array de números de páginas para pagination
 * @param {number} paginaActual - Página actual
 * @param {number} totalPaginas - Total de páginas
 * @param {number} ventana - Cantidad de páginas a mostrar alrededor (default 2)
 * @returns {array} Array de números de página a mostrar
 */
export const getPaginationPages = (paginaActual, totalPaginas, ventana = 2) => {
  const pages = []
  const start = Math.max(1, paginaActual - ventana)
  const end = Math.min(totalPaginas, paginaActual + ventana)
  
  if (start > 1) {
    pages.push(1)
    if (start > 2) pages.push('...')
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  if (end < totalPaginas) {
    if (end < totalPaginas - 1) pages.push('...')
    pages.push(totalPaginas)
  }
  
  return pages
}

/**
 * Maneja cambio de página
 * @param {number} nuevaPagina - Nueva página a ir
 * @param {number} totalPaginas - Total de páginas
 * @param {function} setPaginaActual - Setter para la página
 */
export const handleChangePage = (nuevaPagina, totalPaginas, setPaginaActual) => {
  if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
    setPaginaActual(nuevaPagina)
  }
}

/**
 * Valida si hay filtros activos
 * @param {object} filtrosColumna - Filtros actuales
 * @returns {boolean} true si hay filtros activos
 */
export const hasFiltrosActivos = (filtrosColumna) => {
  return filtrosColumna && Object.keys(filtrosColumna).length > 0
}
