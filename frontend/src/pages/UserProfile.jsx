import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/pages/user-profile.css'

function UserProfile() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [usuario, setUsuario] = useState('')
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    departamento: '',
    rol: 'Administrador',
    ultimoAcceso: ''
  })
  const [editMode, setEditMode] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    passwordActual: '',
    passwordNuevo: '',
    passwordConfirmar: ''
  })
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario')
    if (usuarioGuardado) {
      setUsuario(usuarioGuardado)
      // Cargar datos del perfil desde localStorage (simulado)
      const profileData = localStorage.getItem('userProfile')
      if (profileData) {
        setFormData(JSON.parse(profileData))
      } else {
        setFormData(prev => ({
          ...prev,
          nombre: usuarioGuardado,
          email: `${usuarioGuardado}@snt.cl`,
          ultimoAcceso: new Date().toLocaleString('es-CL')
        }))
      }
    } else {
      navigate('/login')
    }
  }, [navigate])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSaveProfile = () => {
    // Validaciones
    if (!formData.nombre.trim()) {
      setMessage({ type: 'error', text: 'El nombre es requerido' })
      return
    }
    if (!formData.email.trim()) {
      setMessage({ type: 'error', text: 'El email es requerido' })
      return
    }

    // Guardar en localStorage
    localStorage.setItem('userProfile', JSON.stringify(formData))
    setMessage({ type: 'success', text: 'Perfil actualizado correctamente' })
    setEditMode(false)

    setTimeout(() => {
      setMessage({ type: '', text: '' })
    }, 3000)
  }

  const handleChangePassword = () => {
    // Validaciones
    if (!passwordForm.passwordActual) {
      setMessage({ type: 'error', text: 'Ingrese su contraseña actual' })
      return
    }
    if (!passwordForm.passwordNuevo) {
      setMessage({ type: 'error', text: 'Ingrese una nueva contraseña' })
      return
    }
    if (passwordForm.passwordNuevo.length < 6) {
      setMessage({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres' })
      return
    }
    if (passwordForm.passwordNuevo !== passwordForm.passwordConfirmar) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' })
      return
    }

    // Simulación: verificar contraseña actual
    if (passwordForm.passwordActual !== '123') {
      setMessage({ type: 'error', text: 'La contraseña actual es incorrecta' })
      return
    }

    setMessage({ type: 'success', text: 'Contraseña actualizada correctamente' })
    setPasswordForm({ passwordActual: '', passwordNuevo: '', passwordConfirmar: '' })
    setShowPasswordForm(false)

    setTimeout(() => {
      setMessage({ type: '', text: '' })
    }, 3000)
  }

  const handleLogout = () => {
    const confirmLogout = window.confirm('¿Está seguro de que desea cerrar sesión?')
    if (confirmLogout) {
      logout()
      navigate('/login')
    }
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="user-profile-container">
      <div className="profile-header">
        <h1>Mi Perfil</h1>
        <p>Gestiona tu información personal y configuración de cuenta</p>
      </div>

      {message.text && (
        <div className={`message-box ${message.type}`}>
          {message.type === 'success' ? '✓' : '⚠'} {message.text}
        </div>
      )}

      <div className="profile-content">
        {/* Avatar y Información Básica */}
        <div className="profile-card avatar-card">
          <div className="avatar-section">
            <div className="avatar-large">{getInitials(formData.nombre)}</div>
            <div className="avatar-info">
              <h2>{formData.nombre || usuario}</h2>
              <p className="role-badge">{formData.rol}</p>
              <p className="last-access">
                Último acceso: {formData.ultimoAcceso || 'Hoy'}
              </p>
            </div>
          </div>
        </div>

        {/* Información Personal */}
        <div className="profile-card">
          <div className="card-header">
            <h3>Información Personal</h3>
            <button
              className={`btn-edit ${editMode ? 'btn-cancel' : ''}`}
              onClick={() => setEditMode(!editMode)}
            >
              {editMode ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Nombre Completo</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                disabled={!editMode}
                placeholder="Ingrese su nombre completo"
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={!editMode}
                placeholder="Ingrese su email"
              />
            </div>

            <div className="form-group">
              <label>Teléfono</label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleInputChange}
                disabled={!editMode}
                placeholder="Ingrese su teléfono"
              />
            </div>

            <div className="form-group">
              <label>Departamento</label>
              <input
                type="text"
                name="departamento"
                value={formData.departamento}
                onChange={handleInputChange}
                disabled={!editMode}
                placeholder="Ingrese su departamento"
              />
            </div>

            <div className="form-group">
              <label>Rol</label>
              <select
                name="rol"
                value={formData.rol}
                onChange={handleInputChange}
                disabled={true}
              >
                <option>Administrador</option>
                <option>Usuario</option>
                <option>Operador</option>
              </select>
            </div>
          </div>

          {editMode && (
            <div className="form-actions">
              <button className="btn-save" onClick={handleSaveProfile}>
                Guardar Cambios
              </button>
            </div>
          )}
        </div>

        {/* Seguridad */}
        <div className="profile-card">
          <div className="card-header">
            <h3>Seguridad</h3>
          </div>

          <div className="security-section">
            <div className="security-item">
              <div className="security-info">
                <h4>Contraseña</h4>
                <p>Cambiar tu contraseña regularmente te mantiene seguro</p>
              </div>
              <button
                className={`btn-change ${showPasswordForm ? 'active' : ''}`}
                onClick={() => setShowPasswordForm(!showPasswordForm)}
              >
                {showPasswordForm ? 'Cancelar' : 'Cambiar Contraseña'}
              </button>
            </div>

            {showPasswordForm && (
              <div className="password-form">
                <div className="form-group">
                  <label>Contraseña Actual</label>
                  <input
                    type="password"
                    name="passwordActual"
                    value={passwordForm.passwordActual}
                    onChange={handlePasswordChange}
                    placeholder="Ingrese su contraseña actual"
                  />
                </div>

                <div className="form-group">
                  <label>Nueva Contraseña</label>
                  <input
                    type="password"
                    name="passwordNuevo"
                    value={passwordForm.passwordNuevo}
                    onChange={handlePasswordChange}
                    placeholder="Ingrese su nueva contraseña"
                  />
                </div>

                <div className="form-group">
                  <label>Confirmar Nueva Contraseña</label>
                  <input
                    type="password"
                    name="passwordConfirmar"
                    value={passwordForm.passwordConfirmar}
                    onChange={handlePasswordChange}
                    placeholder="Confirme su nueva contraseña"
                  />
                </div>

                <div className="form-actions">
                  <button className="btn-save" onClick={handleChangePassword}>
                    Cambiar Contraseña
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sesión */}
        <div className="profile-card">
          <div className="card-header">
            <h3>Sesión</h3>
          </div>

          <div className="session-section">
            <div className="session-info">
              <h4>Cerrar Sesión</h4>
              <p>Cierra tu sesión para salir de la aplicación</p>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile
