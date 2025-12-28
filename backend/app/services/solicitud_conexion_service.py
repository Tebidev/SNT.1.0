from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from app.models.solicitud_conexion import SolicitudConexion, Base
from app.config import Config
from app.db.connection import get_engine

engine = get_engine(Config)
SessionLocal = sessionmaker(bind=engine)

def crear_tabla():
    """Crea la tabla de solicitudes de conexión si no existe"""
    Base.metadata.create_all(engine)
    return {"message": "Tabla de solicitudes de conexión creada exitosamente"}

def obtener_todas_solicitudes_conexion(limit=100, offset=0):
    """Obtiene todas las solicitudes de conexión con paginación"""
    session = SessionLocal()
    try:
        solicitudes = session.query(SolicitudConexion).limit(limit).offset(offset).all()
        total = session.query(SolicitudConexion).count()
        return {
            "data": [s.to_dict() for s in solicitudes],
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

def obtener_solicitud_conexion_por_id(id_emp_sol_pro):
    """Obtiene una solicitud de conexión específica por ID"""
    session = SessionLocal()
    try:
        solicitud = session.query(SolicitudConexion).filter(
            SolicitudConexion.id_emp_sol_pro == id_emp_sol_pro
        ).first()
        
        if solicitud is None:
            return None
        
        return solicitud.to_dict()
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

def crear_solicitud_conexion(datos):
    """Crea una nueva solicitud de conexión"""
    session = SessionLocal()
    try:
        nueva_solicitud = SolicitudConexion(**datos)
        session.add(nueva_solicitud)
        session.commit()
        solicitud_dict = nueva_solicitud.to_dict()
        session.refresh(nueva_solicitud)
        return solicitud_dict
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()

def actualizar_solicitud_conexion(id_emp_sol_pro, datos):
    """Actualiza una solicitud de conexión existente"""
    session = SessionLocal()
    try:
        solicitud = session.query(SolicitudConexion).filter(
            SolicitudConexion.id_emp_sol_pro == id_emp_sol_pro
        ).first()
        
        if solicitud is None:
            return None
        
        for key, value in datos.items():
            if hasattr(solicitud, key):
                setattr(solicitud, key, value)
        
        session.commit()
        return solicitud.to_dict()
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()

def eliminar_solicitud_conexion(id_emp_sol_pro):
    """Elimina una solicitud de conexión"""
    session = SessionLocal()
    try:
        solicitud = session.query(SolicitudConexion).filter(
            SolicitudConexion.id_emp_sol_pro == id_emp_sol_pro
        ).first()
        
        if solicitud is None:
            return None
        
        session.delete(solicitud)
        session.commit()
        return {"message": "Solicitud de conexión eliminada exitosamente"}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()

def obtener_solicitudes_conexion_por_empresa(empresa_id, limit=100, offset=0):
    """Obtiene solicitudes de conexión por empresa"""
    session = SessionLocal()
    try:
        solicitudes = session.query(SolicitudConexion).filter(
            SolicitudConexion.empresa_id == empresa_id
        ).limit(limit).offset(offset).all()
        
        total = session.query(SolicitudConexion).filter(
            SolicitudConexion.empresa_id == empresa_id
        ).count()
        
        return {
            "data": [s.to_dict() for s in solicitudes],
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

def obtener_solicitudes_conexion_por_rut(rut_cliente):
    """Obtiene solicitudes de conexión por RUT del cliente"""
    session = SessionLocal()
    try:
        solicitudes = session.query(SolicitudConexion).filter(
            SolicitudConexion.rut_cliente == rut_cliente
        ).all()
        
        return [s.to_dict() for s in solicitudes]
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

def bulk_insert_solicitudes_conexion(registros):
    """Inserta múltiples solicitudes de conexión de forma masiva"""
    session = SessionLocal()
    try:
        nuevas_solicitudes = []
        for registro in registros:
            nueva_solicitud = SolicitudConexion(**registro)
            nuevas_solicitudes.append(nueva_solicitud)
        
        session.add_all(nuevas_solicitudes)
        session.commit()
        
        return {
            "success": True,
            "message": f"{len(nuevas_solicitudes)} solicitudes de conexión creadas exitosamente",
            "count": len(nuevas_solicitudes)
        }
    except Exception as e:
        session.rollback()
        return {"error": str(e), "success": False}
    finally:
        session.close()
