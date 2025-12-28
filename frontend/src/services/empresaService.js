import axiosInstance from '../api/axios'

// Obtener todas las empresas
export const getAllEmpresas = async () => {
  try {
    const response = await axiosInstance.get('/empresas')
    return response.data
  } catch (error) {
    console.error('Error al obtener empresas:', error)
    throw error
  }
}

// Obtener una empresa por ID
export const getEmpresaById = async (empresaId) => {
  try {
    const response = await axiosInstance.get(`/empresas/${empresaId}`)
    return response.data
  } catch (error) {
    console.error(`Error al obtener empresa ${empresaId}:`, error)
    throw error
  }
}
