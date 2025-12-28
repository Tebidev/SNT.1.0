import React, { useState } from 'react'
import '../styles/pages/reclamos-listado.css'

function ReclamosListado() {
  const [reclamos, setReclamos] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 100

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target.result
      // Procesar CSV/TXT
      const lines = content.split('\n').filter(line => line.trim())
      console.log('Archivo cargado:', lines.length, 'registros')
    }
    reader.readAsText(file)
  }

  const handleDeleteAll = () => {
    if (window.confirm('¿Está seguro de que desea eliminar todos los reclamos?')) {
      setReclamos([])
    }
  }

  const totalPages = Math.ceil(reclamos.length / itemsPerPage)

  return (
    <div className="reclamos-listado">
      <h1>Carga de Reclamos</h1>

      <div className="upload-section">
        <h2>Cargar Archivo</h2>
        <div className="upload-area">
          <input
            type="file"
            id="file-input"
            onChange={handleFileUpload}
            accept=".csv,.txt"
            style={{ display: 'none' }}
          />
          <label htmlFor="file-input" className="upload-label">
            <span>📁 Seleccionar archivo CSV o TXT</span>
          </label>
        </div>
      </div>

      <div className="table-section">
        <div className="table-header">
          <h2>Reclamos Registrados</h2>
          {reclamos.length > 0 && (
            <button className="btn-delete-all" onClick={handleDeleteAll}>
              Eliminar Todo
            </button>
          )}
        </div>

        {reclamos.length === 0 ? (
          <div className="empty-message">
            No hay reclamos cargados. Cargue un archivo para comenzar.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="reclamos-table">
              <thead>
                <tr>
                  <th>ID Reclamo</th>
                  <th>Empresa</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {/* Datos aquí */}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="pagination">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Anterior</button>
                <span>{currentPage} de {totalPages}</span>
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Siguiente</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ReclamosListado
