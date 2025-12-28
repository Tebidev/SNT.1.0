import React from 'react'

function ModalIntento({ isOpen, intento, formData, onClose, onInputChange, onSave }) {
  if (!isOpen || !intento) return null

  const campos = {
    'Identificación': [
      { key: 'ID_EMP_SOL_PRO', label: 'ID Solicitud Producto', type: 'text' },
      { key: 'empresa_id', label: 'Empresa ID', type: 'number' },
      { key: 'EMPRESA', label: 'Empresa', type: 'text' }
    ],
    'Solicitud': [
      { key: 'Solicitud', label: 'Solicitud', type: 'text' },
      { key: 'TipoSolicitud', label: 'Tipo Solicitud', type: 'text' },
      { key: 'Producto', label: 'Producto', type: 'text' }
    ],
    'Información de Orden': [
      { key: 'SolicitudProducto', label: 'Solicitud-Producto', type: 'text' },
      { key: 'nuTOrdenCliente', label: 'N° Orden Cliente', type: 'text' },
      { key: 'Intentos', label: 'Total Intentos', type: 'number' }
    ],
    'Intento 1': [
      { key: 'Fcrea1', label: 'Fecha Creación', type: 'date' },
      { key: 'Fexecu1', label: 'Fecha Ejecución', type: 'date' },
      { key: 'nuTOrdenIntento1_dias', label: 'Días', type: 'number' },
      { key: 'Causal1', label: 'Causal', type: 'text' },
      { key: 'UnidadTrab1', label: 'Unidad Trabajo', type: 'text' },
      { key: 'Contratista1', label: 'Contratista', type: 'text' }
    ],
    'Intento 2': [
      { key: 'Fcrea2', label: 'Fecha Creación', type: 'date' },
      { key: 'Fexecu2', label: 'Fecha Ejecución', type: 'date' },
      { key: 'nuTOrdenIntento2_dias', label: 'Días', type: 'number' },
      { key: 'Causal2', label: 'Causal', type: 'text' },
      { key: 'UnidadTrab2', label: 'Unidad Trabajo', type: 'text' },
      { key: 'Contratista2', label: 'Contratista', type: 'text' }
    ],
    'Intento 3': [
      { key: 'Fcrea3', label: 'Fecha Creación', type: 'date' },
      { key: 'Fexecu3', label: 'Fecha Ejecución', type: 'date' },
      { key: 'nuTOrdenIntento3_dias', label: 'Días', type: 'number' },
      { key: 'Causal3', label: 'Causal', type: 'text' },
      { key: 'UnidadTrab3', label: 'Unidad Trabajo', type: 'text' },
      { key: 'Contratista3', label: 'Contratista', type: 'text' }
    ],
    'Intento 4': [
      { key: 'Fcrea4', label: 'Fecha Creación', type: 'date' },
      { key: 'Fexecu4', label: 'Fecha Ejecución', type: 'date' },
      { key: 'nuTOrdenIntento4_dias', label: 'Días', type: 'number' },
      { key: 'Causal4', label: 'Causal', type: 'text' },
      { key: 'UnidadTrab4', label: 'Unidad Trabajo', type: 'text' },
      { key: 'Contratista4', label: 'Contratista', type: 'text' }
    ],
    'Intento 5': [
      { key: 'Fcrea5', label: 'Fecha Creación', type: 'date' },
      { key: 'Fexecu5', label: 'Fecha Ejecución', type: 'date' },
      { key: 'nuTOrdenIntento5_dias', label: 'Días', type: 'number' },
      { key: 'Causal5', label: 'Causal', type: 'text' },
      { key: 'UnidadTrab5', label: 'Unidad Trabajo', type: 'text' },
      { key: 'Contratista5', label: 'Contratista', type: 'text' }
    ],
    'Resumen y Finanzas': [
      { key: 'PromedioIntentos_dias', label: 'Promedio Días', type: 'number' },
      { key: 'FechaPrimOT', label: 'Fecha Primera OT', type: 'date' },
      { key: 'FechaPago', label: 'Fecha Pago', type: 'date' },
      { key: 'MontoPago', label: 'Monto Pago', type: 'number' },
      { key: 'CuponPago', label: 'Cupón Pago', type: 'text' },
      { key: 'TUltimoIntento', label: 'Tipo Último Intento', type: 'number' }
    ],
    'Administración': [
      { key: 'periodo', label: 'Período', type: 'text' },
      { key: 'fecha_creacion', label: 'Fecha Creación', type: 'text' },
      { key: 'fecha_actualizacion', label: 'Fecha Actualización', type: 'text' }
    ]
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Editar Intento: {intento.Solicitud}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          {Object.entries(campos).map(([groupName, fields]) => (
            <div key={groupName}>
              <h4 className="modal-group-title" style={{ marginTop: '15px', marginBottom: '10px', borderBottom: '2px solid #0066cc', paddingBottom: '5px' }}>{groupName}</h4>
              <div className="modal-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '15px' }}>
                {fields.map((campo) => (
                  <div key={campo.key} className="modal-field">
                    <label htmlFor={campo.key}>{campo.label}</label>
                    <input
                      id={campo.key}
                      type={campo.type}
                      value={formData[campo.key] || ''}
                      onChange={(e) => onInputChange(campo.key, e.target.value)}
                      className="modal-input"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="modal-footer">
          <button className="modal-btn modal-btn-cancel" onClick={onClose}>Cancelar</button>
          <button className="modal-btn modal-btn-save" onClick={onSave}>Guardar</button>
        </div>
      </div>
    </div>
  )
}

export default ModalIntento
