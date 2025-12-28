from sqlalchemy import Column, Integer, String, DateTime, Date, Float, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class SolicitudConexion(Base):
    __tablename__ = "solicitudes_conexion"
    
    id_emp_sol_pro = Column(String(50), primary_key=True)
    empresa_id = Column(Integer, nullable=False)
    empresa = Column(String(100), nullable=False)
    solicitud = Column(String(50), nullable=False)
    producto = Column(String(100), nullable=True)
    canal = Column(String(50), nullable=True)
    tipo_sol = Column(String(50), nullable=True)
    tipo_requerimiento = Column(String(100), nullable=True)
    puntos_conexion = Column(Integer, nullable=True)
    rut_cliente = Column(String(20), nullable=False)
    nombre_cliente = Column(String(200), nullable=False)
    rut_contacto = Column(String(20), nullable=True)
    nombre_contacto = Column(String(200), nullable=True)
    telefono = Column(String(20), nullable=True)
    correo_electronico_principal = Column(String(150), nullable=True)
    correo_electronico_alterno = Column(String(150), nullable=True)
    direccion = Column(String(300), nullable=True)
    comuna = Column(String(100), nullable=True)
    comuna_sec = Column(String(100), nullable=True)
    densidad = Column(String(50), nullable=True)
    ingreso = Column(Date, nullable=True)
    fecha = Column(Date, nullable=True)
    periodo_ingreso = Column(String(20), nullable=True)
    periodo_cierre = Column(String(20), nullable=True)
    tarifa = Column(String(50), nullable=True)
    pot_ant = Column(Float, nullable=True)
    pot_nueva = Column(Float, nullable=True)
    potencia_total = Column(Float, nullable=True)
    tramo_potencia = Column(String(50), nullable=True)
    reinstalado = Column(String(10), nullable=True)
    categoria = Column(String(50), nullable=True)
    subcategoria = Column(String(100), nullable=True)
    tipo_obra = Column(String(50), nullable=True)
    propiedad_acometida = Column(String(100), nullable=True)
    oficina = Column(String(150), nullable=True)
    usuario = Column(String(200), nullable=True)
    description = Column(Text, nullable=True)
    plazo_maximo_legal = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            "id_emp_sol_pro": self.id_emp_sol_pro,
            "empresa_id": self.empresa_id,
            "empresa": self.empresa,
            "solicitud": self.solicitud,
            "producto": self.producto,
            "canal": self.canal,
            "tipo_sol": self.tipo_sol,
            "tipo_requerimiento": self.tipo_requerimiento,
            "puntos_conexion": self.puntos_conexion,
            "rut_cliente": self.rut_cliente,
            "nombre_cliente": self.nombre_cliente,
            "rut_contacto": self.rut_contacto,
            "nombre_contacto": self.nombre_contacto,
            "telefono": self.telefono,
            "correo_electronico_principal": self.correo_electronico_principal,
            "correo_electronico_alterno": self.correo_electronico_alterno,
            "direccion": self.direccion,
            "comuna": self.comuna,
            "comuna_sec": self.comuna_sec,
            "densidad": self.densidad,
            "ingreso": self.ingreso.isoformat() if self.ingreso else None,
            "fecha": self.fecha.isoformat() if self.fecha else None,
            "periodo_ingreso": self.periodo_ingreso,
            "periodo_cierre": self.periodo_cierre,
            "tarifa": self.tarifa,
            "pot_ant": self.pot_ant,
            "pot_nueva": self.pot_nueva,
            "potencia_total": self.potencia_total,
            "tramo_potencia": self.tramo_potencia,
            "reinstalado": self.reinstalado,
            "categoria": self.categoria,
            "subcategoria": self.subcategoria,
            "tipo_obra": self.tipo_obra,
            "propiedad_acometida": self.propiedad_acometida,
            "oficina": self.oficina,
            "usuario": self.usuario,
            "description": self.description,
            "plazo_maximo_legal": self.plazo_maximo_legal,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
