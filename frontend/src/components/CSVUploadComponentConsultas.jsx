import React, { useState, useImperativeHandle, forwardRef } from 'react'
import '../styles/components/csv-upload.css'

const CSVUploadComponentConsultas = forwardRef(({ 
  onUploadSuccess, 
  onValidationError, 
  empresaActual = null, 
  periodoActual = '', 
  endpoint = 'http://localhost:5000/api/v1/consultas/bulk',
  title = 'Importar Consultas desde TXT/CSV'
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

        // Campos requeridos para consultas
        const requiredFields = [
          'SOLICITUD',
          'EMPRESA_ID',
          'TIPO_ID',
          'TIPO_SOLICITUD',
          'ESTADO_ID',
          'ESTADO',
          'TIPO_INGRESO',
          'NM_OFICINA',
          'FECHA_SOLICITUD',
          'FECHA_ATENCION',
          'DIAS_DIF',
          'EN_PLAZO',
          'EJECUTIVO'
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
        const optionalFields = ['CAUSA_ID', 'CAUSA']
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
            if (valores.length < requiredFields.length) {
              errorCount++
              errores.push({
                id: valores[columnIndices.SOLICITUD] || `Fila ${i}`,
                errores: ['Número insuficiente de columnas']
              })
              continue
            }

            // Construir objeto de registro
            const registro = {}
            
            // Campos requeridos
            registro.solicitud = valores[columnIndices.SOLICITUD]
            registro.empresa_id = valores[columnIndices.EMPRESA_ID]
            registro.tipo_id = valores[columnIndices.TIPO_ID]
            registro.tipo_solicitud = valores[columnIndices.TIPO_SOLICITUD]
            registro.estado_id = valores[columnIndices.ESTADO_ID]
            registro.estado = valores[columnIndices.ESTADO]
            registro.tipo_ingreso = valores[columnIndices.TIPO_INGRESO]
            registro.nm_oficina = valores[columnIndices.NM_OFICINA]
            registro.fecha_solicitud = valores[columnIndices.FECHA_SOLICITUD]
            registro.fecha_atencion = valores[columnIndices.FECHA_ATENCION]
            registro.dias_dif = valores[columnIndices.DIAS_DIF]
            registro.en_plazo = valores[columnIndices.EN_PLAZO]
            registro.ejecutivo = valores[columnIndices.EJECUTIVO]

            // Campos opcionales
            if (columnIndices.CAUSA_ID >= 0) registro.causa_id = valores[columnIndices.CAUSA_ID] || null
            if (columnIndices.CAUSA >= 0) registro.causa = valores[columnIndices.CAUSA] || null

            // Validaciones básicas
            const camposInvalidos = []

            if (!registro.solicitud) camposInvalidos.push('SOLICITUD es requerido')
            if (!registro.empresa_id) camposInvalidos.push('EMPRESA_ID es requerido')
            if (!registro.tipo_id) camposInvalidos.push('TIPO_ID es requerido')
            if (!registro.tipo_solicitud) camposInvalidos.push('TIPO_SOLICITUD es requerido')
            if (!registro.estado_id) camposInvalidos.push('ESTADO_ID es requerido')
            if (!registro.estado) camposInvalidos.push('ESTADO es requerido')
            if (!registro.tipo_ingreso) camposInvalidos.push('TIPO_INGRESO es requerido')
            if (!registro.nm_oficina) camposInvalidos.push('NM_OFICINA es requerido')
            if (!registro.fecha_solicitud) camposInvalidos.push('FECHA_SOLICITUD es requerido')
            if (!registro.fecha_atencion) camposInvalidos.push('FECHA_ATENCION es requerido')
            if (!registro.dias_dif) camposInvalidos.push('DIAS_DIF es requerido')
            if (!registro.en_plazo) camposInvalidos.push('EN_PLAZO es requerido')
            if (!registro.ejecutivo) camposInvalidos.push('EJECUTIVO es requerido')

            if (camposInvalidos.length > 0) {
              errorCount++
              errores.push({
                id: registro.solicitud || `Fila ${i}`,
                errores: camposInvalidos
              })
              continue
            }

            registrosValidos.push({
              ...registro,
              _fila: i
            })
            validCount++

          } catch (err) {
            console.error(`Error procesando fila ${i}:`, err)
            errorCount++
            errores.push({
              id: `Fila ${i}`,
              errores: [err.message]
            })
          }
        }

        // Actualizar estados
        setError(null)
        setSuccess(null)
        setValidationWarnings([])
        setRegistrosConErrores(errores)

        if (onValidationError) {
          onValidationError(errores)
        }

        // Mostrar preview de los primeros registros válidos
        setPreview(registrosValidos.slice(0, 5))

        if (errorCount > 0) {
          setValidationWarnings([
            `⚠️ Se encontraron ${errorCount} registros con errores`,
            `✅ Se encontraron ${validCount} registros válidos`
          ])
        } else {
          setSuccess(`✅ Archivo validado correctamente. Total de registros: ${validCount}`)
        }

      } catch (err) {
        console.error('Error parsing CSV:', err)
        setError(`Error al procesar el archivo: ${err.message}`)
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
    if (!file || preview.length === 0) {
      setError('Por favor cargue un archivo válido primero')
      return
    }

    if (registrosConErrores.length > 0) {
      setError('El archivo contiene registros con errores. Corrija los errores antes de cargar.')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const csv = e.target.result
          const lines = csv.split('\n').filter(line => line.trim())
          
          // Detectar delimitador
          const headerLine = lines[0]
          const delimiter = headerLine.includes(';') ? ';' : ','
          const headers = headerLine.split(delimiter).map(h => h.trim())

          // Mapear índices
          const requiredFields = [
            'SOLICITUD', 'EMPRESA_ID', 'TIPO_ID', 'TIPO_SOLICITUD',
            'ESTADO_ID', 'ESTADO', 'TIPO_INGRESO', 'NM_OFICINA',
            'FECHA_SOLICITUD', 'FECHA_ATENCION', 'DIAS_DIF', 'EN_PLAZO', 'EJECUTIVO'
          ]
          const columnIndices = {}
          requiredFields.forEach(field => {
            columnIndices[field] = headers.indexOf(field)
          })
          const optionalFields = ['CAUSA_ID', 'CAUSA']
          optionalFields.forEach(field => {
            columnIndices[field] = headers.includes(field) ? headers.indexOf(field) : -1
          })

          // Procesar todos los registros válidos
          const registros = []
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim()
            if (!line) continue

            const valores = line.split(delimiter).map(v => v.trim())
            
            if (valores.length < requiredFields.length) continue

            const registro = {
              solicitud: valores[columnIndices.SOLICITUD].toString(),
              empresa_id: parseInt(valores[columnIndices.EMPRESA_ID]) || 0,
              tipo_id: parseInt(valores[columnIndices.TIPO_ID]) || 0,
              tipo_solicitud: valores[columnIndices.TIPO_SOLICITUD].toString(),
              estado_id: parseInt(valores[columnIndices.ESTADO_ID]) || 0,
              estado: valores[columnIndices.ESTADO].toString(),
              tipo_ingreso: valores[columnIndices.TIPO_INGRESO].toString(),
              nm_oficina: valores[columnIndices.NM_OFICINA].toString(),
              fecha_solicitud: valores[columnIndices.FECHA_SOLICITUD].toString().trim(),
              fecha_atencion: valores[columnIndices.FECHA_ATENCION].toString().trim(),
              dias_dif: parseInt(valores[columnIndices.DIAS_DIF]) || 0,
              en_plazo: valores[columnIndices.EN_PLAZO].toString(),
              ejecutivo: valores[columnIndices.EJECUTIVO].toString()
            }

            if (columnIndices.CAUSA_ID >= 0) {
              const causaIdVal = valores[columnIndices.CAUSA_ID]?.trim()
              registro.causa_id = causaIdVal ? parseInt(causaIdVal) : null
            }
            if (columnIndices.CAUSA >= 0) {
              const causaVal = valores[columnIndices.CAUSA]?.trim()
              registro.causa = causaVal && causaVal !== '' ? causaVal.toString() : null
            }

            registros.push(registro)
          }

          // Enviar al backend
          console.log('Datos enviados:', { registros })
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              registros
            })
          })

          const data = await response.json()
          console.log('Respuesta del servidor:', { status: response.status, data })

          if (response.ok) {
            setSuccess(`✅ ${registros.length} consultas cargadas exitosamente`)
            setFile(null)
            setPreview([])
            setError(null)
            if (fileInputRef.current) {
              fileInputRef.current.value = ''
            }
            if (onUploadSuccess) {
              onUploadSuccess(data)
            }
          } else {
            const errorMsg = data.error || data.message || 'Error desconocido'
            console.error('Error detallado:', errorMsg)
            setError(`❌ Error al cargar: ${errorMsg}`)
          }
        } catch (err) {
          console.error('Error uploading:', err)
          setError(`Error al cargar el archivo: ${err.message}`)
        } finally {
          setLoading(false)
        }
      }
      reader.readAsText(file)
    } catch (err) {
      console.error('Error:', err)
      setError(`Error: ${err.message}`)
      setLoading(false)
    }
  }

  return (
    <div className="csv-upload-container">
      <div className="upload-card">
        <h2>{title}</h2>
        
        <div className="upload-input-area">
          <input
            ref={fileInputRef}
            type="file"
            id="csv-input"
            onChange={handleFileChange}
            accept=".csv,.txt"
            className="file-input"
          />
          <label htmlFor="csv-input" className="upload-label">
            <span className="upload-icon">📁</span>
            <span className="upload-text">
              {file ? file.name : 'Haga clic para seleccionar archivo CSV o TXT'}
            </span>
            <span className="upload-hint">o arrastre el archivo aquí</span>
          </label>
        </div>

        {validationWarnings.length > 0 && (
          <div className="warnings-container">
            {validationWarnings.map((warning, idx) => (
              <div key={idx} className="warning-message">{warning}</div>
            ))}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
            {registrosConErrores.length > 0 && (
              <details className="error-details">
                <summary>Ver detalles de errores</summary>
                <div className="errors-list">
                  {registrosConErrores.map((err, idx) => (
                    <div key={idx} className="error-item">
                      <strong>Registro {err.id}:</strong>
                      <ul>
                        {err.errores.map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}

        {success && (
          <div className="success-message">{success}</div>
        )}

        {preview.length > 0 && (
          <div className="preview-section">
            <h3>Vista previa (primeros 5 registros)</h3>
            <div className="preview-table">
              <table>
                <thead>
                  <tr>
                    <th>SOLICITUD</th>
                    <th>EMPRESA</th>
                    <th>TIPO</th>
                    <th>ESTADO</th>
                    <th>F. SOLICITUD</th>
                    <th>EJECUTIVO</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx}>
                      <td>{row.solicitud}</td>
                      <td>{row.empresa_id}</td>
                      <td>{row.tipo_solicitud}</td>
                      <td>{row.estado}</td>
                      <td>{row.fecha_solicitud}</td>
                      <td>{row.ejecutivo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {file && registrosConErrores.length === 0 && preview.length > 0 && (
          <button
            className="btn-upload"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading ? '⏳ Cargando...' : '📤 Cargar Consultas'}
          </button>
        )}
      </div>
    </div>
  )
})

CSVUploadComponentConsultas.displayName = 'CSVUploadComponentConsultas'

export default CSVUploadComponentConsultas
