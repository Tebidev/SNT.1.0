import React, { useState, useEffect } from 'react'
import { getAllEmpresas } from '../services/empresaService'
import '../styles/pages/empresas.css'

function Empresas() {
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchEmpresas()
  }, [])

  const fetchEmpresas = async () => {
    try {
      setLoading(true)
      const data = await getAllEmpresas()
      setEmpresas(data)
      setError(null)
    } catch (err) {
      setError('Error al cargar las empresas')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="empresas-loading">
        <div className="empresas-loading-box">
          <p className="empresas-loading-text">
            ⏳ Cargando empresas...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="empresas-error">
        <div className="empresas-error-box">
          ❌ {error}
        </div>
      </div>
    )
  }

  return (
    <div className="empresas-wrapper">
      <h1 className="empresas-title">
        Listado de Empresas
      </h1>
      <p className="empresas-subtitle">
        {empresas.length} empresas registradas en el sistema
      </p>
      
      <div className="empresas-table-container">
        {empresas.length === 0 ? (
          <p className="empresas-empty-message">
            No hay empresas disponibles
          </p>
        ) : (
          <table className="empresas-table">
            <thead className="empresas-table-header">
              <tr>
                <th className="empresas-table-th">ID</th>
                <th className="empresas-table-th">Código</th>
                <th className="empresas-table-th">Empresa</th>
                <th className="empresas-table-th">Dirección</th>
                <th className="empresas-table-th">Comuna</th>
                <th className="empresas-table-th">RUT</th>
              </tr>
            </thead>
            <tbody>
              {empresas.map((empresa, idx) => (
                <tr 
                  key={empresa.empresa_id}
                  className={`empresas-table-row ${idx % 2 === 0 ? 'empresas-table-row-even' : 'empresas-table-row-odd'}`}
                >
                  <td className="empresas-table-td">{empresa.empresa_id}</td>
                  <td className="empresas-table-td empresas-table-td-code">{empresa.cd_empresa}</td>
                  <td className="empresas-table-td empresas-table-td-empresa">{empresa.empresa}</td>
                  <td className="empresas-table-td empresas-table-td-direccion">{empresa.direccion}</td>
                  <td className="empresas-table-td">{empresa.comuna}</td>
                  <td className="empresas-table-td empresas-table-td-rut">
                    {empresa.rut}-{empresa.dv_rut}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Empresas
