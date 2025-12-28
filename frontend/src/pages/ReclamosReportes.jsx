import React, { useState } from 'react'
import '../styles/pages/reclamos-reportes.css'

function ReclamosReportes() {
  const [filters, setFilters] = useState({
    estado: '',
    tipo: '',
    fechaInicio: '',
    fechaFin: ''
  })
  const [results, setResults] = useState([])

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleFilter = () => {
    // Implementar filtrado
    console.log('Filtros aplicados:', filters)
  }

  const handleExport = (format) => {
    console.log('Exportar a:', format)
  }

  return (
    <div className="reclamos-reportes">
      <h1>Reportes de Reclamos</h1>

      <div className="filter-section">
        <h2>Filtros</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Estado</label>
            <select name="estado" value={filters.estado} onChange={handleFilterChange}>
              <option value="">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En Proceso</option>
              <option value="resuelto">Resuelto</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Tipo Reclamo</label>
            <select name="tipo" value={filters.tipo} onChange={handleFilterChange}>
              <option value="">Todos</option>
              <option value="calidad">Calidad</option>
              <option value="servicio">Servicio</option>
              <option value="facturacion">Facturación</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Fecha Inicio</label>
            <input
              type="date"
              name="fechaInicio"
              value={filters.fechaInicio}
              onChange={handleFilterChange}
            />
          </div>
          <div className="filter-group">
            <label>Fecha Fin</label>
            <input
              type="date"
              name="fechaFin"
              value={filters.fechaFin}
              onChange={handleFilterChange}
            />
          </div>
        </div>
        <div className="filter-actions">
          <button className="btn-filter" onClick={handleFilter}>Aplicar Filtros</button>
          <button className="btn-export" onClick={() => handleExport('csv')}>Exportar CSV</button>
          <button className="btn-export" onClick={() => handleExport('excel')}>Exportar Excel</button>
        </div>
      </div>

      <div className="results-section">
        <h2>Resultados</h2>
        {results.length === 0 ? (
          <div className="empty-message">
            Aplicar filtros para ver resultados
          </div>
        ) : (
          <div className="results-table">
            <table>
              <thead>
                <tr>
                  <th>ID Reclamo</th>
                  <th>Empresa</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th>Fecha Ingreso</th>
                  <th>Fecha Resolución</th>
                </tr>
              </thead>
              <tbody>
                {/* Datos aquí */}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ReclamosReportes
