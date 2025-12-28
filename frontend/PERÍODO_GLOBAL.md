# 🌍 Sistema Global de Período - Sincronización

## Descripción
El sistema de período está completamente sincronizado globalmente. Cuando se selecciona un período en cualquier componente, se actualiza automáticamente en:
- ✅ localStorage
- ✅ Toda la aplicación (todos los componentes)
- ✅ Base de datos (solicitudes con el período actual)

## 🔄 Flujo de Sincronización

```
Usuario hace click en card de período (Periodos.jsx)
        ↓
handleSelectPeriodo(periodo)
        ↓
localStorage.setItem('periodoSeleccionado', 'YYYY-MM')
        ↓
window.dispatchEvent(new Event('periodoChanged'))
        ↓
Todos los componentes escuchan 'periodoChanged':
  ├─ Solicitudes.jsx → Recarga datos de solicitudes
  ├─ Intentos.jsx → Recarga datos de intentos
  ├─ ConexionesSeccion.jsx → Recarga datos de conexiones
  ├─ DashboardConexiones.jsx → Actualiza visualización
  └─ Navbar.jsx → Muestra período seleccionado
```

## 📁 Componentes Sincronizados

### 1. **Periodos.jsx**
- **Responsabilidad**: Permite seleccionar período haciendo click en cards
- **Acción**: Guarda en localStorage y dispara evento
- **Evento disparado**: `periodoChanged`

### 2. **Solicitudes.jsx**
- **Escucha**: Evento `periodoChanged`
- **Acción**: Actualiza `periodoActual` y recarga datos de la BD
- **Parámetro BD**: `?periodo=YYYY-MM`

### 3. **Intentos.jsx**
- **Escucha**: Evento `periodoChanged`
- **Acción**: Actualiza `periodoActual` y recarga datos de la BD
- **Parámetro BD**: `?periodo=YYYY-MM`
- **✅ FIJO**: Ahora incluye `periodoActual` en dependencias de `cargarTodosDatos`

### 4. **ConexionesSeccion.jsx**
- **Escucha**: Evento `periodoChanged`
- **Acción**: Actualiza `periodoActual` y recarga datos
- **Servicio**: `conexionService.listarConexiones(empresa_id, periodo)`

### 5. **Navbar.jsx**
- **Responsabilidad**: Selector de período dropdown
- **Acción**: Guarda en localStorage y dispara evento
- **Sincronización**: Bidirecional con Periodos.jsx

### 6. **DashboardConexiones.jsx**
- **Escucha**: Evento `periodoChanged`
- **Acción**: Actualiza visualización del dashboard

## 💾 Almacenamiento

**localStorage Key**: `periodoSeleccionado`
**Formato**: `YYYY-MM` (ej: `2024-12`)

## 🔌 Hooks Disponibles

```javascript
// Hook para acceder al período actual
import { usePeriodoActual } from '../hooks/usePeriodo'

const periodo = usePeriodoActual() // Retorna: "YYYY-MM" o ""
```

## 🛠️ Servicio de Período

```javascript
// Servicio para operaciones globales de período
import periodoActualService from '../services/periodoActualService'

// Obtener período actual
const periodo = periodoActualService.getPeriodoActual()

// Establecer período (con event dispatch)
periodoActualService.setPeriodoActual('2024-12')

// Limpiar período
periodoActualService.clearPeriodoActual()
```

## ✅ Checklist de Sincronización

- [x] Período se guarda en localStorage
- [x] Evento `periodoChanged` se dispara
- [x] Solicitudes recarga datos con nuevo período
- [x] Intentos recarga datos con nuevo período
- [x] Conexiones recarga datos con nuevo período
- [x] Dashboard se actualiza
- [x] Navbar muestra período actual
- [x] Interacción con BD (include período en queries)

## 🎯 Cómo Agregar Sincronización a Nuevo Componente

1. Importar el estado en useState:
```javascript
const [periodoActual, setPeriodoActual] = useState(() => {
  return localStorage.getItem('periodoSeleccionado') || ''
})
```

2. Escuchar cambios:
```javascript
useEffect(() => {
  const handlePeriodoChanged = () => {
    const nuevoPeriodo = localStorage.getItem('periodoSeleccionado')
    setPeriodoActual(nuevoPeriodo || '')
    // Recargar datos si es necesario
  }
  
  window.addEventListener('periodoChanged', handlePeriodoChanged)
  return () => window.removeEventListener('periodoChanged', handlePeriodoChanged)
}, [])
```

3. Incluir `periodoActual` en dependencias de funciones que cargan datos:
```javascript
const cargarDatos = useCallback(async () => {
  const response = await fetch(`/api/datos?periodo=${periodoActual}`)
  // ...
}, [periodoActual]) // ← IMPORTANTE
```

---

**Última actualización**: Diciembre 2024
**Estado**: ✅ COMPLETAMENTE SINCRONIZADO
