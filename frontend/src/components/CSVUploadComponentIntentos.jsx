import React, { useState, useImperativeHandle, forwardRef } from 'react'
import '../styles/components/csv-upload.css'

const CSVUploadComponentIntentos = forwardRef(({ onUploadSuccess, onValidationError, empresaActual = null, periodoActual = '' }, ref) => {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [validationWarnings, setValidationWarnings] = useState([])
  const [registrosConErrores, setRegistrosConErrores] = useState([])
  const fileInputRef = React.useRef(null)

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
      console.log('No file selected')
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

    if (!selectedFile.name.endsWith('.csv')) {
      console.log('Archivo no es CSV')
      setError('El archivo debe ser de tipo CSV')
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
          setError('El CSV debe tener al menos encabezado y una fila de datos')
          setPreview([])
          setRegistrosConErrores([])
          if (onValidationError) {
            onValidationError([])
          }
          return
        }

        const headerLine = lines[0]
        const delimiter = headerLine.includes(';') ? ';' : ','
        const headers = headerLine.split(delimiter).map(h => h.trim())

        console.log('Headers encontrados:', headers)

        const idIndex = headers.findIndex(h => h === 'ID_EMP_SOL_PRO')
        const empresaIndex = headers.findIndex(h => h === 'EMPRESA')

        if (idIndex === -1) {
          setError('❌ El CSV no contiene el campo ID_EMP_SOL_PRO')
          setPreview([])
          setRegistrosConErrores([])
          if (onValidationError) {
            onValidationError([])
          }
          return
        }

        let validCount = 0
        const previewData = []
        const errores = []

        for (let i = 1; i < lines.length && i <= 5; i++) {
          const valores = lines[i].split(delimiter).map(v => v.trim())
          const fila = {}
          headers.forEach((header, idx) => {
            fila[header] = valores[idx] || ''
          })
          previewData.push(fila)
          validCount++
        }

        setPreview(previewData)
        setError(null)
        setValidationWarnings([])
        setRegistrosConErrores(errores)
        if (onValidationError) {
          onValidationError(errores)
        }
      } catch (err) {
        console.error('Error al parsear CSV:', err)
        setError('Error al procesar el archivo CSV: ' + err.message)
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
      setError('Por favor selecciona un archivo CSV')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    const formData = new FormData()
    formData.append('file', file)
    if (empresaActual && empresaActual.empresa_id) {
      formData.append('empresa_id', empresaActual.empresa_id)
    }
    if (periodoActual) {
      formData.append('periodo', periodoActual)
    }

    try {
      console.log('Enviando archivo a: http://localhost:5000/api/v1/intentos-conexion/upload')
      const response = await fetch('http://localhost:5000/api/v1/intentos-conexion/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()
      console.log('Respuesta del servidor:', data)

      if (!response.ok) {
        if (data.errors && data.errors.length > 0) {
          const mensajesError = data.errors.map(err => {
            if (typeof err === 'string') return err
            return `Fila ${err.row}: ${err.message || JSON.stringify(err)}`
          })
          setRegistrosConErrores(mensajesError)
          if (onValidationError) {
            onValidationError(mensajesError)
          }
          setError(`Se encontraron ${mensajesError.length} errores. Ver detalles abajo.`)
        } else {
          throw new Error(data.message || `Error ${response.status}: ${response.statusText}`)
        }
      } else {
        setSuccess(`✅ ${data.message || 'Archivo cargado correctamente'}`)
        setFile(null)
        setPreview([])
        setValidationWarnings([])
        setRegistrosConErrores([])
        if (onValidationError) {
          onValidationError([])
        }
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        // Llamar callback de éxito
        if (onUploadSuccess) {
          onUploadSuccess()
        }
      }
    } catch (err) {
      console.error('Error en la carga:', err)
      setError('Error al cargar el archivo: ' + err.message)
      setRegistrosConErrores([])
      if (onValidationError) {
        onValidationError([])
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="csv-upload-container">
      <h2>Cargar CSV - Intentos de Conexión</h2>
      
      <div className="upload-section">
        <div className="file-input-wrapper">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={loading}
            className="file-input"
            id="csv-input-intentos"
          />
          <label htmlFor="csv-input-intentos" className="file-label">
            {file ? `📄 ${file.name}` : '📁 Seleccionar archivo CSV'}
          </label>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="upload-button"
        >
          {loading ? '⏳ Cargando...' : '📤 Cargar CSV'}
        </button>
      </div>

      {preview.length > 0 && (
        <div className="preview-section">
          <h3>Vista previa (primeras {preview.length} filas)</h3>
          <div className="preview-table-container">
            <table className="preview-table">
              <thead>
                <tr>
                  {Object.keys(preview[0]).map(key => (
                    <th key={key}>{key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, idx) => (
                  <tr key={idx}>
                    {Object.values(row).map((val, cidx) => (
                      <td key={cidx}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {validationWarnings.length > 0 && (
        <div className="warnings-section">
          <h3>Advertencias de validación ({validationWarnings.length})</h3>
          <ul>
            {validationWarnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
})

CSVUploadComponentIntentos.displayName = 'CSVUploadComponentIntentos'

export default CSVUploadComponentIntentos
