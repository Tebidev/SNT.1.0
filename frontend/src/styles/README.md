# Estructura de Estilos CSS

Este directorio contiene todos los estilos CSS de la aplicación, organizados según buenas prácticas de arquitectura frontend.

## Estructura de Carpetas

```
styles/
├── index.css                      # Variables globales, reset, utilidades
├── transitions.css                # Animaciones y transiciones globales
├── README.md                      # Este archivo
│
├── layout/ (3 archivos)
│   ├── navbar.css                # Header y barra de navegación
│   ├── sidebar.css               # Barra lateral de navegación
│   └── layout.css                # Grid principal y contenedores
│
├── pages/ (12 archivos)
│   ├── dashboard.css             # Dashboard principal
│   ├── empresas.css              # Listado de empresas
│   ├── empresainfo.css           # Información de empresa
│   ├── notfound.css              # Página 404
│   ├── conexiones-seccion.css    # Sección de conexiones
│   ├── conexiones.css            # Página conexiones
│   ├── solicitudes.css           # Solicitudes
│   ├── intentos.css              # Intentos
│   ├── intentos-table.css        # Tabla intentos
│   ├── dashboard-conexiones.css  # Dashboard conexiones
│   ├── periodos.css              # Periodos
│   ├── reportes.css              # Reportes
│   └── art59.css                 # Artículo 59
│
└── components/ (3 archivos)
    ├── csv-upload.css            # Carga CSV
    ├── column-filter.css         # Filtro columnas
    └── forms-inline.css          # Estilos formularios
```

**Total: 21 archivos CSS sin duplicados**

## Descripción de Archivos

### Raíz (`styles/`)

- **index.css**: Contiene:
  - Variables CSS globales (colores, tamaños de fuente, espaciado)
  - Reset y estilos base para elementos HTML
  - Clases utilitarias reutilizables
  
- **transitions.css**: Animaciones y transiciones globales aplicables a múltiples componentes

### Carpeta `layout/`
Estilos del esquema de presentación principal (header, sidebar, grid principal)

- **navbar.css**: Estilos del header/navbar, filtros, selectores
- **sidebar.css**: Estilos de la barra lateral de navegación
- **layout.css**: Estilos del grid principal y contenedores

### Carpeta `pages/`
Estilos específicos de cada página/vista

- **dashboard.css**: Página principal del dashboard
- **empresas.css**: Tabla y listado de empresas
- **empresainfo.css**: Vista detallada de una empresa
- **notfound.css**: Página de error 404
- **conexiones-seccion.css**: Sección de conexiones

### Carpeta `components/`
Estilos de componentes reutilizables que se usan en múltiples lugares

- **csv-upload.css**: Componentes CSVUploadComponent y CSVUploadComponentIntentos
- **column-filter.css**: Componente ColumnFilter
- **forms-inline.css**: Estilos para formularios y validaciones en línea

## Variables CSS Globales (en index.css)

### Colores
```css
--primary-color: #3B82F6
--text-primary: #D1D5DB
--text-secondary: #9CA3AF
--background: #1C2430
--color-dark: #2A3442
--color-medium: #3C4654
--border: #3C4654
```

### Tamaños de Fuente
Desde `--font-size-xs` (0.55rem) hasta `--font-size-7xl` (2.5rem)

## Buenas Prácticas Implementadas

1. **Separación de Concerns**: CSS global, de layout, de página y de componente
2. **Reutilización**: Variables CSS para colores y tamaños
3. **Nomenclatura BEM simplificada**: `.componente-elemento-estado`
4. **Mobile First**: Media queries para responsividad
5. **Organización lógica**: Agrupación por funcionalidad

## Cómo Agregar Nuevos Estilos

### Para un nuevo componente reutilizable:
1. Crear archivo en `styles/components/nombre-componente.css`
2. Importar en el componente JSX
3. Usar clase naming: `.nombre-componente-elemento`

### Para una nueva página:
1. Crear archivo en `styles/pages/nombre-pagina.css`
2. Importar en el componente JSX
3. Usar clase naming: `.nombre-pagina-elemento`

### Para estilos globales:
1. Agregar a `index.css` (variables, reset, utilidades)
2. Utilizar en toda la aplicación

## Convenciones de Nombres

- **Variables**: `--nombre-variable` (kebab-case)
- **Clases**: `.componente-elemento-estado` (kebab-case)
- **Colores específicos**: Se usan variables CSS definidas en `index.css`
- **Estilos responsivos**: Usar media queries estándar (mobile first)

## Importes en Componentes

```javascript
// Páginas
import '../styles/pages/dashboard.css'

// Componentes
import '../styles/components/csv-upload.css'

// Layout
import '../../styles/layout/navbar.css'
```
