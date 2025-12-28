/**
 * Utilities para manejo de formularios
 * Funciones centralizadas para CRUD modal y manejo de datos
 */

/**
 * Actualiza un campo en los datos del formulario
 * Uso: handleInputChange(formData, 'nombre', 'Juan', setFormData)
 * @param {object} formData - Estado actual del formulario
 * @param {string} key - Clave del campo a actualizar
 * @param {any} value - Nuevo valor
 * @param {function} setFormData - Setter del estado
 */
export const handleInputChange = (formData, key, value, setFormData) => {
  setFormData({ ...formData, [key]: value })
}

/**
 * Cierra un modal limpiando la selección y el formulario
 * Uso: handleCloseModal(setSelectedItem, setFormData)
 * @param {function} setSelectedItem - Setter para el item seleccionado
 * @param {function} setFormData - Setter para los datos del formulario
 */
export const handleCloseModal = (setSelectedItem, setFormData) => {
  setSelectedItem(null)
  setFormData(null)
}

/**
 * Maneja el click en una fila para abrir el modal
 * Uso: handleRowClick(solicitud, setSelectedSolicitud, setFormData)
 * @param {object} item - Item seleccionado
 * @param {function} setSelectedItem - Setter para el item seleccionado
 * @param {function} setFormData - Setter para los datos del formulario
 */
export const handleRowClick = (item, setSelectedItem, setFormData) => {
  setSelectedItem(item)
  setFormData({ ...item })
}

/**
 * Cierra el modal después de guardar
 * Generalmente es igual a handleCloseModal
 * @param {function} handleCloseModal - Función para cerrar modal
 */
export const handleSave = (handleCloseModalFn) => {
  handleCloseModalFn()
}

/**
 * Maneja reset de un formulario a valores iniciales
 * Uso: handleResetForm(initialState, setFormData)
 * @param {object} initialState - Estado inicial del formulario
 * @param {function} setFormData - Setter del estado
 */
export const handleResetForm = (initialState, setFormData) => {
  setFormData(initialState)
}

/**
 * Valida que los datos requeridos estén presentes
 * Uso: const valid = validateFormData(formData, ['nombre', 'email'])
 * @param {object} formData - Datos del formulario
 * @param {array} requiredFields - Array de campos requeridos
 * @returns {object} { isValid: boolean, errors: array }
 */
export const validateFormData = (formData, requiredFields = []) => {
  const errors = []
  
  requiredFields.forEach(field => {
    if (!formData[field] || String(formData[field]).trim() === '') {
      errors.push(field)
    }
  })
  
  return {
    isValid: errors.length === 0,
    errors: errors
  }
}

/**
 * Prepara datos del formulario para envío (limpia espacios, convierte tipos)
 * Uso: const datosLimpios = cleanFormData(formData)
 * @param {object} formData - Datos a limpiar
 * @returns {object} Datos limpios
 */
export const cleanFormData = (formData) => {
  const cleaned = {}
  
  Object.keys(formData).forEach(key => {
    const value = formData[key]
    
    // Eliminar espacios en strings
    if (typeof value === 'string') {
      cleaned[key] = value.trim()
    }
    // Mantener otros tipos igual
    else {
      cleaned[key] = value
    }
  })
  
  return cleaned
}

/**
 * Merge de datos del formulario con valores iniciales
 * Útil para edición de registros
 * @param {object} initialData - Datos iniciales
 * @param {object} changes - Cambios realizados
 * @returns {object} Datos mergeados
 */
export const mergeFormData = (initialData, changes) => {
  return {
    ...initialData,
    ...changes
  }
}

/**
 * Verifica si hay cambios entre el estado inicial y actual
 * @param {object} initialData - Datos iniciales
 * @param {object} currentData - Datos actuales
 * @returns {boolean} true si hay cambios
 */
export const hasFormDataChanged = (initialData, currentData) => {
  return JSON.stringify(initialData) !== JSON.stringify(currentData)
}

/**
 * Obtiene solo los campos que cambiaron
 * @param {object} initialData - Datos iniciales
 * @param {object} currentData - Datos actuales
 * @returns {object} Solo los campos que cambiaron
 */
export const getFormDataChanges = (initialData, currentData) => {
  const changes = {}
  
  Object.keys(currentData).forEach(key => {
    if (JSON.stringify(initialData[key]) !== JSON.stringify(currentData[key])) {
      changes[key] = currentData[key]
    }
  })
  
  return changes
}
