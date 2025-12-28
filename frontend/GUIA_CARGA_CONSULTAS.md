# Página de Carga de Consultas - Guía de Uso

## Descripción
Se ha creado una nueva página de carga de consultas (data) que permite cargar archivos CSV o TXT con la estructura de la tabla CONSULTAS desde la base de datos.

## Ubicación de la Página
- **URL**: `http://localhost:5173/consultas/listado`
- **Navegación**: Sidebar → Artículo 5-21 → CONSULTAS → Carga

## Archivo de Ejemplo
Se ha creado un archivo de ejemplo CSV disponible en:
- **Ubicación**: `frontend/ejemplo_consultas.csv`

## Estructura de Datos Esperada

### Campos Requeridos
| Campo | Tipo | Descripción |
|-------|------|-------------|
| SOLICITUD | BIGINT | Identificador numérico de la solicitud |
| EMPRESA_ID | INT | Identificador de la empresa |
| TIPO_ID | INT | Identificador del tipo de solicitud |
| TIPO_SOLICITUD | VARCHAR(150) | Descripción del tipo de solicitud |
| ESTADO_ID | INT | Identificador del estado de la solicitud |
| ESTADO | VARCHAR(50) | Descripción del estado (ej: Atendido, Pendiente) |
| TIPO_INGRESO | VARCHAR(30) | Forma de ingreso (ej: PERSONAL, TELEFÓNICA, EMAIL) |
| NM_OFICINA | VARCHAR(150) | Nombre de la oficina de atención |
| FECHA_SOLICITUD | DATE | Fecha de ingreso de la solicitud (formato: YYYY-MM-DD) |
| FECHA_ATENCION | DATE | Fecha de atención o cierre (formato: YYYY-MM-DD) |
| DIAS_DIF | INT | Diferencia de días entre solicitud y atención |
| EN_PLAZO | VARCHAR(2) | Indicador SI / NO |
| EJECUTIVO | VARCHAR(150) | Nombre completo del ejecutivo |

### Campos Opcionales
| Campo | Tipo | Descripción |
|-------|------|-------------|
| CAUSA_ID | INT | Identificador de la causa (puede ser nulo) |
| CAUSA | VARCHAR(150) | Descripción de la causa (puede ser nulo) |

## Características del Componente

### 1. Carga de Archivo
- Acepta archivos CSV y TXT
- Detecta automáticamente delimitador (coma o punto y coma)
- Valida estructura del archivo antes de procesar

### 2. Validación
- ✅ Verifica que todos los campos requeridos estén presentes
- ✅ Valida que los registros tengan todos los datos necesarios
- ✅ Identifica registros con errores
- ✅ Muestra vista previa de los primeros 5 registros válidos

### 3. Manejo de Errores
- Muestra lista detallada de registros con problemas
- Especifica qué campo es problemático en cada registro
- Permite ver los detalles de los errores de forma expandible

### 4. Carga de Datos
- Permite cargar múltiples registros en una sola operación
- Reporta número total de registros cargados
- Limpia automáticamente el formulario después de carga exitosa

## Endpoints Backend

### Crear tabla de consultas
```
POST /api/v1/consultas/crear-tabla
```

### Obtener consultas
```
GET /api/v1/consultas?limit=100&offset=0&empresa_id=1&periodo=2025-01
```

### Cargar consultas en bulk (desde CSV)
```
POST /api/v1/consultas/bulk
Content-Type: application/json

{
  "registros": [
    {
      "solicitud": 1001,
      "empresa_id": 1,
      "tipo_id": 1,
      "tipo_solicitud": "Consulta General",
      ...
    }
  ]
}
```

### Obtener consulta por ID
```
GET /api/v1/consultas/<solicitud_id>
```

### Actualizar consulta
```
PUT /api/v1/consultas/<solicitud_id>
```

### Eliminar consulta
```
DELETE /api/v1/consultas/<solicitud_id>
```

### Obtener KPIs
```
GET /api/v1/consultas/kpis?empresa_id=1
```

## Archivos Creados/Modificados

### Backend
- ✨ **Nuevo**: `app/models/consulta.py` - Modelo SQLAlchemy para la tabla CONSULTAS
- ✨ **Nuevo**: `app/services/consulta_service.py` - Lógica de negocio para consultas
- ✨ **Nuevo**: `app/controllers/consulta_controller.py` - Rutas y endpoints de la API
- 🔧 **Modificado**: `app/__init__.py` - Registro del blueprint de consultas
- ✨ **Nuevo**: `app/services/__init__.py` - Archivo de inicialización de paquete

### Frontend
- ✨ **Nuevo**: `src/components/CSVUploadComponentConsultas.jsx` - Componente de carga
- 🔧 **Modificado**: `src/pages/ConsultasListado.jsx` - Página actualizada con componente
- ✨ **Nuevo**: `frontend/ejemplo_consultas.csv` - Archivo de ejemplo para pruebas

### Base de Datos
- ✨ **Nuevo**: `backend/migrations/create_consultas.sql` - Script SQL para crear tabla

## Ejemplo de Archivo CSV

```csv
SOLICITUD,EMPRESA_ID,TIPO_ID,TIPO_SOLICITUD,ESTADO_ID,ESTADO,CAUSA_ID,CAUSA,TIPO_INGRESO,NM_OFICINA,FECHA_SOLICITUD,FECHA_ATENCION,DIAS_DIF,EN_PLAZO,EJECUTIVO
1001,1,1,Consulta General,1,Atendido,101,Información,PERSONAL,Oficina Centro,2025-01-15,2025-01-16,1,SI,Juan Pérez
1002,2,2,Reclamo,2,Pendiente,102,No Conformidad,TELEFONICA,Oficina Sur,2025-01-16,2025-01-17,1,SI,María García
1003,3,1,Consulta General,1,Atendido,101,Información,EMAIL,Oficina Norte,2025-01-14,2025-01-20,6,NO,Pedro López
```

## Flujo de Uso

1. **Navegar a la página**: `/consultas/listado`
2. **Seleccionar archivo**: Hacer clic en el área de carga o arrastrar un archivo
3. **Validar datos**: El componente validará automáticamente
4. **Revisar vista previa**: Ver los primeros registros antes de cargar
5. **Cargar**: Hacer clic en "Cargar Consultas"
6. **Confirmar**: El sistema mostrará un mensaje de éxito

## Notas Importantes

- Los campos CAUSA_ID y CAUSA pueden ser opcionales (pueden venir vacíos)
- Las fechas deben estar en formato ISO (YYYY-MM-DD)
- El campo EN_PLAZO solo acepta valores "SI" o "NO"
- SOLICITUD es la clave primaria y debe ser único
- Los delimitadores soportados son: coma (,) y punto y coma (;)
