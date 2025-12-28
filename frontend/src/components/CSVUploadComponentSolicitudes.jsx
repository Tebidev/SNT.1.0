import React, { useState, useImperativeHandle, forwardRef } from 'react'
import '../styles/components/csv-upload.css'

const CSVUploadComponentSolicitudes = forwardRef(({ 
  onUploadSuccess, 
  onValidationError, 
  empresaActual = null, 
  periodoActual = '', 
  endpoint = 'http://localhost:5000/api/v1/solicitudes/bulk',
  title = 'Importar Solicitudes desde TXT/CSV'
}, ref) => {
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
      if (onValidationError) {
        onValidationError([])
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }))

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]
    
    if (!selectedFile) {
      setFile(null)
      setError(null)
      setSuccess(null)
      setPreview([])
      setValidationWarnings([])
      setRegistrosConErrores([])
      if (onValidationError) {
        onValidationError([])
      }
      return
    }

    // Validar que sea TXT o CSV
    const filename = selectedFile.name.toLowerCase()
    if (!filename.endsWith('.txt') && !filename.endsWith('.csv')) {
      setError('El archivo debe ser de tipo TXT o CSV')
      setFile(null)
      setPreview([])
      setRegistrosConErrores([])
      if (onValidationError) {
        onValidationError([])
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      return
    }

    console.log('Archivo seleccionado:', selectedFile.name)
    
    // Limpiar estados previos
    setFile(null)
    setError(null)
    setSuccess(null)
    setPreview([])
    setValidationWarnings([])
    setRegistrosConErrores([])
    
    if (onValidationError) {
      onValidationError([])
    }

    setFile(selectedFile)
    parseCSV(selectedFile)
    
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
          setError('El archivo debe tener al menos encabezado y una fila de datos')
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

        // Campos requeridos para solicitudes
        const requiredFields = [
          'SOLICITUD_ID',
          'EMPRESA_ID',
          'TIPO_ID',
          'TIPO_SOLICITUD',
          'ESTADO_ID',
          'ESTADO',
          'TIPO_INGRESO',
          'NM_OFICINA',
          'FECHA_SOLICITUD',
          'EN_PLAZO'
        ]

        // Verificar que todos los campos requeridos estén presentes
        const missingFields = requiredFields.filter(field => !headers.includes(field))
        if (missingFields.length > 0) {
          setError(`❌ Faltan campos requeridos: ${missingFields.join(', ')}`)
          setPreview([])
          setRegistrosConErrores([])
          if (onValidationError) {
            onValidationError([])
          }
          return
        }

        // Mapear índices de columnas
        const columnIndices = {}
        requiredFields.forEach(field => {
          columnIndices[field] = headers.indexOf(field)
        })

        // Campos opcionales
        const optionalFields = ['CAUSA_ID', 'CAUSA', 'FECHA_ATENCION', 'DIAS_DIF', 'EJECUTIVO']
        optionalFields.forEach(field => {
          columnIndices[field] = headers.includes(field) ? headers.indexOf(field) : -1
        })

        console.log('Índices de columnas:', columnIndices)

        // Procesar registros
        let validCount = 0
        let errorCount = 0
        const errores = []
        const registrosValidos = []

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue

          const valores = line.split(delimiter).map(v => v.trim())
          
          try {
            // Validar que tenga suficientes columnas
            if (valores.length < Object.keys(columnIndices).length - optionalFields.length) {
              errorCount++
              errores.push({
                id: valores[columnIndices.SOLICITUD_ID] || `Fila ${i}`,
                errores: ['Número insuficiente de columnas']
              })
              continue
            }

            // Construir objeto de registro
            const registro = {}
            
            // Campos requeridos
            registro.solicitud_id = valores[columnIndices.SOLICITUD_ID]
            registro.empresa_id = valores[columnIndices.EMPRESA_ID]
            registro.tipo_id = valores[columnIndices.TIPO_ID]
            registro.tipo_solicitud = valores[columnIndices.TIPO_SOLICITUD]
            registro.estado_id = valores[columnIndices.ESTADO_ID]
            registro.estado = valores[columnIndices.ESTADO]
            registro.tipo_ingreso = valores[columnIndices.TIPO_INGRESO]
            registro.nm_oficina = valores[columnIndices.NM_OFICINA]
            registro.fecha_solicitud = valores[columnIndices.FECHA_SOLICITUD]
            registro.en_plazo = valores[columnIndices.EN_PLAZO]

            // Campos opcionales
            if (columnIndices.CAUSA_ID >= 0) registro.causa_id = valores[columnIndices.CAUSA_ID] || null
            if (columnIndices.CAUSA >= 0) registro.causa = valores[columnIndices.CAUSA] || null
            if (columnIndices.FECHA_ATENCION >= 0) registro.fecha_atencion = valores[columnIndices.FECHA_ATENCION] || null
            if (columnIndices.DIAS_DIF >= 0) registro.dias_dif = valores[columnIndices.DIAS_DIF] || null
            if (columnIndices.EJECUTIVO >= 0) registro.ejecutivo = valores[columnIndices.EJECUTIVO] || null

            // Validaciones básicas
            const recordErrors = []

            // Validar ID no nulo
            if (!registro.solicitud_id) {
              recordErrors.push('SOLICITUD_ID no puede estar vacío')
            }

            // Validar EMPRESA_ID
            if (!registro.empresa_id) {
              recordErrors.push('EMPRESA_ID no puede estar vacío')
            }

            // Validar EN_PLAZO sea SI o NO
            if (registro.en_plazo && !['SI', 'NO'].includes(registro.en_plazo.toUpperCase())) {
              recordErrors.push('EN_PLAZO debe ser SI o NO')
            }

            // Validar formato de fecha
            if (registro.fecha_solicitud && !isValidDate(registro.fecha_solicitud)) {
              recordErrors.push('FECHA_SOLICITUD tiene formato inválido')
            }
            if (registro.fecha_atencion && registro.fecha_atencion && !isValidDate(registro.fecha_atencion)) {
              recordErrors.push('FECHA_ATENCION tiene formato inválido')
            }

            if (recordErrors.length > 0) {
              errorCount++
              errores.push({
                id: registro.solicitud_id,
                errores: recordErrors
              })
            } else {
              validCount++
              registrosValidos.push(registro)
            }
          } catch (lineError) {
            errorCount++
            errores.push({
              id: `Fila ${i}`,
              errores: [lineError.message]
            })
          }
        }

        console.log(`Procesados: ${validCount} válidos, ${errorCount} con errores`)

        // Mostrar preview de primeros 5 registros válidos
        const previewRegistros = registrosValidos.slice(0, 5)
        setPreview(previewRegistros)
        setRegistrosConErrores(errores)

        if (errores.length > 0) {
          onValidationError && onValidationError(errores)
        }

        if (validCount === 0) {
          setError(`❌ No hay registros válidos. Errores encontrados: ${errorCount}`)
        } else {
          setSuccess(null)
        }
      } catch (err) {
        console.error('Error al parsear archivo:', err)
        setError(`Error al procesar archivo: ${err.message}`)
        setPreview([])
        setRegistrosConErrores([])
        if (onValidationError) {
          onValidationError([])
        }
      }
    }

    reader.readAsText(csvFile)
  }

  const isValidDate = (dateString) => {
    // Aceptar formatos: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY
    const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{2}-\d{2}-\d{4}$|^\d{2}\/\d{2}\/\d{4}$/
    if (!dateRegex.test(dateString)) return false
    
    try {
      const date = new Date(dateString)
      return !isNaN(date.getTime())
    } catch {
      return false
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Por favor selecciona un archivo')
      return
    }

    if (registrosConErrores.length > 0) {
      setError(`No se puede subir. Hay ${registrosConErrores.length} registros con errores`)
      return
    }

    if (preview.length === 0) {
      setError('No hay registros válidos para subir')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Preparar datos para enviar
      const dataToSend = {
        registros: preview,
        empresa_id: empresaActual?.empresa_id,
        periodo: periodoActual
      }

      console.log('Enviando:', dataToSend)

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dataToSend)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      setSuccess(`✓ ${preview.length} registros subidos exitosamente`)
      setPreview([])
      setFile(null)
      
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      // Llamar callback de éxito
      if (onUploadSuccess) {
        onUploadSuccess(result)
      }

      // Limpiar después de 3 segundos
      setTimeout(() => {
        setSuccess(null)
      }, 3000)
    } catch (err) {
      console.error('Error al subir:', err)
      setError(`Error al subir: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="csv-upload-container">
      <h3>{title}</h3>
      
      <div className="upload-section">
        <label htmlFor="file-input" className="file-label">
          Selecciona un archivo TXT o CSV:
        </label>
        <input
          ref={fileInputRef}
          id="file-input"
          type="file"
          accept=".txt,.csv"
          onChange={handleFileChange}
          disabled={loading}
        />
      </div>

      {file && (
        <div className="file-info">
          <p>Archivo: <strong>{file.name}</strong></p>
        </div>
      )}

      {error && (
        <div className="error-message" style={{ marginTop: '10px' }}>
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" style={{ marginTop: '10px' }}>
          {success}
        </div>
      )}

      {preview.length > 0 && (
        <div className="preview-section" style={{ marginTop: '20px' }}>
          <h4>Vista previa ({preview.length} registros válidos)</h4>
          <div style={{ overflowX: 'auto', marginTop: '10px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f0f0f0' }}>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>SOLICITUD_ID</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>EMPRESA_ID</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>TIPO_SOLICITUD</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>ESTADO</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>FECHA_SOLICITUD</th>
                  <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>EN_PLAZO</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((reg, idx) => (
                  <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.solicitud_id}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.empresa_id}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.tipo_solicitud}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.estado}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.fecha_solicitud}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{reg.en_plazo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={handleUpload}
            disabled={loading}
            style={{
              marginTop: '15px',
              padding: '10px 20px',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Subiendo...' : '✓ Subir Solicitudes'}
          </button>
        </div>
      )}

      {registrosConErrores.length > 0 && (
        <div className="errors-section" style={{ marginTop: '20px', backgroundColor: '#ffe6e6', padding: '10px', borderRadius: '4px' }}>
          <h4>Registros con errores ({registrosConErrores.length}):</h4>
          <ul style={{ fontSize: '12px', maxHeight: '200px', overflowY: 'auto' }}>
            {registrosConErrores.map((reg, idx) => (
              <li key={idx}>
                <strong>ID: {reg.id}</strong>
                <ul>
                  {reg.errores.map((err, errIdx) => (
                    <li key={errIdx}>{err}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
})

CSVUploadComponentSolicitudes.displayName = 'CSVUploadComponentSolicitudes'

export default CSVUploadComponentSolicitudes
