from sqlalchemy import Column, Integer, String, DateTime, Date, Float, Boolean, Text, create_engine
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Solicitud521(Base):
    """Modelo para Solicitudes de SPP (Tabla solicitudes_521)"""
    __tablename__ = "solicitudes_521"
    
    # Claves primarias compuestas (SOLICITUD_ID, EMPRESA_ID)
    solicitud_id = Column(String(50), primary_key=True, nullable=False)
    empresa_id = Column(Integer, primary_key=True, nullable=False)
    
    # Información básica
    tipo_id = Column(Integer, nullable=True)
    tipo_solicitud = Column(String(100), nullable=True)
    estado_id = Column(Integer, nullable=True)
    estado = Column(String(100), nullable=True)
    tipo_ingreso = Column(String(100), nullable=True)
    
    # Oficina y ubicación
    nm_oficina = Column(String(150), nullable=True)
    
    # Fechas
    fecha_solicitud = Column(Date, nullable=True)
    fecha_atencion = Column(Date, nullable=True)
    
    # Plazo
    en_plazo = Column(String(10), nullable=True)  # SI o NO
    dias_dif = Column(Integer, nullable=True)
    
    # Causa (opcional)
    causa_id = Column(Integer, nullable=True)
    causa = Column(String(200), nullable=True)
    
    # Ejecutivo (opcional)
    ejecutivo = Column(String(200), nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            "solicitud_id": self.solicitud_id,
            "empresa_id": self.empresa_id,
            "tipo_id": self.tipo_id,
            "tipo_solicitud": self.tipo_solicitud,
            "estado_id": self.estado_id,
            "estado": self.estado,
            "tipo_ingreso": self.tipo_ingreso,
            "nm_oficina": self.nm_oficina,
            "fecha_solicitud": self.fecha_solicitud.isoformat() if self.fecha_solicitud else None,
            "fecha_atencion": self.fecha_atencion.isoformat() if self.fecha_atencion else None,
            "en_plazo": self.en_plazo,
            "dias_dif": self.dias_dif,
            "causa_id": self.causa_id,
            "causa": self.causa,
            "ejecutivo": self.ejecutivo,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }
