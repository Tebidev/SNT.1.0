from sqlalchemy import create_engine, inspect, and_, or_, func
from sqlalchemy.orm import sessionmaker
from app.models.solicitud_521 import Solicitud521, Base
from app.config import Config
from app.db.connection import get_engine
from datetime import datetime, timedelta

engine = get_engine(Config)
SessionLocal = sessionmaker(bind=engine)

def crear_tabla():
    """Crea la tabla de solicitudes_521 en la base de datos"""
    try:
        Base.metadata.create_all(engine, tables=[Solicitud521.__table__])
        return {"status": "success", "message": "Tabla solicitudes_521 creada correctamente"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def obtener_todas_solicitudes(limit=100, offset=0, empresa_id=None, periodo=None):
    """Obtiene todas las solicitudes con paginación y filtros opcionales"""
    session = SessionLocal()
    try:
        query = session.query(Solicitud521)
        
        if empresa_id:
            query = query.filter(Solicitud521.empresa_id == empresa_id)
        
        # Filtro por período si se proporciona (fecha_solicitud dentro del período)
        if periodo:
            # Período formato: YYYY-MM (ej: 2024-01)
            try:
                año, mes = periodo.split('-')
                # Obtener primer y último día del mes
                primer_dia = datetime(int(año), int(mes), 1).date()
                if int(mes) == 12:
                    ultimo_dia = datetime(int(año) + 1, 1, 1).date() - timedelta(days=1)
                else:
                    ultimo_dia = datetime(int(año), int(mes) + 1, 1).date() - timedelta(days=1)
                query = query.filter(
                    and_(
                        Solicitud521.fecha_solicitud >= primer_dia,
                        Solicitud521.fecha_solicitud <= ultimo_dia
                    )
                )
            except:
                pass
        
        total = query.count()
        solicitudes = query.offset(offset).limit(limit).all()
        
        return {
            "status": "success",
            "data": [sol.to_dict() for sol in solicitudes],
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        return {"status": "error", "message": str(e), "data": []}
    finally:
        session.close()

def obtener_solicitud_por_id(solicitud_id, empresa_id):
    """Obtiene una solicitud por su ID compuesto"""
    session = SessionLocal()
    try:
        solicitud = session.query(Solicitud521).filter(
            and_(
                Solicitud521.solicitud_id == solicitud_id,
                Solicitud521.empresa_id == empresa_id
            )
        ).first()
        
        if not solicitud:
            return {"status": "error", "message": "Solicitud no encontrada"}
        
        return {"status": "success", "data": solicitud.to_dict()}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def crear_solicitud(datos):
    """Crea una nueva solicitud"""
    session = SessionLocal()
    try:
        nueva_solicitud = Solicitud521(
            solicitud_id=datos.get('solicitud_id'),
            empresa_id=datos.get('empresa_id'),
            tipo_id=datos.get('tipo_id'),
            tipo_solicitud=datos.get('tipo_solicitud'),
            estado_id=datos.get('estado_id'),
            estado=datos.get('estado'),
            tipo_ingreso=datos.get('tipo_ingreso'),
            nm_oficina=datos.get('nm_oficina'),
            fecha_solicitud=_parse_date(datos.get('fecha_solicitud')),
            fecha_atencion=_parse_date(datos.get('fecha_atencion')),
            en_plazo=datos.get('en_plazo'),
            dias_dif=datos.get('dias_dif'),
            causa_id=datos.get('causa_id'),
            causa=datos.get('causa'),
            ejecutivo=datos.get('ejecutivo')
        )
        
        session.add(nueva_solicitud)
        session.commit()
        
        return {"status": "success", "data": nueva_solicitud.to_dict()}
    except Exception as e:
        session.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def actualizar_solicitud(solicitud_id, empresa_id, datos):
    """Actualiza una solicitud existente"""
    session = SessionLocal()
    try:
        solicitud = session.query(Solicitud521).filter(
            and_(
                Solicitud521.solicitud_id == solicitud_id,
                Solicitud521.empresa_id == empresa_id
            )
        ).first()
        
        if not solicitud:
            return {"status": "error", "message": "Solicitud no encontrada"}
        
        # Actualizar campos
        for campo in ['tipo_id', 'tipo_solicitud', 'estado_id', 'estado', 
                      'tipo_ingreso', 'nm_oficina', 'en_plazo', 'dias_dif',
                      'causa_id', 'causa', 'ejecutivo']:
            if campo in datos:
                setattr(solicitud, campo, datos[campo])
        
        # Actualizar fechas
        if 'fecha_solicitud' in datos:
            solicitud.fecha_solicitud = _parse_date(datos['fecha_solicitud'])
        if 'fecha_atencion' in datos:
            solicitud.fecha_atencion = _parse_date(datos['fecha_atencion'])
        
        solicitud.updated_at = datetime.utcnow()
        session.commit()
        
        return {"status": "success", "data": solicitud.to_dict()}
    except Exception as e:
        session.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def eliminar_solicitud(solicitud_id, empresa_id):
    """Elimina una solicitud"""
    session = SessionLocal()
    try:
        solicitud = session.query(Solicitud521).filter(
            and_(
                Solicitud521.solicitud_id == solicitud_id,
                Solicitud521.empresa_id == empresa_id
            )
        ).first()
        
        if not solicitud:
            return {"status": "error", "message": "Solicitud no encontrada"}
        
        session.delete(solicitud)
        session.commit()
        
        return {"status": "success", "message": "Solicitud eliminada"}
    except Exception as e:
        session.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def obtener_solicitudes_por_empresa(empresa_id, limit=100, offset=0):
    """Obtiene todas las solicitudes de una empresa"""
    session = SessionLocal()
    try:
        solicitudes = session.query(Solicitud521).filter(
            Solicitud521.empresa_id == empresa_id
        ).offset(offset).limit(limit).all()
        
        return {
            "status": "success",
            "data": [sol.to_dict() for sol in solicitudes]
        }
    except Exception as e:
        return {"status": "error", "message": str(e), "data": []}
    finally:
        session.close()

def obtener_solicitudes_por_estado(estado, limit=100, offset=0, empresa_id=None):
    """Obtiene solicitudes filtradas por estado"""
    session = SessionLocal()
    try:
        query = session.query(Solicitud521).filter(
            Solicitud521.estado == estado
        )
        
        if empresa_id:
            query = query.filter(Solicitud521.empresa_id == empresa_id)
        
        solicitudes = query.offset(offset).limit(limit).all()
        
        return {
            "status": "success",
            "data": [sol.to_dict() for sol in solicitudes]
        }
    except Exception as e:
        return {"status": "error", "message": str(e), "data": []}
    finally:
        session.close()

def bulk_insert_solicitudes(solicitudes_data):
    """Inserta múltiples solicitudes en una operación"""
    session = SessionLocal()
    try:
        nuevas_solicitudes = []
        
        for datos in solicitudes_data:
            nueva_solicitud = Solicitud521(
                solicitud_id=datos.get('solicitud_id'),
                empresa_id=datos.get('empresa_id'),
                tipo_id=datos.get('tipo_id'),
                tipo_solicitud=datos.get('tipo_solicitud'),
                estado_id=datos.get('estado_id'),
                estado=datos.get('estado'),
                tipo_ingreso=datos.get('tipo_ingreso'),
                nm_oficina=datos.get('nm_oficina'),
                fecha_solicitud=_parse_date(datos.get('fecha_solicitud')),
                fecha_atencion=_parse_date(datos.get('fecha_atencion')),
                en_plazo=datos.get('en_plazo'),
                dias_dif=datos.get('dias_dif'),
                causa_id=datos.get('causa_id'),
                causa=datos.get('causa'),
                ejecutivo=datos.get('ejecutivo')
            )
            nuevas_solicitudes.append(nueva_solicitud)
        
        session.add_all(nuevas_solicitudes)
        session.commit()
        
        return {
            "status": "success",
            "message": f"{len(nuevas_solicitudes)} solicitudes insertadas correctamente"
        }
    except Exception as e:
        session.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def obtener_kpis(empresa_id=None, periodo=None):
    """Obtiene KPIs de solicitudes"""
    session = SessionLocal()
    try:
        query = session.query(Solicitud521)
        
        if empresa_id:
            query = query.filter(Solicitud521.empresa_id == empresa_id)
        
        # Filtro por período
        if periodo:
            try:
                año, mes = periodo.split('-')
                primer_dia = datetime(int(año), int(mes), 1).date()
                if int(mes) == 12:
                    ultimo_dia = datetime(int(año) + 1, 1, 1).date() - timedelta(days=1)
                else:
                    ultimo_dia = datetime(int(año), int(mes) + 1, 1).date() - timedelta(days=1)
                query = query.filter(
                    and_(
                        Solicitud521.fecha_solicitud >= primer_dia,
                        Solicitud521.fecha_solicitud <= ultimo_dia
                    )
                )
            except:
                pass
        
        total = query.count()
        
        # Agrupar por estado
        por_estado = {}
        for estado, cantidad in session.query(
            Solicitud521.estado, 
            func.count(Solicitud521.solicitud_id)
        ).filter(Solicitud521.estado.isnot(None)).group_by(Solicitud521.estado).all():
            por_estado[estado] = cantidad
        
        # Agrupar por empresa
        por_empresa = {}
        for empresa_id_val, cantidad in session.query(
            Solicitud521.empresa_id,
            func.count(Solicitud521.solicitud_id)
        ).group_by(Solicitud521.empresa_id).all():
            por_empresa[f"Empresa-{empresa_id_val}"] = cantidad
        
        # Agrupar por tipo de solicitud
        por_tipo = {}
        for tipo, cantidad in session.query(
            Solicitud521.tipo_solicitud,
            func.count(Solicitud521.solicitud_id)
        ).filter(Solicitud521.tipo_solicitud.isnot(None)).group_by(Solicitud521.tipo_solicitud).all():
            por_tipo[tipo] = cantidad
        
        # Agrupar por tipo de ingreso
        por_tipo_ingreso = {}
        for tipo_ing, cantidad in session.query(
            Solicitud521.tipo_ingreso,
            func.count(Solicitud521.solicitud_id)
        ).filter(Solicitud521.tipo_ingreso.isnot(None)).group_by(Solicitud521.tipo_ingreso).all():
            por_tipo_ingreso[tipo_ing] = cantidad
        
        # En plazo
        en_plazo_count = session.query(func.count(Solicitud521.solicitud_id)).filter(
            Solicitud521.en_plazo == 'SI'
        ).scalar() or 0
        fuera_plazo_count = session.query(func.count(Solicitud521.solicitud_id)).filter(
            Solicitud521.en_plazo == 'NO'
        ).scalar() or 0
        
        # Promedio de días
        promedio_dias = session.query(func.avg(Solicitud521.dias_dif)).scalar() or 0
        
        return {
            "status": "success",
            "total_solicitudes": total,
            "por_estado": por_estado,
            "por_empresa": por_empresa,
            "por_tipo_solicitud": por_tipo,
            "por_tipo_ingreso": por_tipo_ingreso,
            "en_plazo": {"SI": en_plazo_count, "NO": fuera_plazo_count},
            "promedio_dias": round(promedio_dias, 1) if promedio_dias else 0,
            "tasa_cumplimiento": round((en_plazo_count / total * 100) if total > 0 else 0, 1)
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
            "total_solicitudes": 0,
            "por_estado": {},
            "por_empresa": {},
            "por_tipo_solicitud": {},
            "por_tipo_ingreso": {},
            "en_plazo": {"SI": 0, "NO": 0},
            "promedio_dias": 0,
            "tasa_cumplimiento": 0
        }
    finally:
        session.close()

def eliminar_todas_por_empresa_periodo(empresa_id, periodo):
    """Elimina todas las solicitudes de una empresa en un período específico"""
    session = SessionLocal()
    try:
        query = session.query(Solicitud521).filter(
            Solicitud521.empresa_id == empresa_id
        )
        
        if periodo:
            try:
                año, mes = periodo.split('-')
                primer_dia = datetime(int(año), int(mes), 1).date()
                if int(mes) == 12:
                    ultimo_dia = datetime(int(año) + 1, 1, 1).date() - timedelta(days=1)
                else:
                    ultimo_dia = datetime(int(año), int(mes) + 1, 1).date() - timedelta(days=1)
                query = query.filter(
                    and_(
                        Solicitud521.fecha_solicitud >= primer_dia,
                        Solicitud521.fecha_solicitud <= ultimo_dia
                    )
                )
            except:
                pass
        
        cantidad = query.count()
        query.delete()
        session.commit()
        
        return {
            "status": "success",
            "message": f"{cantidad} solicitudes eliminadas correctamente"
        }
    except Exception as e:
        session.rollback()
        return {"status": "error", "message": str(e)}
    finally:
        session.close()

def _parse_date(date_value):
    """Convierte una fecha de string a objeto Date"""
    if not date_value:
        return None
    
    if isinstance(date_value, str):
        # Intentar varios formatos
        formatos = ['%Y-%m-%d', '%d-%m-%Y', '%d/%m/%Y']
        for fmt in formatos:
            try:
                return datetime.strptime(date_value, fmt).date()
            except:
                continue
        return None
    
    return date_value

