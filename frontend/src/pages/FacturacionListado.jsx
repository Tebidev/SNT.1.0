import React, { useState } from 'react'
import '../styles/pages/facturacion-listado.css'

function FacturacionListado() {
  const [facturas, setFacturas] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 100

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target.result
      const lines = content.split('\n').filter(line => line.trim())
      console.log('Archivo cargado:', lines.length, 'registros')
    }
    reader.readAsText(file)
  }

  const handleDeleteAll = () => {
    if (window.confirm('¿Está seguro de que desea eliminar todas las facturas?')) {
      setFacturas([])
    }
  }

  const totalPages = Math.ceil(facturas.length / itemsPerPage)

  return (
    <div className="facturacion-listado">
      <h1>Carga de Facturas</h1>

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
          <h2>Facturas Registradas</h2>
          {facturas.length > 0 && (
            <button className="btn-delete-all" onClick={handleDeleteAll}>
              Eliminar Todo
            </button>
          )}
        </div>

        {facturas.length === 0 ? (
          <div className="empty-message">
            No hay facturas cargadas. Cargue un archivo para comenzar.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="facturas-table">
              <thead>
                <tr>
                  <th>Factura</th>
                  <th>Empresa</th>
                  <th>Monto</th>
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

export default FacturacionListado
