import React from 'react'

function ModalSolicitud({ isOpen, solicitud, formData, onClose, onInputChange, onSave }) {
  if (!isOpen || !solicitud) return null

  const campos = {
    'Identificación': [
      { key: 'id_emp_sol_pro', label: 'ID Solicitud Producto', type: 'text' },
      { key: 'empresa_id', label: 'Empresa ID', type: 'number' },
      { key: 'empresa', label: 'Empresa', type: 'text' }
    ],
    'Solicitud': [
      { key: 'solicitud', label: 'Solicitud', type: 'text' },
      { key: 'producto', label: 'Producto', type: 'text' },
      { key: 'tipo_sol', label: 'Tipo Solicitud', type: 'text' }
    ],
    'Información del Cliente': [
      { key: 'rut_cliente', label: 'RUT Cliente', type: 'text' },
      { key: 'nombre_cliente', label: 'Nombre Cliente', type: 'text' },
      { key: 'rut_contacto', label: 'RUT Contacto', type: 'text' },
      { key: 'nombre_contacto', label: 'Nombre Contacto', type: 'text' },
      { key: 'telefono', label: 'Teléfono', type: 'text' },
      { key: 'correo_electronico_principal', label: 'Correo Principal', type: 'email' },
      { key: 'correo_electronico_alterno', label: 'Correo Alterno', type: 'email' }
    ],
    'Ubicación': [
      { key: 'direccion', label: 'Dirección', type: 'text' },
      { key: 'comuna', label: 'Comuna', type: 'text' },
      { key: 'comuna_sec', label: 'Comuna Secundaria', type: 'text' },
      { key: 'densidad', label: 'Densidad', type: 'text' }
    ],
    'Fechas y Períodos': [
      { key: 'ingreso', label: 'Ingreso', type: 'date' },
      { key: 'fecha', label: 'Fecha', type: 'date' },
      { key: 'periodo_ingreso', label: 'Período Ingreso', type: 'text' },
      { key: 'periodo_cierre', label: 'Período Cierre', type: 'text' }
    ],
    'Especificaciones Técnicas': [
      { key: 'tarifa', label: 'Tarifa', type: 'text' },
      { key: 'pot_ant', label: 'Potencia Anterior', type: 'number' },
      { key: 'pot_nueva', label: 'Potencia Nueva', type: 'number' },
      { key: 'potencia_total', label: 'Potencia Total', type: 'number' },
      { key: 'tramo_potencia', label: 'Tramo Potencia', type: 'text' },
      { key: 'reinstalado', label: 'Reinstalado', type: 'text' },
      { key: 'categoria', label: 'Categoría', type: 'text' },
      { key: 'subcategoria', label: 'Subcategoría', type: 'text' },
      { key: 'tipo_obra', label: 'Tipo Obra', type: 'text' },
      { key: 'propiedad_acometida', label: 'Propiedad Acometida', type: 'text' },
      { key: 'puntos_conexion', label: 'Puntos Conexión', type: 'number' }
    ],
    'Requerimientos': [
      { key: 'canal', label: 'Canal', type: 'text' },
      { key: 'tipo_requerimiento', label: 'Tipo Requerimiento', type: 'text' }
    ],
    'Administración': [
      { key: 'oficina', label: 'Oficina', type: 'text' },
      { key: 'usuario', label: 'Usuario', type: 'text' },
      { key: 'description', label: 'Descripción', type: 'text' },
      { key: 'plazo_maximo_legal', label: 'Plazo Máximo Legal', type: 'number' }
    ]
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Editar Solicitud: {solicitud.solicitud}</h3>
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

export default ModalSolicitud
