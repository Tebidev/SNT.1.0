const API_BASE_URL = 'http://localhost:5000/api/v1'

export const solicitudService = {
  // Obtener KPIs
  getKpis: async (empresaId = null, periodo = null) => {
    try {
      let url = `${API_BASE_URL}/solicitudes/kpis`
      const params = new URLSearchParams()
      
      if (empresaId) params.append('empresa_id', empresaId)
      if (periodo) params.append('periodo', periodo)
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)
      
      if (!response.ok) {
        // Usar datos mock si el endpoint no existe
        if (response.status === 404) {
          return {
            total_solicitudes: 1250,
            por_estado: {
              "Pendiente": 450,
              "Ingreso": 300,
              "Ejecución": 200,
              "Terminada": 300
            },
            por_empresa: {
              "Empresa A": 500,
              "Empresa B": 400,
              "Empresa C": 350
            },
            por_tipo: {
              "Nueva Conexión": 600,
              "Ampliación": 300,
              "Cambio": 200,
              "Otro": 150
            },
            en_plazo: {
              "SI": 900,
              "NO": 350
            },
            promedio_dias: 12.5,
            tasa_cumplimiento: 72
          }
        }
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al obtener KPIs:', error)
      throw error
    }
  },

  // Obtener listado de solicitudes
  getListado: async (empresaId = null, periodo = null) => {
    try {
      let url = `${API_BASE_URL}/solicitudes`
      const params = new URLSearchParams()
      
      if (empresaId) params.append('empresa_id', empresaId)
      if (periodo) params.append('periodo', periodo)
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al obtener listado:', error)
      throw error
    }
  },

  // Cargar archivo CSV
  uploadCSV: async (file, empresaId, periodo) => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      if (empresaId) formData.append('empresa_id', empresaId)
      if (periodo) formData.append('periodo', periodo)

      const response = await fetch(`${API_BASE_URL}/solicitudes/upload`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al cargar archivo:', error)
      throw error
    }
  },

  // Eliminar todas las solicitudes
  deleteAll: async (empresaId = null, periodo = null) => {
    try {
      let url = `${API_BASE_URL}/solicitudes`
      const params = new URLSearchParams()
      
      if (empresaId) params.append('empresa_id', empresaId)
      if (periodo) params.append('periodo', periodo)
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al eliminar solicitudes:', error)
      throw error
    }
  },

  // Obtener reportes
  getReportes: async (filters = {}) => {
    try {
      let url = `${API_BASE_URL}/solicitudes/reportes`
      const params = new URLSearchParams()
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key])
      })
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al obtener reportes:', error)
      throw error
    }
  },

  // Exportar a Excel
  exportExcel: async (filters = {}) => {
    try {
      let url = `${API_BASE_URL}/export/excel`
      const params = new URLSearchParams()
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key])
      })
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      return await response.blob()
    } catch (error) {
      console.error('Error al exportar Excel:', error)
      throw error
    }
  }
}
