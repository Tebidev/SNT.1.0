import axiosInstance from '../api/axios'

// Obtener todos los períodos disponibles
export const getAllPeriodos = async () => {
  try {
    const response = await axiosInstance.get('/periodos')
    return response.data.data
  } catch (error) {
    console.error('Error al obtener períodos:', error)
    throw error
  }
}

// Crear un nuevo período
export const crearPeriodo = async (periodoData) => {
  try {
    const response = await axiosInstance.post('/periodos', periodoData)
    return response.data
  } catch (error) {
    console.error('Error al crear período:', error)
    throw error
  }
}

// Obtener período por ID
export const getPeriodoById = async (id) => {
  try {
    const response = await axiosInstance.get(`/periodos/${id}`)
    return response.data
  } catch (error) {
    console.error('Error al obtener período:', error)
    throw error
  }
}

// Actualizar período
export const actualizarPeriodo = async (id, periodoData) => {
  try {
    const response = await axiosInstance.put(`/periodos/${id}`, periodoData)
    return response.data
  } catch (error) {
    console.error('Error al actualizar período:', error)
    throw error
  }
}

// Eliminar período
export const eliminarPeriodo = async (id) => {
  try {
    const response = await axiosInstance.delete(`/periodos/${id}`)
    return response.data
  } catch (error) {
    console.error('Error al eliminar período:', error)
    throw error
  }
}
