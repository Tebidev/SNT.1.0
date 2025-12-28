from sqlalchemy import Column, Integer, String, DECIMAL, DateTime, ForeignKey, UniqueConstraint, Index
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class IndicadorNtcs(Base):
    __tablename__ = 'indicadores_ntcs'

    indicador_id = Column(Integer, primary_key=True, autoincrement=True)
    empresa_id = Column(Integer, ForeignKey('empresas.empresa_id'), nullable=False)
    periodo_indicador = Column(String(7), nullable=False)  # Formato YYYY-MM
    valor = Column(DECIMAL(10, 4), nullable=False)
    indicador_desc = Column(String(255), nullable=False)
    exigencia_minima = Column(DECIMAL(10, 4), nullable=True)
    exigencia_maxima = Column(DECIMAL(10, 4), nullable=True)
    fecha_indicador = Column(DateTime, nullable=False, default=datetime.now)
    fecha_actualizacion = Column(DateTime, nullable=False, default=datetime.now, onupdate=datetime.now)

    # Constraints
    __table_args__ = (
        UniqueConstraint('empresa_id', 'periodo_indicador', 'indicador_desc', 
                        name='UQ_indicadores_ntcs_empresa_periodo_desc'),
        Index('IX_indicadores_ntcs_empresa_periodo', 'empresa_id', 'periodo_indicador'),
        Index('IX_indicadores_ntcs_fecha', 'fecha_indicador'),
    )

    def to_dict(self):
        return {
            'indicador_id': self.indicador_id,
            'empresa_id': self.empresa_id,
            'periodo_indicador': self.periodo_indicador,
            'valor': float(self.valor) if self.valor else 0,
            'indicador_desc': self.indicador_desc,
            'exigencia_minima': float(self.exigencia_minima) if self.exigencia_minima else None,
            'exigencia_maxima': float(self.exigencia_maxima) if self.exigencia_maxima else None,
            'fecha_indicador': self.fecha_indicador.isoformat() if self.fecha_indicador else None,
            'fecha_actualizacion': self.fecha_actualizacion.isoformat() if self.fecha_actualizacion else None,
        }


def crear_tabla_indicadores_ntcs():
    """Crea la tabla indicadores_ntcs si no existe usando SQL directo"""
    from app.db.connection import get_connection
    
    sql = """
    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[indicadores_ntcs]') AND type in (N'U'))
    BEGIN
        CREATE TABLE indicadores_ntcs (
            indicador_id BIGINT PRIMARY KEY IDENTITY(1,1),
            empresa_id INT NOT NULL,
            periodo_indicador VARCHAR(7) NOT NULL,
            valor DECIMAL(10, 4) NOT NULL,
            indicador_desc VARCHAR(255) NOT NULL,
            exigencia DECIMAL(10, 4),
            fecha_indicador DATETIME NOT NULL DEFAULT GETDATE(),
            fecha_actualizacion DATETIME NOT NULL DEFAULT GETDATE(),
            
            CONSTRAINT FK_indicadores_ntcs_empresa FOREIGN KEY (empresa_id) 
                REFERENCES empresas(empresa_id),
            CONSTRAINT UQ_indicadores_ntcs_empresa_periodo_desc 
                UNIQUE (empresa_id, periodo_indicador, indicador_desc)
        );
        
        CREATE INDEX IX_indicadores_ntcs_empresa_periodo 
            ON indicadores_ntcs(empresa_id, periodo_indicador);
        
        CREATE INDEX IX_indicadores_ntcs_fecha 
            ON indicadores_ntcs(fecha_indicador);
    END
    """
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(sql)
        conn.commit()
        cursor.close()
        conn.close()
        print("✓ Tabla indicadores_ntcs creada exitosamente")
        return {"message": "Tabla indicadores_ntcs creada exitosamente"}
    except Exception as e:
        print(f"Error al crear tabla indicadores_ntcs: {str(e)}")
        return {"error": str(e)}
