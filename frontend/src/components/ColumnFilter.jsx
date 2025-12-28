import React, { useState, useEffect, useRef, useMemo } from 'react'
import '../styles/components/column-filter.css'

function ColumnFilter({ columna, valor, onChange, filtrosAplicados = {}, solicitudesCompletas = [] }) {
  const [opciones, setOpciones] = useState([])
  const [mostrarDropdown, setMostrarDropdown] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [textoFiltro, setTextoFiltro] = useState('')
  const dropdownRef = useRef(null)

  // Convertir valor a array si es string
  const valoresSeleccionados = Array.isArray(valor) ? valor : (valor ? [valor] : [])

  // Crear dependencias memoizadas para evitar loops infinitos
  const memoizedSolicitudes = useMemo(() => solicitudesCompletas, [solicitudesCompletas.length])
  const memoizedFiltros = useMemo(() => filtrosAplicados, [JSON.stringify(filtrosAplicados)])

  // Calcular opciones localmente desde los datos en memoria
  useEffect(() => {
    const calcularOpciones = () => {
      try {
        setCargando(true)
        
        // Filtrar datos localmente
        let datosFiltrados = memoizedSolicitudes

        // Nota: empresa y período ya están filtrados en el backend,
        // así que no necesitamos filtrar nuevamente aquí

        // Aplicar otros filtros dinámicos (excepto el de esta columna)
        Object.entries(memoizedFiltros).forEach(([col, valores]) => {
          if (col !== columna && valores && (Array.isArray(valores) ? valores.length > 0 : valores.trim())) {
            const valoresFiltro = Array.isArray(valores) ? valores : [valores]
            datosFiltrados = datosFiltrados.filter(sol => {
              const valorCelda = String(sol[col] || '')
              return valoresFiltro.some(v => valorCelda === v)
            })
          }
        })

        // Obtener valores únicos de la columna
        const valoresUnicos = new Set()
        datosFiltrados.forEach(sol => {
          const valor = sol[columna]
          if (valor !== null && valor !== undefined && valor !== '') {
            valoresUnicos.add(String(valor))
          }
        })

        // Convertir a array y ordenar
        const valoresConvertidos = Array.from(valoresUnicos).sort()
        setOpciones(valoresConvertidos)
      } catch (err) {
        console.error(`Error al calcular opciones para ${columna}:`, err)
        setOpciones([])
      } finally {
        setCargando(false)
      }
    }

    calcularOpciones()
  }, [columna, memoizedFiltros, memoizedSolicitudes])


  // Cerrar dropdown cuando hace click afuera
  useEffect(() => {
    const handleClickAfuera = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMostrarDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickAfuera)
    return () => document.removeEventListener('mousedown', handleClickAfuera)
  }, [])

  const handleToggleOpcion = (opcion) => {
    const nuevosValores = valoresSeleccionados.includes(opcion)
      ? valoresSeleccionados.filter(v => v !== opcion)
      : [...valoresSeleccionados, opcion]
    
    onChange(nuevosValores)
  }

  const handleLimpiarFiltro = () => {
    onChange([])
    setTextoFiltro('')
  }

  // Filtrar opciones según el texto de búsqueda
  const opcionesFiltradas = opciones.filter((opcion) => {
    const opcionStr = opcion ? String(opcion).toLowerCase() : ''
    return opcionStr.includes(textoFiltro.toLowerCase())
  })

  return (
    <div className="column-filter" ref={dropdownRef}>
      <div className="column-filter-input-group">
        <input
          type="text"
          placeholder="Buscar..."
          value={textoFiltro}
          onChange={(e) => setTextoFiltro(e.target.value)}
          className="column-filter-input"
          onClick={() => setMostrarDropdown(true)}
        />
        <button
          className={`column-filter-btn ${valoresSeleccionados.length > 0 ? 'active' : ''}`}
          onClick={() => setMostrarDropdown(!mostrarDropdown)}
          title={`${valoresSeleccionados.length} seleccionado(s)`}
        >
          {valoresSeleccionados.length > 0 ? valoresSeleccionados.length : '▼'}
        </button>
      </div>

      {mostrarDropdown && (
        <div className="column-filter-dropdown">
          <button className="column-filter-clear-btn" onClick={handleLimpiarFiltro}>
            Limpiar filtro
          </button>

          {cargando ? (
            <div className="column-filter-loading">Cargando...</div>
          ) : opcionesFiltradas.length === 0 ? (
            <div className="column-filter-empty">Sin opciones disponibles</div>
          ) : (
            <ul className="column-filter-list">
              {opcionesFiltradas.map((opcion, index) => (
                <li key={index} className="column-filter-item">
                  <label className="column-filter-checkbox-label">
                    <input
                      type="checkbox"
                      checked={valoresSeleccionados.includes(opcion)}
                      onChange={() => handleToggleOpcion(opcion)}
                      className="column-filter-checkbox"
                    />
                    <span className="column-filter-item-text">{opcion}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default ColumnFilter
