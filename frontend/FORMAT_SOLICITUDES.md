# Formato esperado para importar Solicitudes en TXT/CSV

## Campos requeridos:
- SOLICITUD_ID (obligatorio) - ID único de la solicitud
- EMPRESA_ID (obligatorio) - ID de la empresa
- TIPO_ID (obligatorio) - ID del tipo de solicitud
- TIPO_SOLICITUD (obligatorio) - Descripción del tipo de solicitud
- ESTADO_ID (obligatorio) - ID del estado
- ESTADO (obligatorio) - Descripción del estado
- TIPO_INGRESO (obligatorio) - Tipo de ingreso
- NM_OFICINA (obligatorio) - Nombre de la oficina
- FECHA_SOLICITUD (obligatorio) - Fecha de solicitud (formato YYYY-MM-DD, DD-MM-YYYY o DD/MM/YYYY)
- EN_PLAZO (obligatorio) - SI o NO

## Campos opcionales:
- CAUSA_ID - ID de la causa
- CAUSA - Descripción de la causa
- FECHA_ATENCION - Fecha de atención (formato YYYY-MM-DD, DD-MM-YYYY o DD/MM/YYYY)
- DIAS_DIF - Días de diferencia
- EJECUTIVO - Nombre del ejecutivo

## Ejemplo de archivo CSV:

```csv
SOLICITUD_ID,EMPRESA_ID,TIPO_ID,TIPO_SOLICITUD,ESTADO_ID,ESTADO,CAUSA_ID,CAUSA,TIPO_INGRESO,NM_OFICINA,FECHA_SOLICITUD,FECHA_ATENCION,DIAS_DIF,EN_PLAZO,EJECUTIVO
SOL001,1,1,Nueva Conexión,1,Ingresada,,Ninguna,Presencial,Oficina Central,2025-12-15,,0,SI,Juan Pérez
SOL002,1,2,Cambio Tarifa,1,En Revisión,1,Trámite en proceso,Email,Oficina Centro,2025-12-10,2025-12-20,10,NO,María García
SOL003,2,1,Nueva Conexión,2,Completada,,,Presencial,Oficina Sur,2025-11-15,2025-12-01,16,SI,Carlos López
```

## Notas importantes:

1. **Separador**: El archivo puede usar coma (,) o punto y coma (;) como separador
2. **EN_PLAZO**: Solo acepta valores "SI" o "NO" (sin distinción de mayúsculas)
3. **Fechas**: Deben estar en uno de estos formatos:
   - YYYY-MM-DD (ISO 8601) - Recomendado
   - DD-MM-YYYY
   - DD/MM/YYYY
4. **Campos opcionales**: Si no tiene datos para campos opcionales, déjelos vacíos
5. **Campos requeridos**: No deben estar vacíos
6. **Límite**: Se recomienda importar máximo 10,000 registros por archivo
7. **Códigos**: Los IDs deben ser números enteros válidos

## Validaciones automáticas:

- Verifica que SOLICITUD_ID no esté vacío
- Verifica que EMPRESA_ID no esté vacío
- Verifica que EN_PLAZO sea "SI" o "NO"
- Verifica formato válido de fechas
- Verifica número de columnas
