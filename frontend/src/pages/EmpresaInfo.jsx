import React, { useState, useEffect } from 'react'
import '../styles/pages/empresainfo.css'

function EmpresaInfo() {
  const [empresa, setEmpresa] = useState(null)

  // Escuchar cambios en localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const empresaJson = localStorage.getItem('empresaActual')
      if (empresaJson) {
        setEmpresa(JSON.parse(empresaJson))
      }
    }

    // Cargar empresa inicial
    handleStorageChange()

    // Escuchar cambios en localStorage (otras pestañas)
    window.addEventListener('storage', handleStorageChange)
    
    // Escuchar evento personalizado (misma pestaña)
    window.addEventListener('empresaChanged', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('empresaChanged', handleStorageChange)
    }
  }, [])

  // Mapeo de colores por empresa
  const empresaColores = {
    '99': { bg: '#1C2430', text: '#FFFFFF' },  // Chilquinta
    '1': { bg: '#5C3F0D', text: '#FFFFFF' },   // Litoral - más oscuro
    '2': { bg: '#001F40', text: '#FFFFFF' },   // Edecsa - más oscuro
    '4': { bg: '#1A2A16', text: '#FFFFFF' },   // Luzlinares - más oscuro
    '3': { bg: '#4A0000', text: '#FFFFFF' }    // Luzparral - más oscuro
  }

  const colorActual = empresa && empresaColores[empresa.cd_empresa] 
    ? empresaColores[empresa.cd_empresa]
    : { bg: '#2A3442', text: '#FFFFFF' }

  if (!empresa) {
    return (
      <div className="empresainfo-empty">
        <div className="empresainfo-empty-content">
          <p>
            No hay empresa seleccionada
          </p>
          <a href="/empresas" className="empresainfo-empty-link">
            Selecciona una empresa en el navbar
          </a>
        </div>
      </div>
    )
  }

  const logoUrl = empresa.logo_corporativo 
    ? empresa.logo_corporativo.replace(/\\/g, '/').replace(/^public\//, '/')
    : empresa.logo
    ? empresa.logo.replace(/\\/g, '/').replace(/^public\//, '/')
    : null

  const campos = [
    { label: 'ID', valor: empresa.empresa_id, key: 'empresa_id' },
    { label: 'Código', valor: empresa.cd_empresa, key: 'cd_empresa' },
    { label: 'Empresa', valor: empresa.empresa, key: 'empresa' },
    { label: 'Dirección', valor: empresa.direccion, key: 'direccion' },
    { label: 'Comuna', valor: empresa.comuna, key: 'comuna' },
    { label: 'Distribuidora', valor: empresa.distribuidora, key: 'distribuidora' },
    { label: 'RUT', valor: `${empresa.rut}-${empresa.dv_rut}`, key: 'rut' }
  ]

  return (
    <div 
      className="empresainfo-wrapper"
      style={{
        backgroundColor: colorActual.bg,
        color: colorActual.text,
        borderLeft: `4px solid ${colorActual.text}`
      }}
    >
      {/* Listado de campos - IZQUIERDA */}
      <div className="empresainfo-campos">
          {campos.map((campo) => (
            <div
              key={campo.key}
              className="empresainfo-campo"
              style={{ borderLeft: `4px solid ${colorActual.text}` }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div 
                  className="empresainfo-campo-label"
                  style={{ color: colorActual.text }}
                >
                  {campo.label}
                </div>
                <div 
                  className="empresainfo-campo-valor"
                  style={{ color: colorActual.text }}
                >
                  {campo.valor || '-'}
                </div>
              </div>
            </div>
          ))}
        </div>

      {/* Logo - DERECHA */}
      {logoUrl && (
        <div className="empresainfo-logo-container">
          <img
            src={logoUrl}
            alt={`Logo ${empresa.empresa}`}
            className="empresainfo-logo"
          />
        </div>
      )}
    </div>
  )
}

export default EmpresaInfo
