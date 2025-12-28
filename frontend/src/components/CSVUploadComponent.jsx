import React, { useState, useImperativeHandle, forwardRef } from 'react'
import '../styles/components/csv-upload.css'
import { validateIDNotNull, validateCompanyMatch, validateIngresoDate, validateIDFormat, validateRecord } from '../utils/validationUtils'

const CSVUploadComponent = forwardRef(({ onUploadSuccess, onValidationError, empresaActual = null, periodoActual = '', endpoint = 'http://localhost:5000/api/v1/solicitudes-conexion/bulk', title = 'Importar Solicitudes desde CSV', validatePeriod = true }, ref) => {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [validationWarnings, setValidationWarnings] = useState([])
  const [registrosConErrores, setRegistrosConErrores] = useState([])
  const fileInputRef = React.useRef(null)

  // Exponer función para limpiar el archivo desde el componente padre
  useImperativeHandle(ref, () => ({
    limpiarArchivo: () => {
      setFile(null)
      setError(null)
      setSuccess(null)
      setPreview([])
      setValidationWarnings([])
      setRegistrosConErrores([])
      // Limpiar el callback también
      if (onValidationError) {
        onValidationError([])
      }
      // Limpiar el input file usando la ref
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  })) // Nuevos: registros con errores

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]
    
    if (!selectedFile) {
      console.log('No file selected')
      setFile(null)
      setError(null)
      setSuccess(null)
      setPreview([])
      setValidationWarnings([])
      setRegistrosConErrores([])
      if (onValidationError) {
        console.log('Limpiando errores (sin archivo)')
        onValidationError([])
      }
      return
    }

    // Validar que sea CSV
    if (!selectedFile.name.endsWith('.csv')) {
      console.log('Archivo no es CSV')
      setError('El archivo debe ser de tipo CSV')
      setFile(null)
      setPreview([])
      setRegistrosConErrores([])
      if (onValidationError) {
        console.log('Limpiando errores (no es CSV)')
        onValidationError([])
      }
      // Limpiar el input para poder seleccionar el mismo archivo nuevamente
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      return
    }

    console.log('Archivo seleccionado:', selectedFile.name)
    
    // Limpiar TODOS los estados ANTES de procesar el nuevo archivo
    setFile(null)  // Reset file primero
    setError(null)
    setSuccess(null)
    setPreview([])
    setValidationWarnings([])
    setRegistrosConErrores([])
    
    // Limpiar errores en el padre INMEDIATAMENTE
    if (onValidationError) {
      console.log('Limpiando errores (nuevo archivo seleccionado)')
      onValidationError([])
    }

    // Ahora establecer el nuevo archivo y parsear
    setFile(selectedFile)
    parseCSV(selectedFile)
    
    // Limpiar el input file para poder seleccionar el mismo archivo nuevamente
    // Esto es crucial para que onChange se dispare cuando selecciones el mismo archivo dos veces
    if (fileInputRef.current) {
      setTimeout(() => {
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }, 100)
    }
  }

  const parseCSV = (csvFile) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const csv = e.target.result
        const lines = csv.split('\n').filter(line => line.trim())
        
        if (lines.length < 2) {
          setError('El CSV debe tener al menos encabezado y una fila de datos')
          setPreview([])
          setRegistrosConErrores([])
          if (onValidationError) {
            onValidationError([])
          }
          return
        }

        // Parsear encabezado - Detectar si es separado por coma o punto y coma
        const headerLine = lines[0]
        const delimiter = headerLine.includes(';') ? ';' : ','
        const headers = headerLine.split(delimiter).map(h => h.trim())

        console.log('Headers encontrados:', headers)
        console.log('empresaActual:', empresaActual)

        // Buscar índices de campos requeridos - EXACTO
        const idIndex = headers.findIndex(h => h === 'ID_EMP_SOL_PRO')
        const empresaIdIndex = headers.findIndex(h => h === 'EMPRESA_ID')
        const empresaIndex = headers.findIndex(h => h === 'EMPRESA')
        const ingresoIndex = headers.findIndex(h => h === 'INGRESO')
        const solicitudIndex = headers.findIndex(h => h === 'SOLICITUD')
        const productoIndex = headers.findIndex(h => h === 'PRODUCTO')

        console.log('Índices encontrados:', { idIndex, empresaIdIndex, empresaIndex, ingresoIndex, solicitudIndex, productoIndex })

        if (idIndex === -1) {
          setError('❌ El CSV no contiene el campo ID_EMP_SOL_PRO')
          setPreview([])
          setRegistrosConErrores([])
          if (onValidationError) {
            onValidationError([])
          }
          return
        }

        // Contar registros y validar - rastrear errores por registro
        let validCount = 0
        let idNull = 0
        let idFormatoIncorrecto = 0
        let empresaIncorrecta = 0
        let periodoIncorrecto = 0
        let fechaInvalida = 0
        const warnings = []
        const registrosConErroresLocal = []

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(delimiter).map(v => v.trim())
          const id = values[idIndex]
          
          // Crear objeto mapeado con nombres de columna
          const datosObject = {}
          headers.forEach((header, idx) => {
            datosObject[header] = values[idx] || ''
          })
          
          const registroErrors = { 
            linea: i, 
            id, 
            errores: [], 
            datos: values, 
            datosObject, 
            headers, 
            detallesErrores: {},
            validaciones: {} // Agregar objeto para guardar resultados de validación
          }
          
          // Usar función de validación para ID
          if (!validateIDNotNull(id)) {
            idNull++
            registroErrors.errores.push('ID_EMP_SOL_PRO')
            registroErrors.detallesErrores['ID_EMP_SOL_PRO'] = { 
              error: 'ID_EMP_SOL_PRO está vacío', 
              esperado: null, 
              actual: id 
            }
          } else {
            // Validar formato del ID (EMPRESA_PREFIJO + SOLICITUD + PRODUCTO)
            // Intentar validar con empresaActual, o si no existe, usar EMPRESA del CSV
            let nombreEmpresa = empresaActual?.nombre
            
            // Si no hay empresaActual, intentar obtener EMPRESA del CSV
            if (!nombreEmpresa && empresaIndex >= 0) {
              nombreEmpresa = values[empresaIndex]
            }
            
            if (nombreEmpresa && solicitudIndex >= 0 && productoIndex >= 0) {
              const solicitud = values[solicitudIndex]
              const producto = values[productoIndex]
              
              const resultadoFormatoID = validateIDFormat(id, solicitud, producto, nombreEmpresa)
              
              console.log(`Registro ${i}: Validando ID`)
              console.log(`  ID: ${id}`)
              console.log(`  Solicitud: ${solicitud}`)
              console.log(`  Producto: ${producto}`)
              console.log(`  Empresa: ${nombreEmpresa}`)
              console.log(`  Resultado:`, resultadoFormatoID)
              
              if (!resultadoFormatoID.valido) {
                idFormatoIncorrecto++
                registroErrors.errores.push('ID_EMP_SOL_PRO')
                registroErrors.detallesErrores['ID_EMP_SOL_PRO'] = { 
                  error: resultadoFormatoID.error, 
                  esperado: resultadoFormatoID.esperado, 
                  actual: resultadoFormatoID.actual,
                  empresa: nombreEmpresa,
                  solicitud: solicitud,
                  producto: producto
                }
                console.log(`❌ Registro ${i}: ID INCORRECTO - ${resultadoFormatoID.error}`)
              } else {
                validCount++
              }
            } else {
              console.log(`Registro ${i}: Saltando validación de formato - empresaActual=${!!empresaActual}, solicitudIndex=${solicitudIndex}, productoIndex=${productoIndex}`)
              validCount++
            }
          }

          // Usar función de validación para EMPRESA_ID
          if (empresaActual && empresaIdIndex >= 0) {
            const registroEmpresa = values[empresaIdIndex]
            if (!validateCompanyMatch(registroEmpresa, empresaActual)) {
              empresaIncorrecta++
              registroErrors.errores.push('EMPRESA_ID')
              registroErrors.detallesErrores['EMPRESA_ID'] = { 
                error: `EMPRESA_ID no coincide`, 
                esperado: empresaActual.empresa_id, 
                actual: registroEmpresa 
              }
            }
          }

          // Validar período si está seleccionado y el campo existe (solo si validatePeriod es true)
          if (validatePeriod && periodoActual && ingresoIndex >= 0) {
            const fechaIngreso = values[ingresoIndex]?.trim()
            if (fechaIngreso) {
              const resultadoValidacion = validateIngresoDate(fechaIngreso, periodoActual)
              
              if (!resultadoValidacion.valido) {
                if (resultadoValidacion.periodo && resultadoValidacion.periodo !== periodoActual) {
                  periodoIncorrecto++
                  console.log(`Registro ${i}: fechaIngreso="${fechaIngreso}" → periodo="${resultadoValidacion.periodo}" (esperado: "${periodoActual}")`)
                  registroErrors.detallesErrores['INGRESO'] = { 
                    error: `Período no coincide`, 
                    esperado: periodoActual, 
                    actual: resultadoValidacion.periodo 
                  }
                } else {
                  fechaInvalida++
                  console.log(`Registro ${i}: fechaIngreso="${fechaIngreso}" es INVÁLIDA (${resultadoValidacion.error})`)
                  registroErrors.detallesErrores['INGRESO'] = { 
                    error: resultadoValidacion.error, 
                    esperado: 'YYYY-MM-DD o DD/MM/YYYY', 
                    actual: fechaIngreso 
                  }
                }
                registroErrors.errores.push('INGRESO')
              } else {
                console.log(`Registro ${i}: fechaIngreso="${fechaIngreso}" → periodo="${resultadoValidacion.periodo}" ✓`)
              }
            }
          }

          // Guardar registro si tiene errores
          if (registroErrors.errores.length > 0) {
            registrosConErroresLocal.push(registroErrors)
          }
        }

        // Generar advertencias y errores
        const errors = []
        const detalleErrores = []
        
        if (idNull > 0) {
          errors.push(`❌ ${idNull} registros con ID_EMP_SOL_PRO vacío`)
          detalleErrores.push(`• ${idNull} registro(s) sin ID_EMP_SOL_PRO`)
        }
        if (idFormatoIncorrecto > 0) {
          errors.push(`❌ ${idFormatoIncorrecto} registros con ID_EMP_SOL_PRO en formato incorrecto`)
          detalleErrores.push(`• ${idFormatoIncorrecto} registro(s) con ID_EMP_SOL_PRO inválido (debe ser: primeros 5 caracteres de EMPRESA + SOLICITUD + PRODUCTO)`)
        }
        if (fechaInvalida > 0) {
          errors.push(`❌ ${fechaInvalida} registros con fecha INGRESO inválida`)
          detalleErrores.push(`• ${fechaInvalida} registro(s) con fecha INGRESO en formato incorrecto (formatos válidos: YYYY-MM-DD o DD/MM/YYYY)`)
        }
        if (empresaIncorrecta > 0) {
          errors.push(`❌ ${empresaIncorrecta} registros con empresa incorrecta`)
          detalleErrores.push(`• ${empresaIncorrecta} registro(s) con EMPRESA_ID incorrecto (esperada: ${empresaActual?.nombre || empresaActual?.empresa_id})`)
        }
        if (periodoIncorrecto > 0) {
          errors.push(`❌ ${periodoIncorrecto} registros con período incorrecto`)
          detalleErrores.push(`• ${periodoIncorrecto} registro(s) con período incorrecto (esperado: ${periodoActual})`)
        }

        console.log('Validación:', { validCount, idNull, idFormatoIncorrecto, fechaInvalida, empresaIncorrecta, periodoIncorrecto, errors })

        // Si hay errores, NO permitir carga
        if (errors.length > 0) {
          console.log('Encontrados errores, llamando onValidationError con:', registrosConErroresLocal.length, 'registros')
          console.log('Detalles de errores:', JSON.stringify(registrosConErroresLocal, null, 2))
          const mensajeError = `⚠️ No se puede cargar el CSV debido a los siguientes errores:\n\n${detalleErrores.join('\n')}\n\nPor favor, corrige los registros que se muestran a continuación.`
          setError(mensajeError)
          setPreview([])
          setValidationWarnings([])
          setRegistrosConErrores(registrosConErroresLocal) // Actualizar con los nuevos errores
          // Llamar callback para mostrar errores en la tabla
          if (onValidationError) {
            onValidationError(registrosConErroresLocal)
          }
          return
        }

        // Si no hay errores, limpiar todo
        console.log('Sin errores, limpiando')
        setError(null)
        setRegistrosConErrores([])
        if (onValidationError) {
          onValidationError([])
        }

        if (validCount > 0) {
          setPreview([{ count: validCount }])
          setValidationWarnings([])
          setSuccess(null)
        } else {
          setError('No se encontraron registros válidos con ID_EMP_SOL_PRO no vacío')
          setPreview([])
        }
      } catch (err) {
        setError('Error al parsear el CSV: ' + err.message)
        setPreview([])
        setRegistrosConErrores([])
        if (onValidationError) {
          onValidationError([])
        }
      }
    }
    reader.readAsText(csvFile)
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Selecciona un archivo CSV')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const csv = await file.text()
      // Mejor filtrado de líneas - elimina líneas completamente vacías
      const lines = csv.split('\n').filter(line => line.trim().length > 0)
      
      if (lines.length < 2) {
        setError('El CSV debe tener al menos encabezado y una fila de datos')
        setLoading(false)
        return
      }
      
      // Detectar delimitador
      const headerLine = lines[0]
      const delimiter = headerLine.includes(';') ? ';' : ','
      const headers = headerLine.split(delimiter).map(h => h.trim())

      console.log(`Total de líneas detectadas: ${lines.length}`)
      console.log(`Delimitador detectado: ${delimiter}`)
      console.log(`Headers: ${headers.join(', ')}`)

      const records = []
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(delimiter).map(v => v.trim())
        const row = {}
        headers.forEach((header, index) => {
          row[header] = values[index] || null
        })
        // Solo agregar si tiene ID_EMP_SOL_PRO (campo requerido)
        if (row['ID_EMP_SOL_PRO']) {
          records.push(row)
        }
      }

      console.log(`Total de registros procesados: ${records.length}`)

      if (records.length === 0) {
        setError('No se encontraron registros válidos con ID_EMP_SOL_PRO')
        setLoading(false)
        return
      }

      // Enviar a la API
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ records, periodo: periodoActual }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error al subir los datos')
      }

      const result = await response.json()
      setSuccess(`Se cargaron ${result.inserted} de ${result.total} registros exitosamente`)
      if (result.errors && result.errors.length > 0) {
        console.warn('Errores en carga:', result.errors)
        console.log('=== DETALLES DE ERRORES ===')
        result.errors.forEach((err, idx) => {
          console.log(`Error ${idx + 1}:`, err)
        })
      }
      setFile(null)
      setPreview([])
      
      if (onUploadSuccess) {
        onUploadSuccess()
      }
    } catch (err) {
      setError('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="csv-upload-section">
      <div className="csv-upload-card">
        <div className="csv-upload-header-row">
          <div className="csv-upload-title-group">
            <h3 className="csv-upload-title">{title}</h3>
          </div>
          <div className="csv-upload-controls">
            <label className="csv-upload-label">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                disabled={loading}
                className="csv-upload-input"
              />
              <span className="csv-upload-button">
                {file ? file.name : 'Seleccionar archivo'}
              </span>
            </label>
            {file && (
              <button
                onClick={handleUpload}
                disabled={loading || preview.length === 0}
                className="csv-upload-submit-btn"
              >
                {loading ? 'Cargando...' : 'Cargar'}
              </button>
            )}
          </div>
        </div>

        {error && <div className="csv-upload-message csv-upload-error">{error.split('\n').map((line, idx) => <div key={idx}>{line}</div>)}</div>}
        {success && <div className="csv-upload-message csv-upload-success">{success}</div>}
        {validationWarnings.length > 0 && (
          <div className="csv-upload-message csv-upload-warning">
            {validationWarnings.map((warning, idx) => (
              <div key={idx}>{warning}</div>
            ))}
          </div>
        )}

        {preview.length > 0 && (
          <div className="csv-upload-info-message">
            Se cargarán <strong>{preview[0].count} registros</strong>
          </div>
        )}
      </div>
    </div>
  )
})

CSVUploadComponent.displayName = 'CSVUploadComponent'

export default CSVUploadComponent
