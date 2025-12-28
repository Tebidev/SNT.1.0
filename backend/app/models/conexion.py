from sqlalchemy import Column, Integer, String, DateTime, Date, Float, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Conexion(Base):
    __tablename__ = "conexiones"
    
    # Campos de identificación
    id_emp_sol_pro = Column(String(50), primary_key=True)
    EMPRESA = Column(String(100), nullable=False)
    
    # Campos básicos desde solicitudes
    REGISTRO = Column(String(50), nullable=False)
    CANAL = Column(String(50), nullable=True)
    RUT = Column(String(20), nullable=False)
    NOMBRE = Column(String(200), nullable=False)
    CONTACTO = Column(String(300), nullable=True)
    DIRECCION = Column(String(300), nullable=True)
    COMUNA = Column(String(100), nullable=True)
    COMUNA_CUT = Column(String(100), nullable=True)
    POTENCIA = Column(Float, nullable=True)
    TARIFA = Column(String(50), nullable=True)
    NIVEL_DE_TENSION = Column(String(50), nullable=True)
    FASES = Column(String(50), nullable=True)
    N_DE_CLIENTE = Column(String(100), nullable=True)
    PUNTOS_CONECTADOS = Column(Integer, nullable=True)
    TIPO_DE_REQUERIMIENTOS = Column(String(100), nullable=True)
    USO = Column(String(50), nullable=True)
    
    # Campos de factibilidad
    SOLICITUD_DEL_REQUIRENTE = Column(Text, nullable=True)
    RESPUESTA_A_SOLICITUD_DEL_REQUIRENTE = Column(Text, nullable=True)
    DIAS_FACTIBILIDAD = Column(Integer, nullable=True)
    N_DE_FACTIBILIDAD = Column(String(50), nullable=True)
    REQUIERE_ESTUDIO_DE_PROYECTO = Column(Boolean, nullable=True)
    OBSERVACION_FACTIBILIDAD = Column(Text, nullable=True)
    FECHA_INICIO_ESTUDIO_DE_PROYECTO = Column(Date, nullable=True)
    ENTREGA_ESTUDIO_DE_PROYECTO = Column(Date, nullable=True)
    DIAS_ESTUDIO_DE_PROYECTO = Column(Integer, nullable=True)
    REQUIERE_VISITA = Column(Boolean, nullable=True)
    FECHA_VISITA_TERRENO = Column(Date, nullable=True)
    OBSERVACION_ESTUDIO_PROYECTO = Column(Text, nullable=True)
    
    # Campos de solicitud de conexión
    FECHA_SOLICITUD_DE_CONEXION = Column(Date, nullable=True)
    REQUIERE_ANTECEDENTES = Column(Boolean, nullable=True)
    FECHA_SOLICITUD_ANTECEDENTES = Column(Date, nullable=True)
    DIAS_REQUIERE_ANTECEDENTES = Column(Integer, nullable=True)
    FECHA_PRESENTACION_ANTECEDENTES = Column(Date, nullable=True)
    REQUIERE_OBRAS_ADICIONALES = Column(Boolean, nullable=True)
    REQUIERE_PERMISOS_DE_TERCEROS = Column(Boolean, nullable=True)
    FECHA_PRIMERA_VISITA = Column(Date, nullable=True)
    FECHA_CONEXION = Column(Date, nullable=True)
    DIAS_DE_CONEXION = Column(Integer, nullable=True)
    OBSERVACION = Column(Text, nullable=True)
    
    # Campos de gestión
    PLAZO_MAXIMO = Column(Integer, nullable=True)
    CUMPLE = Column(Boolean, nullable=True)
    PROPIEDAD_ACOMETIDA = Column(String(100), nullable=True)
    PERIODO_CIERRE = Column(String(20), nullable=True)
    PERIODO_INGRESO = Column(String(20), nullable=True)
    INTENTOS = Column(Integer, nullable=True)
    TRAMO_POTENCIA = Column(String(50), nullable=True)
    TIPO_OBRA = Column(String(100), nullable=True)
    DENSIDAD = Column(String(50), nullable=True)
    SUBCATEGORIA = Column(String(100), nullable=True)
    
    # Campos de auditoría
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            "id_emp_sol_pro": self.id_emp_sol_pro,
            "EMPRESA": self.EMPRESA,
            "REGISTRO": self.REGISTRO,
            "CANAL": self.CANAL,
            "RUT": self.RUT,
            "NOMBRE": self.NOMBRE,
            "CONTACTO": self.CONTACTO,
            "DIRECCION": self.DIRECCION,
            "COMUNA": self.COMUNA,
            "COMUNA_CUT": self.COMUNA_CUT,
            "POTENCIA": self.POTENCIA,
            "TARIFA": self.TARIFA,
            "NIVEL_DE_TENSION": self.NIVEL_DE_TENSION,
            "FASES": self.FASES,
            "N_DE_CLIENTE": self.N_DE_CLIENTE,
            "PUNTOS_CONECTADOS": self.PUNTOS_CONECTADOS,
            "TIPO_DE_REQUERIMIENTOS": self.TIPO_DE_REQUERIMIENTOS,
            "USO": self.USO,
            "SOLICITUD_DEL_REQUIRENTE": self.SOLICITUD_DEL_REQUIRENTE,
            "RESPUESTA_A_SOLICITUD_DEL_REQUIRENTE": self.RESPUESTA_A_SOLICITUD_DEL_REQUIRENTE,
            "DIAS_FACTIBILIDAD": self.DIAS_FACTIBILIDAD,
            "N_DE_FACTIBILIDAD": self.N_DE_FACTIBILIDAD,
            "REQUIERE_ESTUDIO_DE_PROYECTO": self.REQUIERE_ESTUDIO_DE_PROYECTO,
            "OBSERVACION_FACTIBILIDAD": self.OBSERVACION_FACTIBILIDAD,
            "FECHA_INICIO_ESTUDIO_DE_PROYECTO": self.FECHA_INICIO_ESTUDIO_DE_PROYECTO.isoformat() if self.FECHA_INICIO_ESTUDIO_DE_PROYECTO else None,
            "ENTREGA_ESTUDIO_DE_PROYECTO": self.ENTREGA_ESTUDIO_DE_PROYECTO.isoformat() if self.ENTREGA_ESTUDIO_DE_PROYECTO else None,
            "DIAS_ESTUDIO_DE_PROYECTO": self.DIAS_ESTUDIO_DE_PROYECTO,
            "REQUIERE_VISITA": self.REQUIERE_VISITA,
            "FECHA_VISITA_TERRENO": self.FECHA_VISITA_TERRENO.isoformat() if self.FECHA_VISITA_TERRENO else None,
            "OBSERVACION_ESTUDIO_PROYECTO": self.OBSERVACION_ESTUDIO_PROYECTO,
            "FECHA_SOLICITUD_DE_CONEXION": self.FECHA_SOLICITUD_DE_CONEXION.isoformat() if self.FECHA_SOLICITUD_DE_CONEXION else None,
            "REQUIERE_ANTECEDENTES": self.REQUIERE_ANTECEDENTES,
            "FECHA_SOLICITUD_ANTECEDENTES": self.FECHA_SOLICITUD_ANTECEDENTES.isoformat() if self.FECHA_SOLICITUD_ANTECEDENTES else None,
            "DIAS_REQUIERE_ANTECEDENTES": self.DIAS_REQUIERE_ANTECEDENTES,
            "FECHA_PRESENTACION_ANTECEDENTES": self.FECHA_PRESENTACION_ANTECEDENTES.isoformat() if self.FECHA_PRESENTACION_ANTECEDENTES else None,
            "REQUIERE_OBRAS_ADICIONALES": self.REQUIERE_OBRAS_ADICIONALES,
            "REQUIERE_PERMISOS_DE_TERCEROS": self.REQUIERE_PERMISOS_DE_TERCEROS,
            "FECHA_PRIMERA_VISITA": self.FECHA_PRIMERA_VISITA.isoformat() if self.FECHA_PRIMERA_VISITA else None,
            "FECHA_CONEXION": self.FECHA_CONEXION.isoformat() if self.FECHA_CONEXION else None,
            "DIAS_DE_CONEXION": self.DIAS_DE_CONEXION,
            "OBSERVACION": self.OBSERVACION,
            "PLAZO_MAXIMO": self.PLAZO_MAXIMO,
            "CUMPLE": self.CUMPLE,
            "PROPIEDAD_ACOMETIDA": self.PROPIEDAD_ACOMETIDA,
            "PERIODO_CIERRE": self.PERIODO_CIERRE,
            "PERIODO_INGRESO": self.PERIODO_INGRESO,
            "INTENTOS": self.INTENTOS,
            "TRAMO_POTENCIA": self.TRAMO_POTENCIA,
            "TIPO_OBRA": self.TIPO_OBRA,
            "DENSIDAD": self.DENSIDAD,
            "SUBCATEGORIA": self.SUBCATEGORIA,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
