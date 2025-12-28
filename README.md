# SNT - Sistema de Notificaciones y Trámites

## 📁 Estructura del Proyecto

```
SNT/
├── backend/               # API REST (Python/Flask)
│   ├── app/              # Aplicación principal
│   │   ├── controllers/  # Controladores de rutas
│   │   ├── models/       # Modelos de datos
│   │   ├── services/     # Lógica de negocio
│   │   ├── db/          # Conexión a BD
│   │   ├── routes/      # Rutas API
│   │   └── config.py    # Configuración
│   ├── migrations/       # Scripts SQL
│   ├── requirements.txt  # Dependencias Python
│   ├── run.py           # Punto de entrada
│   └── .gitignore       # Ignorados Git
│
└── frontend/             # Aplicación React + Vite
    ├── src/
    │   ├── components/   # Componentes React
    │   ├── pages/        # Páginas
    │   ├── services/     # Servicios API
    │   ├── styles/       # CSS
    │   ├── utils/        # Funciones auxiliares
    │   ├── hooks/        # Custom hooks
    │   ├── context/      # React Context
    │   ├── routes/       # Rutas de aplicación
    │   ├── App.jsx
    │   └── main.jsx
    ├── public/           # Activos estáticos
    ├── index.html        # HTML principal
    ├── package.json      # Dependencias Node
    ├── GUIA_CARGA_CONSULTAS.md    # Documentación
    ├── FORMAT_SOLICITUDES.md       # Formatos esperados
    └── .gitignore
```

## 🚀 Inicio Rápido

### Backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate
pip install -r requirements.txt
python run.py
```

API disponible en: `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Aplicación disponible en: `http://localhost:5173`

## 📊 Datos de Ejemplo

Los archivos CSV de ejemplo se encuentran en `/frontend/`:
- `ejemplo_consultas.csv` - Ejemplo de consultas
- `ejemplo_solicitudes.csv` - Ejemplo de solicitudes
- `ejemplo_consultas_20.csv` - Ejemplo reducido (20 filas)
- `ejemplo_consultas_150.csv` - Ejemplo extendido (150 filas)

## 📚 Documentación

- **[Guía de Carga de Consultas](frontend/GUIA_CARGA_CONSULTAS.md)** - Cómo cargar datos de consultas
- **[Formato de Solicitudes](frontend/FORMAT_SOLICITUDES.md)** - Estructura esperada para importar solicitudes
- **[Índice de Documentación](frontend/INDICE_DOCUMENTACION.md)** - Referencia de funciones de utilidades
- **[Período Global](frontend/PERÍODO_GLOBAL.md)** - Configuración de períodos

## 🔧 Configuración

### Variables de Entorno Backend

Crear archivo `.env` en `/backend/`:

```env
FLASK_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/snt
SECRET_KEY=your-secret-key
```

### Configuración API

Ver `app/config.py` para configuraciones de base de datos y API.

## 📦 Dependencias Principales

**Backend:**
- Flask - Framework web
- SQLAlchemy - ORM
- PostgreSQL - Base de datos

**Frontend:**
- React 18+ - UI Framework
- Vite - Build tool
- Axios - HTTP client

## ✨ Limpieza de Código

Se han eliminado:
- ❌ Archivos de prueba/debug del backend
- ❌ Archivos de documentación interna redundante
- ❌ Directorios `__pycache__`
- ✅ Mantiene: todos los CSVs de ejemplo y documentación útil

## 📝 Notas

- La aplicación usa un sistema cartesiano real para gráficos
- Sistema de períodos global para consistencia de datos
- API REST bien estructurada con servicios y controladores
