import React, { useState } from 'react'
import '../styles/pages/facturacion-reportes.css'

function FacturacionReportes() {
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
    console.log('Filtros aplicados:', filters)
  }

  const handleExport = (format) => {
    console.log('Exportar a:', format)
  }

  return (
    <div className="facturacion-reportes">
      <h1>Reportes de Facturación</h1>

      <div className="filter-section">
        <h2>Filtros</h2>
        <div className="filters-grid">
          <div className="filter-group">
            <label>Estado</label>
            <select name="estado" value={filters.estado} onChange={handleFilterChange}>
              <option value="">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="pagada">Pagada</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Tipo Documento</label>
            <select name="tipo" value={filters.tipo} onChange={handleFilterChange}>
              <option value="">Todos</option>
              <option value="factura">Factura</option>
              <option value="nota_credito">Nota de Crédito</option>
              <option value="nota_debito">Nota de Débito</option>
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
                  <th>Factura</th>
                  <th>Empresa</th>
                  <th>Monto</th>
                  <th>Estado</th>
                  <th>Fecha Emisión</th>
                  <th>Fecha Vencimiento</th>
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

export default FacturacionReportes
