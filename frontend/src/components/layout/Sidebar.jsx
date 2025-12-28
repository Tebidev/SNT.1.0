import React, { useState, useEffect, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import '../../styles/layout/sidebar.css'

function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [expandedGroups, setExpandedGroups] = useState({})

  // Memoize menuGroups to prevent recreation on every render
  const menuGroups = useMemo(() => [
    {
      label: 'INICIO',
      items: [
        { label: 'INICIO', path: '/', id: 'inicio' },
        { label: 'EMPRESAS', path: '/empresas', id: 'empresas' },
        { label: 'INFO. EMPRESA', path: '/info-empresa', id: 'info-empresa' },
      ]
    },
    {
      label: 'Artículo 5-9',
      items: [
        { label: 'CONEXIONES', path: '/conexiones', id: 'conexiones' },
      ]
    },
    {
      label: 'Artículo 5-17',
      items: [
        { label: 'INTERRUPCIONES', path: '/interrupciones', id: 'interrupciones' },
        { label: 'REPOSICIONES', path: '/reposiciones', id: 'reposiciones' },
      ]
    },
    {
      label: 'Artículo 5-21',
      items: [
        { label: 'CONSULTAS', path: '/consultas', id: 'consultas' },
        { label: 'SOLICITUDES', path: '/solicitudes', id: 'solicitudes' },
        { label: 'RECLAMOS', path: '/reclamos', id: 'reclamos' },
        { label: 'FACTURACIÓN', path: '/facturacion', id: 'facturacion' },
        { label: 'PAGOS', path: '/pagos', id: 'pagos' },
      ]
    },
    {
      label: 'Artículo 5-25',
      items: [
        { label: 'LLAMADOS', path: '/llamados', id: 'llamados' },
      ]
    },
    {
      label: 'OTROS',
      items: [
        { label: 'PERÍODOS', path: '/periodos', id: 'periodos' },
        { label: 'CONFIGURACIONES', path: '/configuraciones', id: 'configuraciones' },
      ]
    }
  ], [])

  useEffect(() => {
    // Encontrar el grupo que corresponde a la ruta actual
    let expandedGroupIndex = null
    
    menuGroups.forEach((group, groupIndex) => {
      const hasActiveRoute = group.items.some(item => {
        if (item.path === '/') {
          return location.pathname === '/'
        }
        return location.pathname.startsWith(item.path)
      })
      
      if (hasActiveRoute) {
        expandedGroupIndex = groupIndex
      }
    })

    // Expandir solo el grupo correspondiente
    if (expandedGroupIndex !== null) {
      setExpandedGroups({ [expandedGroupIndex]: true })
    } else {
      setExpandedGroups({})
    }
  }, [location.pathname, menuGroups])

  const toggleGroup = (groupIndex) => {
    setExpandedGroups(prev => {
      const newState = {}
      const isExpanding = !prev[groupIndex]
      newState[groupIndex] = isExpanding
      
      // Si se está expandiendo, navegar a la primera opción del grupo
      if (isExpanding) {
        navigate(menuGroups[groupIndex].items[0].path)
      }
      
      return newState
    })
  }

  const isActive = (path) => {
    // Para la página de inicio, requerir coincidencia exacta
    if (path === '/') {
      return location.pathname === '/'
    }
    // Para otras páginas, verificar si la ruta actual comienza con el path
    return location.pathname.startsWith(path)
  }

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {menuGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="sidebar-group" aria-expanded={expandedGroups[groupIndex] === true}>
            <button 
              className="sidebar-group-title"
              onClick={() => toggleGroup(groupIndex)}
              aria-expanded={expandedGroups[groupIndex] === true}
            >
              {group.label}
            </button>
            {expandedGroups[groupIndex] && (
              <div className="group-items">
                {group.items.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  >
                    <span className="nav-label">{item.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
