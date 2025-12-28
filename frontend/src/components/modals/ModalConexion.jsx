import React from 'react'

function ModalConexion({ isOpen, conexion, formData, onClose, onInputChange, onSave }) {
  if (!isOpen || !conexion) return null

  const columnsDefinition = {
    'Identificación': [
      { key: 'id_emp_sol_pro', label: 'ID Solicitud Producto', type: 'text' },
      { key: 'empresa_id', label: 'Empresa ID', type: 'number' },
      { key: 'empresa', label: 'Empresa', type: 'text' },
      { key: 'registro', label: 'Registro', type: 'text' }
    ],
    'Información del Cliente': [
      { key: 'rut', label: 'RUT', type: 'text' },
      { key: 'nombre', label: 'Nombre', type: 'text' },
      { key: 'contacto', label: 'Contacto', type: 'text' },
      { key: 'n_cliente', label: 'N° Cliente', type: 'text' }
    ],
    'Ubicación': [
      { key: 'direccion', label: 'Dirección', type: 'text' },
      { key: 'comuna', label: 'Comuna', type: 'text' },
      { key: 'comuna_cut', label: 'Comuna CUT', type: 'text' },
      { key: 'densidad', label: 'Densidad', type: 'text' }
    ],
    'Información Técnica': [
      { key: 'potencia', label: 'Potencia', type: 'number' },
      { key: 'tramo_potencia', label: 'Tramo Potencia', type: 'text' },
      { key: 'tarifa', label: 'Tarifa', type: 'text' },
      { key: 'nivel_tension', label: 'Nivel Tensión', type: 'text' },
      { key: 'fases', label: 'Fases', type: 'text' },
      { key: 'puntos_conectados', label: 'Puntos Conectados', type: 'number' },
      { key: 'tipo_obra', label: 'Tipo Obra', type: 'text' },
      { key: 'propiedad_acometida', label: 'Propiedad Acometida', type: 'text' }
    ],
    'Requerimiento': [
      { key: 'canal', label: 'Canal', type: 'text' },
      { key: 'tipo_requerimientos', label: 'Tipo Requerimiento', type: 'text' },
      { key: 'uso', label: 'Uso', type: 'text' },
      { key: 'solicitud_requirente', label: 'Solicitud Requirente', type: 'text' },
      { key: 'respuesta_solicitud', label: 'Respuesta Solicitud', type: 'text' }
    ],
    'Factibilidad': [
      { key: 'dias_factibilidad', label: 'Días Factibilidad', type: 'number' },
      { key: 'n_factibilidad', label: 'N° Factibilidad', type: 'text' },
      { key: 'requiere_estudio_proyecto', label: 'Requiere Estudio Proyecto', type: 'text' },
      { key: 'obs_factibilidad', label: 'Observación Factibilidad', type: 'text' }
    ],
    'Estudio de Proyecto': [
      { key: 'fecha_inicio_estudio', label: 'Fecha Inicio Estudio', type: 'date' },
      { key: 'fecha_entrega_estudio', label: 'Fecha Entrega Estudio', type: 'date' },
      { key: 'dias_estudio', label: 'Días Estudio', type: 'number' },
      { key: 'requiere_visita', label: 'Requiere Visita', type: 'text' },
      { key: 'fecha_visita_terreno', label: 'Fecha Visita Terreno', type: 'date' },
      { key: 'obs_estudio_proyecto', label: 'Observación Estudio Proyecto', type: 'text' }
    ],
    'Antecedentes': [
      { key: 'requiere_antecedentes', label: 'Requiere Antecedentes', type: 'text' },
      { key: 'fecha_solicitud_antecedentes', label: 'Fecha Solicitud Antecedentes', type: 'date' },
      { key: 'dias_antecedentes', label: 'Días Antecedentes', type: 'number' },
      { key: 'fecha_presentacion_antecedentes', label: 'Fecha Presentación', type: 'date' }
    ],
    'Obras y Permisos': [
      { key: 'requiere_obras_adicionales', label: 'Requiere Obras Adicionales', type: 'text' },
      { key: 'requiere_permisos_terceros', label: 'Requiere Permisos Terceros', type: 'text' }
    ],
    'Fechas de Conexión': [
      { key: 'fecha_solicitud_conexion', label: 'Fecha Solicitud Conexión', type: 'date' },
      { key: 'fecha_primera_visita', label: 'Fecha Primera Visita', type: 'date' },
      { key: 'fecha_conexion', label: 'Fecha Conexión', type: 'date' },
      { key: 'dias_conexion', label: 'Días Conexión', type: 'number' }
    ],
    'Administración': [
      { key: 'plazo_maximo', label: 'Plazo Máximo', type: 'number' },
      { key: 'cumple', label: 'Cumple', type: 'text' },
      { key: 'intentos', label: 'Intentos', type: 'number' },
      { key: 'periodo_ingreso', label: 'Período Ingreso', type: 'text' },
      { key: 'periodo_cierre', label: 'Período Cierre', type: 'text' },
      { key: 'subcategoria', label: 'Subcategoría', type: 'text' }
    ],
    'Observaciones': [
      { key: 'observacion', label: 'Observación', type: 'text' }
    ],
    'Sistema': [
      { key: 'created_at', label: 'Creado', type: 'text' },
      { key: 'updated_at', label: 'Actualizado', type: 'text' }
    ]
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Editar Conexión: {conexion.registro}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          {Object.entries(columnsDefinition).map(([groupName, fields]) => (
            <div key={groupName}>
              <h4 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: '#0066cc', borderBottom: '2px solid #0066cc', paddingBottom: '0.5rem' }}>
                {groupName}
              </h4>
              <div className="modal-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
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

export default ModalConexion
