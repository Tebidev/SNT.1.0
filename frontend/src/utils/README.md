# Documentación de Utils

Este documento detalla las funciones de utilidad centralizadas en la aplicación frontend para reutilización consistente en componentes.

---

## 📋 Tabla de Contenidos

1. [dateUtils.js](#dateutilsjs)
2. [formUtils.js](#formutilsjs)
3. [filterUtils.js](#filterutilsjs)
4. [csvUtils.js](#csvutilsjs)
5. [validationUtils.js](#validationutilsjs)
6. [formatRut.js](#formatrutjs)

---

## dateUtils.js

Funciones para formateo, validación y manipulación de fechas.

### Funciones Principales

#### `formatearFecha(fecha, formato = 'DD-MM-YYYY')`
Formatea una fecha al formato especificado.

**Parámetros:**
- `fecha` (string|Date): Fecha a formatear
- `formato` (string): 'DD-MM-YYYY', 'YYYY-MM-DD', 'YYYY-MM'

**Retorna:** string - Fecha formateada o '-' si es inválida

**Ejemplo:**
```javascript
import { formatearFecha } from '../utils/dateUtils'

// En componente
const fechaFormateada = formatearFecha('2025-01-15', 'DD-MM-YYYY')
// Resultado: '15-01-2025'
```

#### `isValidDate(dateString)`
Valida si una fecha es válida en múltiples formatos.

**Soporta:** YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY

**Ejemplo:**
```javascript
isValidDate('2025-01-15') // true
isValidDate('15-01-2025') // true
isValidDate('15/01/2025') // true
isValidDate('invalid') // false
```

#### `parseDateComponents(dateString)`
Extrae año, mes y día de una fecha.

**Retorna:** { año, mes, dia } o null

```javascript
parseDateComponents('15-01-2025') // { año: 2025, mes: 1, dia: 15 }
```

#### `toISODateFormat(dateString)`
Convierte cualquier formato de fecha a ISO (YYYY-MM-DD).

```javascript
toISODateFormat('15/01/2025') // '2025-01-15'
```

#### `getPeriodFromDate(dateString)`
Obtiene el período (YYYY-MM) de una fecha.

```javascript
getPeriodFromDate('15-01-2025') // '2025-01'
```

#### `isLeapYear(año)`, `getDaysInMonth(mes, año)`, `addDays(fecha, days)`, `daysDifference(fecha1, fecha2)`
Otras funciones de fecha.

---

## formUtils.js

Funciones para manejo de formularios modales y datos.

### Funciones Principales

#### `handleInputChange(formData, key, value, setFormData)`
Actualiza un campo en el formulario.

**Ejemplo:**
```javascript
import { handleInputChange } from '../utils/formUtils'

const handleChange = (key, value) => {
  handleInputChange(formData, key, value, setFormData)
}

// En JSX
<input 
  onChange={(e) => handleChange('nombre', e.target.value)}
/>
```

#### `handleRowClick(item, setSelectedItem, setFormData)`
Abre el modal con los datos de la fila seleccionada.

**Ejemplo:**
```javascript
import { handleRowClick } from '../utils/formUtils'

const onClick = (solicitud) => {
  handleRowClick(solicitud, setSelectedSolicitud, setFormData)
}

return (
  <table>
    <tbody>
      {data.map(solicitud => (
        <tr key={solicitud.id} onClick={() => onClick(solicitud)}>
          ...
        </tr>
      ))}
    </tbody>
  </table>
)
```

#### `handleCloseModal(setSelectedItem, setFormData)`
Cierra el modal limpiando datos.

**Ejemplo:**
```javascript
const closeModal = () => {
  handleCloseModal(setSelectedSolicitud, setFormData)
}
```

#### `handleSave(handleCloseModalFn)`
Guarda y cierra el modal.

```javascript
const onSave = () => {
  handleSave(() => handleCloseModal(setSelectedSolicitud, setFormData))
}
```

#### `validateFormData(formData, requiredFields)`
Valida campos requeridos.

**Ejemplo:**
```javascript
const { isValid, errors } = validateFormData(
  formData, 
  ['nombre', 'email', 'periodo']
)

if (!isValid) {
  console.log('Campos faltantes:', errors)
}
```

#### `cleanFormData(formData)`, `mergeFormData(initial, changes)`, `hasFormDataChanged(initial, current)`, `getFormDataChanges(initial, current)`
Otras funciones de formulario.

---

## filterUtils.js

Funciones para filtrado, búsqueda y paginación de tablas.

### Funciones Principales

#### `handleLimpiarFiltros(setFiltrosColumna, setPaginaActual)`
Limpia todos los filtros y resetea a página 1.

**Ejemplo:**
```javascript
import { handleLimpiarFiltros } from '../utils/filterUtils'

const onLimpiar = () => {
  handleLimpiarFiltros(setFiltrosColumna, setPaginaActual)
}

return (
  <button onClick={onLimpiar}>Limpiar Filtros</button>
)
```

#### `handleAplicarFiltro(columnName, filterValue, filtrosColumna, setFiltrosColumna, setPaginaActual)`
Aplica un filtro a una columna específica.

**Ejemplo:**
```javascript
import { handleAplicarFiltro } from '../utils/filterUtils'

const onFiltroChange = (e) => {
  const { name, value } = e.target
  handleAplicarFiltro(name, value, filtrosColumna, setFiltrosColumna, setPaginaActual)
}
```

#### `aplicarFiltrosAData(data, filtrosColumna)`
Filtra un array según los filtros aplicados.

```javascript
const dataFiltrada = aplicarFiltrosAData(
  solicitudes, 
  { estado: 'ACTIVO', periodo: '2025-01' }
)
```

#### `getFilteredAndPaginatedData(data, filtrosColumna, paginaActual, registrosPorPagina)`
Retorna datos filtrados y paginados.

**Retorna:** { dataFiltrada, dataPaginada, totalPaginas, totalRegistros }

**Ejemplo:**
```javascript
const { dataPaginada, totalPaginas, totalRegistros } = getFilteredAndPaginatedData(
  solicitudes,
  filtrosColumna,
  paginaActual,
  10
)
```

#### `handleChangePage(nuevaPagina, totalPaginas, setPaginaActual)`, `getPaginationPages(paginaActual, totalPaginas)`, `handleSalirCSV(setRegistrosConErrores, csvUploadRef)`, `hasFiltrosActivos(filtrosColumna)`
Otras funciones de filtro y paginación.

---

## csvUtils.js

Funciones para procesamiento, validación y transformación de archivos CSV.

### Funciones Principales

#### `parseCSVFile(file)`
Lee un archivo CSV y convierte a array de objetos.

**Ejemplo:**
```javascript
import { parseCSVFile } from '../utils/csvUtils'

const handleFileChange = async (file) => {
  try {
    const records = await parseCSVFile(file)
    console.log('Registros:', records)
  } catch (error) {
    console.error('Error:', error)
  }
}
```

#### `parseCSV(csv, delimiter = ',')`
Parsea una cadena CSV a array de objetos.

```javascript
const csv = `nombre,email,estado\nJuan,juan@example.com,ACTIVO`
const records = parseCSV(csv)
// [{ nombre: 'Juan', email: 'juan@example.com', estado: 'ACTIVO' }]
```

#### `normalizeCSVHeaders(headers)`
Normaliza headers (uppercase, trimmed, espacios a _).

```javascript
normalizeCSVHeaders(['Nombre ', ' Email'])
// ['NOMBRE', 'EMAIL']
```

#### `getCSVValue(row, possibleKeys, defaultValue)`
Obtiene un valor probando múltiples claves posibles.

**Útil cuando CSV puede tener variaciones de nombres.**

**Ejemplo:**
```javascript
const value = getCSVValue(row, ['EMPRESA_ID', 'empresa_id', 'Empresa'], null)
```

#### `convertToCSV(data, columns)`, `downloadCSV(csv, filename)`, `validateCSVColumns(headers, requiredColumns)`, `getCSVStats(data)`, `chunkArray(array, chunkSize)`
Otras funciones de CSV.

---

## validationUtils.js

Funciones para validación específica del dominio (no validación de formulario general).

**Funciones existentes:**
- `validateIDNotNull(id)` - Valida que ID_EMP_SOL_PRO no sea vacío
- `validateCompanyMatch(registroEmpresa, empresaActual)` - Valida coincidencia de empresa
- `validateIngresoDate(fechaIngreso, periodoActual)` - Valida fecha de ingreso
- `validateIDFormat(id, solicitud, producto, nombreEmpresa)` - Valida formato de ID
- `validateRecord(registro, headers, empresaActual, periodoActual)` - Validación completa de registro

**Ejemplo:**
```javascript
import { validateIDFormat } from '../utils/validationUtils'

const resultado = validateIDFormat(
  'CHILQ1356639091128762',
  '135663909',
  '1128762',
  'CHILQUINTA'
)

if (!resultado.valido) {
  console.error(resultado.error)
}
```

---

## formatRut.js

Funciones para formateo de RUT chileno.

**Funciones:**
- `formatRut(rut, dv)` - Formatea RUT (ej: 12.345.678-9)
- `cleanRut(rut)` - Limpia formato de RUT

**Ejemplo:**
```javascript
import { formatRut, cleanRut } from '../utils/formatRut'

formatRut('12345678', '9') // '12.345.678-9'
cleanRut('12.345.678-9') // '123456789'
```

---

## 🔄 Refactoring Realizado

### Componentes Actualizados

Los siguientes componentes deben importar funciones de utils en lugar de definirlas localmente:

**Pendiente de refactoring:**
- [ ] Solicitudes.jsx - Usar dateUtils, formUtils, filterUtils
- [ ] SolicitudesCarga.jsx - Usar dateUtils, formUtils, filterUtils
- [ ] SolicitudesConexion.jsx - Usar dateUtils, formUtils, filterUtils
- [ ] SolicitudesListado.jsx - Usar dateUtils, formUtils, filterUtils
- [ ] Periodos.jsx - Usar dateUtils
- [ ] CSVUploadComponent.jsx - Usar csvUtils
- [ ] CSVUploadComponentSolicitudes.jsx - Usar csvUtils
- [ ] CSVUploadComponentIntentos.jsx - Usar csvUtils

### Beneficios

✅ Código más limpio y mantenible  
✅ Funciones reutilizables en múltiples componentes  
✅ Lógica centralizada y consistente  
✅ Más fácil de testear  
✅ Reduce duplicación de código  

---

## 📝 Buenas Prácticas

### 1. Importar al inicio del componente
```javascript
import { formatearFecha, isValidDate } from '../utils/dateUtils'
import { handleInputChange, handleRowClick } from '../utils/formUtils'
import { handleLimpiarFiltros } from '../utils/filterUtils'
```

### 2. Usar en componentes funcionales
```javascript
function Solicitudes() {
  const [formData, setFormData] = useState(null)
  
  const onInputChange = (key, value) => {
    handleInputChange(formData, key, value, setFormData)
  }
  
  const onRowClick = (solicitud) => {
    handleRowClick(solicitud, setSelectedSolicitud, setFormData)
  }
}
```

### 3. Crear helpers locales si es necesario
```javascript
// Para lógica específica del componente, envolver las funciones utils
const handleSolicitudRowClick = (solicitud) => {
  handleRowClick(solicitud, setSelectedSolicitud, setFormData)
  // Lógica adicional específica de Solicitudes
}
```

### 4. Extender funciones
```javascript
// Si necesitas una variante, crear una función nueva en utils
// en lugar de duplicar en componente
export const handleLimpiarFiltrosYRecargar = (
  setFiltrosColumna,
  setPaginaActual,
  cargarDatos
) => {
  handleLimpiarFiltros(setFiltrosColumna, setPaginaActual)
  cargarDatos()
}
```

---

## 🔧 Mantenimiento

Cuando agregues nuevas funciones reutilizables:

1. **Evalúa si es reutilizable** - ¿Se usa en más de un componente?
2. **Coloca en utils apropiado** - Elige el archivo correcto según categoría
3. **Docenta con JSDoc** - Incluye parámetros, retorna y ejemplos
4. **Actualiza este README** - Mantén documentación actualizada
5. **Considera refactorizar duplicados** - Si existe código similar en componentes

---

**Última actualización:** 23 de Enero, 2025
