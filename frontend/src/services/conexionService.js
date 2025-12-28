import axios from '../api/axios'

const conexionService = {
  // Calcular y poblar la tabla de conexiones
  calcularConexiones: async (empresaId, periodo) => {
    try {
      const response = await axios.post('/conexiones/calcular', {
        empresa_id: empresaId,
        periodo: periodo,
      })
      return response.data
    } catch (error) {
      throw error.response?.data || { 
        success: false, 
        message: 'Error al calcular conexiones' 
      }
    }
  },

  // Obtener información de conexiones
  obtenerConexiones: async () => {
    try {
      const response = await axios.get('/conexiones')
      return response.data
    } catch (error) {
      throw error.response?.data || { 
        success: false, 
        message: 'Error al obtener conexiones' 
      }
    }
  },

  // Obtener listado de conexiones exitosas filtradas por empresa y período
  listarConexiones: async (empresaId, periodo) => {
    try {
      // Convertir formato "11-2025" a "112025"
      const periodoFormato = periodo.replace('-', '')
      const response = await axios.get('/conexiones/listar', {
        params: {
          empresa_id: empresaId,
          periodo: periodoFormato,
        }
      })
      return response.data
    } catch (error) {
      throw error.response?.data || { 
        success: false, 
        message: 'Error al obtener listado de conexiones' 
      }
    }
  },
}

export default conexionService
