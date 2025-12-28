/**
 * Utilities para procesamiento y validación de archivos CSV
 * Funciones para parseo, normalización y transformación de datos CSV
 */

/**
 * Lee un archivo CSV y convierte a array de objetos
 * @param {File} file - Archivo CSV a procesar
 * @returns {Promise<array>} Array de objetos donde cada objeto es una fila
 */
export const parseCSVFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (event) => {
      try {
        const csv = event.target.result
        const records = parseCSV(csv)
        resolve(records)
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => {
      reject(new Error('Error al leer el archivo'))
    }
    
    reader.readAsText(file)
  })
}

/**
 * Parsea una cadena CSV a array de objetos
 * @param {string} csv - Contenido CSV
 * @param {string} delimiter - Delimitador (default ',')
 * @returns {array} Array de objetos
 */
export const parseCSV = (csv, delimiter = ',') => {
  const lines = csv.trim().split('\n')
  if (lines.length === 0) return []
  
  // Parsear headers
  const headers = parseCSVLine(lines[0], delimiter)
  
  // Parsear datos
  const records = []
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '') continue
    
    const values = parseCSVLine(lines[i], delimiter)
    const record = {}
    
    headers.forEach((header, index) => {
      record[header] = values[index] || ''
    })
    
    records.push(record)
  }
  
  return records
}

/**
 * Parsea una línea CSV respetando comillas
 * @param {string} line - Línea CSV
 * @param {string} delimiter - Delimitador
 * @returns {array} Array de valores
 */
export const parseCSVLine = (line, delimiter = ',') => {
  const values = []
  let current = ''
  let insideQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const nextChar = line[i + 1]
    
    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Comilla escapada
        current += '"'
        i++ // Saltar siguiente comilla
      } else {
        // Toggle comillas
        insideQuotes = !insideQuotes
      }
    } else if (char === delimiter && !insideQuotes) {
      // Fin de campo
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  
  // Agregar último valor
  values.push(current.trim())
  
  return values
}

/**
 * Normaliza los headers de un CSV (trim, uppercase, reemplaza espacios)
 * @param {array} headers - Array de headers
 * @returns {array} Headers normalizados
 */
export const normalizeCSVHeaders = (headers) => {
  return headers.map(header => {
    return String(header)
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_') // Reemplazar espacios con _
  })
}

/**
 * Obtiene un valor de una fila CSV probando múltiples claves posibles
 * Útil cuando el CSV puede tener variaciones de nombres de columnas
 * @param {object} row - Fila/registro
 * @param {array} possibleKeys - Array de claves posibles en orden de preferencia
 * @param {any} defaultValue - Valor por defecto
 * @returns {any} Valor encontrado o defaultValue
 */
export const getCSVValue = (row, possibleKeys = [], defaultValue = '') => {
  for (const key of possibleKeys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
      return row[key]
    }
  }
  return defaultValue
}

/**
 * Convierte datos para exportar a CSV
 * @param {array} data - Array de objetos a exportar
 * @param {array} columns - Array de nombres de columnas a incluir (default todas)
 * @returns {string} Contenido CSV
 */
export const convertToCSV = (data, columns = null) => {
  if (!data || data.length === 0) return ''
  
  // Determinar columnas
  const cols = columns || Object.keys(data[0])
  
  // Headers
  const headers = cols.join(',')
  
  // Datos
  const rows = data.map(record => {
    return cols.map(col => {
      const value = record[col]
      // Escapar comillas y envolver en comillas si contiene comas o comillas
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return value || ''
    }).join(',')
  })
  
  return [headers, ...rows].join('\n')
}

/**
 * Descarga un archivo CSV
 * @param {string} csv - Contenido CSV
 * @param {string} filename - Nombre del archivo (default 'datos.csv')
 */
export const downloadCSV = (csv, filename = 'datos.csv') => {
  const element = document.createElement('a')
  element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv))
  element.setAttribute('download', filename)
  element.style.display = 'none'
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

/**
 * Valida que un CSV tenga las columnas requeridas
 * @param {array} headers - Headers del CSV
 * @param {array} requiredColumns - Columnas requeridas
 * @returns {object} { valid: boolean, missingColumns: array }
 */
export const validateCSVColumns = (headers, requiredColumns = []) => {
  const normalizedHeaders = normalizeCSVHeaders(headers)
  const missingColumns = []
  
  requiredColumns.forEach(col => {
    const normalized = String(col).toUpperCase().replace(/\s+/g, '_')
    if (!normalizedHeaders.includes(normalized)) {
      missingColumns.push(col)
    }
  })
  
  return {
    valid: missingColumns.length === 0,
    missingColumns
  }
}

/**
 * Obtiene las columnas en común entre dos arrays
 * @param {array} arr1 - Primer array
 * @param {array} arr2 - Segundo array
 * @returns {array} Columnas que existen en ambos
 */
export const getCommonColumns = (arr1 = [], arr2 = []) => {
  const keys1 = new Set(Object.keys(arr1[0] || {}))
  const keys2 = new Set(Object.keys(arr2[0] || {}))
  return Array.from(keys1).filter(key => keys2.has(key))
}

/**
 * Obtiene estadísticas de un CSV
 * @param {array} data - Array de registros
 * @returns {object} { totalRecords, columns, emptyFields }
 */
export const getCSVStats = (data) => {
  const totalRecords = data.length
  const columns = data.length > 0 ? Object.keys(data[0]) : []
  
  const emptyFields = {}
  columns.forEach(col => {
    emptyFields[col] = data.filter(record => !record[col] || String(record[col]).trim() === '').length
  })
  
  return {
    totalRecords,
    columns,
    emptyFields
  }
}

/**
 * Divide un array grande en chunks
 * Útil para procesar CSV grande en lotes
 * @param {array} array - Array a dividir
 * @param {number} chunkSize - Tamaño de cada chunk
 * @returns {array} Array de chunks
 */
export const chunkArray = (array, chunkSize = 100) => {
  const chunks = []
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize))
  }
  return chunks
}
