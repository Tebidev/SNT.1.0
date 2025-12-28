from sqlalchemy import Column, BigInteger, Integer, String, Date, ForeignKey
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

class Consulta(Base):
    __tablename__ = "CONSULTAS"
    
    solicitud = Column(BigInteger, primary_key=True, nullable=False, autoincrement=False)
    empresa_id = Column(Integer, nullable=False)
    tipo_id = Column(Integer, nullable=False)
    tipo_solicitud = Column(String(150), nullable=False)
    estado_id = Column(Integer, nullable=False)
    estado = Column(String(50), nullable=False)
    causa_id = Column(Integer, nullable=True)
    causa = Column(String(150), nullable=True)
    tipo_ingreso = Column(String(30), nullable=False)
    nm_oficina = Column(String(150), nullable=False)
    fecha_solicitud = Column(Date, nullable=False)
    fecha_atencion = Column(Date, nullable=False)
    dias_dif = Column(Integer, nullable=False)
    en_plazo = Column(String(2), nullable=False)
    ejecutivo = Column(String(150), nullable=False)

    def to_dict(self):
        return {
            'solicitud': self.solicitud,
            'empresa_id': self.empresa_id,
            'tipo_id': self.tipo_id,
            'tipo_solicitud': self.tipo_solicitud,
            'estado_id': self.estado_id,
            'estado': self.estado,
            'causa_id': self.causa_id,
            'causa': self.causa,
            'tipo_ingreso': self.tipo_ingreso,
            'nm_oficina': self.nm_oficina,
            'fecha_solicitud': str(self.fecha_solicitud),
            'fecha_atencion': str(self.fecha_atencion),
            'dias_dif': self.dias_dif,
            'en_plazo': self.en_plazo,
            'ejecutivo': self.ejecutivo
        }
