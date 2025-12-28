import React, { useState, useEffect } from 'react'
import axiosInstance from '../api/axios'
import '../styles/pages/reportes.css'

function Reportes() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [periodo, setPeriodo] = useState(null)

  useEffect(() => {
    // Obtener el periodo actual del localStorage
    const periodoCurrent = localStorage.getItem('periodoActual')
    setPeriodo(periodoCurrent)
  }, [])

  const handleDownloadExcel = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = periodo ? { periodo } : {}

      const response = await axiosInstance.get('/export/excel', {
        params,
        responseType: 'blob',
      })

      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reporte_conexiones_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Error descargando el archivo')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="reportes-container">
      <h2>Reportes</h2>

      <div className="reportes-section">
        <h3>Descargar Datos</h3>
        <p>Exportar todos los datos a un archivo Excel con tres hojas:</p>
        <ul>
          <li><strong>conexiones:</strong> Todas las conexiones {periodo && `del periodo ${periodo}`} + conexiones pendientes apiladas</li>
          <li><strong>solicitudes:</strong> Todas las solicitudes {periodo && `con ingreso en ${periodo}`}</li>
          <li><strong>intentos:</strong> Todos los intentos de conexión (sin límite de período)</li>
        </ul>

        <button
          className="btn-export"
          onClick={handleDownloadExcel}
          disabled={loading}
        >
          {loading ? 'Descargando...' : '📥 Descargar Excel'}
        </button>

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  )
}

export default Reportes
