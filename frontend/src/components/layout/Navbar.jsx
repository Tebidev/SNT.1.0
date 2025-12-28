import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getAllEmpresas } from '../../services/empresaService'
import { getAllPeriodos } from '../../services/periodoService'
import '../../styles/layout/navbar.css'

function Navbar() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [usuario, setUsuario] = useState('')
  const [empresas, setEmpresas] = useState([])
  const [empresa, setEmpresa] = useState('')
  const [periodos, setPeriodos] = useState([])
  const [periodoSeleccionado, setPeriodoSeleccionado] = useState(() => {
    // Cargar período del localStorage si existe, sino vacío
    return localStorage.getItem('periodoSeleccionado') || ''
  })
  const [loadingEmpresas, setLoadingEmpresas] = useState(true)
  const [loadingPeriodos, setLoadingPeriodos] = useState(true)

  useEffect(() => {
    fetchEmpresas()
    fetchPeriodos()
    // Obtener usuario del localStorage
    const usuarioGuardado = localStorage.getItem('usuario')
    if (usuarioGuardado) {
      setUsuario(usuarioGuardado)
    }
  }, [])

  // Escuchar cambios de período desde otras fuentes (ej: click en card de Periodos)
  useEffect(() => {
    const handlePeriodoChanged = () => {
      const periodoGuardado = localStorage.getItem('periodoSeleccionado')
      if (periodoGuardado && periodoGuardado !== periodoSeleccionado) {
        setPeriodoSeleccionado(periodoGuardado)
      }
    }
    
    window.addEventListener('periodoChanged', handlePeriodoChanged)
    return () => window.removeEventListener('periodoChanged', handlePeriodoChanged)
  }, [periodoSeleccionado])

  // Guardar empresa seleccionada en localStorage
  useEffect(() => {
    if (empresa && empresas.length > 0) {
      const empresaSeleccionada = empresas.find(emp => emp.cd_empresa === empresa)
      if (empresaSeleccionada) {
        localStorage.setItem('empresaActual', JSON.stringify(empresaSeleccionada))
        // Disparar evento personalizado para notificar cambios
        window.dispatchEvent(new Event('empresaChanged'))
      }
    }
  }, [empresa, empresas])

  // Guardar período seleccionado en localStorage
  useEffect(() => {
    if (periodoSeleccionado) {
      localStorage.setItem('periodoSeleccionado', periodoSeleccionado)
      // Disparar evento personalizado para notificar cambios de período
      window.dispatchEvent(new Event('periodoChanged'))
    }
  }, [periodoSeleccionado])

  const fetchEmpresas = async () => {
    try {
      setLoadingEmpresas(true)
      const data = await getAllEmpresas()
      setEmpresas(data)
      
      // Recuperar empresa del localStorage si existe
      const empresaGuardada = localStorage.getItem('empresaActual')
      if (empresaGuardada) {
        const empresaData = JSON.parse(empresaGuardada)
        setEmpresa(empresaData.cd_empresa)
      } else if (data.length > 0) {
        // Buscar empresa con id 6, si no existe usar la primera
        const empresaId6 = data.find(emp => emp.empresa_id === 6)
        setEmpresa(empresaId6 ? empresaId6.cd_empresa : data[0].cd_empresa)
      }
    } catch (error) {
      console.error('Error al cargar empresas:', error)
    } finally {
      setLoadingEmpresas(false)
    }
  }

  const fetchPeriodos = async () => {
    try {
      setLoadingPeriodos(true)
      const data = await getAllPeriodos()
      setPeriodos(data)
      
      // Establecer el período más reciente como seleccionado (formato YYYY-MM)
      if (data.length > 0) {
        // Verificar si hay un período guardado en localStorage
        const periodoGuardado = localStorage.getItem('periodoSeleccionado')
        if (periodoGuardado && data.some(p => `${p.ano}-${String(p.mes).padStart(2, '0')}` === periodoGuardado)) {
          // Usar el período guardado si existe en los datos
          setPeriodoSeleccionado(periodoGuardado)
        } else {
          // Si no, usar el más reciente
          const periodoMasReciente = data[0]
          const fechaFormato = `${periodoMasReciente.ano}-${String(periodoMasReciente.mes).padStart(2, '0')}`
          setPeriodoSeleccionado(fechaFormato)
        }
      }
    } catch (error) {
      console.error('Error al cargar períodos:', error)
    } finally {
      setLoadingPeriodos(false)
    }
  }

  // Validar que el período seleccionado exista en los disponibles
  const esPeriodoValido = (valor) => {
    if (!valor) return false
    const [ano, mes] = valor.split('-')
    return periodos.some(p => p.ano === parseInt(ano) && p.mes === parseInt(mes))
  }

  // Obtener los períodos válidos para limitaciones del input
  const getPeriodoMinMax = () => {
    if (periodos.length === 0) return {}
    
    const ordenado = [...periodos].sort((a, b) => {
      const dateA = new Date(a.ano, a.mes - 1)
      const dateB = new Date(b.ano, b.mes - 1)
      return dateB - dateA
    })
    
    const maxPeriodo = ordenado[0] // Más reciente
    const minPeriodo = ordenado[ordenado.length - 1] // Más antiguo
    
    return {
      max: `${maxPeriodo.ano}-${String(maxPeriodo.mes).padStart(2, '0')}`,
      min: `${minPeriodo.ano}-${String(minPeriodo.mes).padStart(2, '0')}`
    }
  }

  const limites = getPeriodoMinMax()

  const logoUrl = (() => {
    const emp = empresas.find(emp => emp.cd_empresa === empresa)
    if (!emp || !emp.logo) return null
    
    // Limpiar la ruta: cambiar \ por / y remover "public"
    let cleanPath = emp.logo.replace(/\\/g, '/')
    // Remover "public/" del inicio si existe
    cleanPath = cleanPath.replace(/^public\//, '/')
    return cleanPath
  })()

  // Mapeo de colores por empresa (fondo y texto)
  const empresaColores = {
    '99': { bg: '#AAB4C2', text: '#1C2430' },  // Chilquinta - texto oscuro
    '1': { bg: '#D99C2B', text: '#FFFFFF' },   // Litoral - texto blanco
    '2': { bg: '#035AA6', text: '#FFFFFF' },   // Casablanca/Edecsa - texto blanco
    '4': { bg: '#588C3F', text: '#FFFFFF' },   // Luzlinares - texto blanco
    '3': { bg: '#BF2626', text: '#FFFFFF' }    // Luzparral - texto blanco
  }

  const colorActual = empresaColores[empresa] || { bg: 'var(--color-dark)', text: 'var(--text-primary)' }
  const handleGoToProfile = () => {
    navigate('/perfil')
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <header 
      className="navbar"
      style={{ backgroundColor: colorActual.bg }}
    >
      <div className="navbar-container">
        {/* Left Section - Logo and Filters */}
        <div className="navbar-left">
          <div className="navbar-logo">
            <div className="logo-box">
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt="Logo empresa" 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    padding: '4px',
                    borderRadius: '10px'
                  }}
                />
              ) : (
                <span className="logo-text">🏠</span>
              )}
            </div>
          </div>

          <div className="navbar-filters">
            <div className="filter-group">
              <label style={{ color: colorActual.text }}>Empresa:</label>
              <select 
                value={empresa} 
                onChange={(e) => setEmpresa(e.target.value)}
                disabled={loadingEmpresas}
              >
                {loadingEmpresas ? (
                  <option>Cargando...</option>
                ) : (
                  empresas.map((emp) => (
                    <option key={emp.empresa_id} value={emp.cd_empresa}>
                      {emp.empresa}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="filter-group">
              <label style={{ color: colorActual.text }}>Período:</label>
              <input 
                type="month" 
                value={periodoSeleccionado}
                onChange={(e) => {
                  // Solo permitir cambio si el período es válido
                  if (esPeriodoValido(e.target.value)) {
                    // Limpiar datos específicos del período anterior
                    localStorage.removeItem('filtrosColumna')
                    localStorage.removeItem('paginaActual')
                    localStorage.removeItem('selectedSolicitud')
                    localStorage.removeItem('formDataSolicitud')
                    
                    setPeriodoSeleccionado(e.target.value)
                  }
                }}
                disabled={loadingPeriodos || periodos.length === 0}
                min={limites.min}
                max={limites.max}
                className="periodo-month-input"
              />
            </div>
          </div>
        </div>

        {/* Right Section - User Profile */}
        <div className="navbar-right">
          <div className="navbar-user">
            <div className="user-menu-trigger" onClick={handleGoToProfile}>
              <div className="user-avatar" style={{ backgroundColor: colorActual.bg === '#AAB4C2' ? '#1C2430' : '#FFFFFF', color: colorActual.bg === '#AAB4C2' ? '#FFFFFF' : '#1C2430' }}>
                {getInitials(usuario)}
              </div>
              <div className="user-info">
                <p className="user-name" style={{ color: colorActual.text }}>{usuario}</p>
                <span className="user-role" style={{ color: colorActual.text }}>Administrador</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
