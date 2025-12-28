from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from app.models.consulta import Consulta, Base
from app.config import Config
from app.db.connection import get_engine
from datetime import datetime, timedelta
from datetime import date as date_type

engine = get_engine(Config)
SessionLocal = sessionmaker(bind=engine)

def crear_tabla():
    """Crea la tabla de consultas si no existe"""
    Base.metadata.create_all(engine)
    return {"message": "Tabla de consultas creada exitosamente"}

def obtener_todas_consultas(limit=100, offset=0, empresa_id=None, periodo=None):
    """Obtiene todas las consultas con paginación y filtros
    
    Parámetros:
    - limit: número de registros por página
    - offset: registro inicial
    - empresa_id: filtrar por empresa
    - periodo: filtrar por período (formato YYYY-MM)
    """
    session = SessionLocal()
    try:
        query = session.query(Consulta)
        
        print(f"Filtros: empresa_id={empresa_id}, periodo={periodo}")
        
        if empresa_id:
            query = query.filter(Consulta.empresa_id == empresa_id)
            print(f"Filtro empresa_id aplicado: {empresa_id}")
        
        if periodo:
            # Filtrar por periodo (YYYY-MM) comparando con fecha_solicitud
            # Convertir periodo a rango de fechas
            try:
                partes = str(periodo).split('-')
                if len(partes) == 2:
                    año = int(partes[0])
                    mes = int(partes[1])
                    
                    # Primer día del mes
                    fecha_inicio = datetime(año, mes, 1).date()
                    
                    # Último día del mes
                    if mes == 12:
                        fecha_fin = datetime(año + 1, 1, 1).date()
                    else:
                        fecha_fin = datetime(año, mes + 1, 1).date()
                    fecha_fin = fecha_fin - timedelta(days=1)
                    
                    print(f"Periodo {periodo} convertido a rango: {fecha_inicio} a {fecha_fin}")
                    
                    query = query.filter(Consulta.fecha_solicitud >= fecha_inicio)
                    query = query.filter(Consulta.fecha_solicitud <= fecha_fin)
                    print(f"Filtro periodo aplicado")
            except Exception as e:
                print(f"Error al procesar periodo: {e}")
        
        # Contar total ANTES del limit/offset
        total = query.count()
        print(f"Total de registros después de filtros: {total}")
        
        # SQL Server requiere ORDER BY cuando se usa OFFSET o LIMIT
        query = query.order_by(Consulta.solicitud)
        
        consultas = query.limit(limit).offset(offset).all()
        print(f"Registros retornados: {len(consultas)}")
        
        return {
            "data": [c.to_dict() for c in consultas],
            "total": total,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        print(f"Error en obtener_todas_consultas: {e}")
        import traceback
        traceback.print_exc()
        return {"error": str(e)}
    finally:
        session.close()

def obtener_consulta_por_id(solicitud_id):
    """Obtiene una consulta específica por ID"""
    session = SessionLocal()
    try:
        consulta = session.query(Consulta).filter(Consulta.solicitud == solicitud_id).first()
        if consulta:
            return {"data": consulta.to_dict()}
        return {"error": "Consulta no encontrada"}
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()

def crear_consulta(data):
    """Crea una nueva consulta"""
    session = SessionLocal()
    try:
        consulta = Consulta(
            solicitud=data['solicitud'],
            empresa_id=data['empresa_id'],
            tipo_id=data['tipo_id'],
            tipo_solicitud=data['tipo_solicitud'],
            estado_id=data['estado_id'],
            estado=data['estado'],
            causa_id=data.get('causa_id'),
            causa=data.get('causa'),
            tipo_ingreso=data['tipo_ingreso'],
            nm_oficina=data['nm_oficina'],
            fecha_solicitud=data['fecha_solicitud'],
            fecha_atencion=data['fecha_atencion'],
            dias_dif=data['dias_dif'],
            en_plazo=data['en_plazo'],
            ejecutivo=data['ejecutivo']
        )
        session.add(consulta)
        session.commit()
        return {"data": consulta.to_dict()}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()

def crear_consultas_bulk(registros):
    """Crea múltiples consultas en una sola operación
    
    El período se calcula automáticamente desde fecha_solicitud (formato: YYYY-MM)
    El empresa_id viene de cada registro del CSV
    """
    # Primero asegurarse de que la tabla existe
    try:
        Base.metadata.create_all(engine)
    except Exception as e:
        print(f"Error al crear tabla: {e}")
    
    session = SessionLocal()
    try:
        consultas = []
        for idx, data in enumerate(registros):
            try:
                # Convertir y validar tipos de datos
                solicitud_val = int(data['solicitud']) if data.get('solicitud') else None
                empresa_id_val = int(data['empresa_id']) if data.get('empresa_id') else None
                tipo_id_val = int(data['tipo_id']) if data.get('tipo_id') else None
                estado_id_val = int(data['estado_id']) if data.get('estado_id') else None
                dias_dif_val = int(data['dias_dif']) if data.get('dias_dif') else 0
                causa_id_val = int(data.get('causa_id')) if data.get('causa_id') else None
                
                # Convertir fechas (pueden venir en formato string YYYY-MM-DD)
                fecha_solicitud_str = str(data.get('fecha_solicitud', '')).strip()
                fecha_atencion_str = str(data.get('fecha_atencion', '')).strip()
                
                try:
                    fecha_solicitud_val = datetime.strptime(fecha_solicitud_str, '%Y-%m-%d').date() if fecha_solicitud_str else None
                except:
                    fecha_solicitud_val = None
                    
                try:
                    fecha_atencion_val = datetime.strptime(fecha_atencion_str, '%Y-%m-%d').date() if fecha_atencion_str else None
                except:
                    fecha_atencion_val = None
                
                if not all([solicitud_val, empresa_id_val, tipo_id_val, estado_id_val]):
                    raise ValueError(f"Campos requeridos faltantes: solicitud={solicitud_val}, empresa_id={empresa_id_val}, tipo_id={tipo_id_val}, estado_id={estado_id_val}")
                
                if not fecha_solicitud_val or not fecha_atencion_val:
                    raise ValueError(f"Fechas inválidas. Formato esperado: YYYY-MM-DD. Recibido: solicitud='{fecha_solicitud_str}', atencion='{fecha_atencion_str}'")
                
                # Calcular período (YYYY-MM) desde fecha_solicitud
                periodo = fecha_solicitud_val.strftime('%Y-%m')
                
                consulta = Consulta(
                    solicitud=solicitud_val,
                    empresa_id=empresa_id_val,
                    tipo_id=tipo_id_val,
                    tipo_solicitud=str(data['tipo_solicitud']).strip(),
                    estado_id=estado_id_val,
                    estado=str(data['estado']).strip(),
                    causa_id=causa_id_val,
                    causa=str(data.get('causa')).strip() if data.get('causa') else None,
                    tipo_ingreso=str(data['tipo_ingreso']).strip(),
                    nm_oficina=str(data['nm_oficina']).strip(),
                    fecha_solicitud=fecha_solicitud_val,
                    fecha_atencion=fecha_atencion_val,
                    dias_dif=dias_dif_val,
                    en_plazo=str(data['en_plazo']).strip(),
                    ejecutivo=str(data['ejecutivo']).strip()
                )
                consultas.append(consulta)
                print(f"Registro {idx + 1} procesado correctamente (período: {periodo}, empresa_id: {empresa_id_val})")
            except Exception as row_error:
                session.rollback()
                error_detail = f"Error en registro {idx + 1}: {str(row_error)}"
                print(error_detail)
                print(f"Datos del registro: {data}")
                return {"error": error_detail}
        
        session.add_all(consultas)
        session.commit()
        
        # Calcular e insertar indicadores por empresa y período
        from app.services.indicadores_service import calcular_indicadores_y_guardar
        empresas_periodos = set()
        for consulta in consultas:
            if consulta.empresa_id and consulta.fecha_solicitud:
                periodo = consulta.fecha_solicitud.strftime('%Y-%m')
                empresas_periodos.add((consulta.empresa_id, periodo))
        
        # Guardar indicadores para cada empresa-periodo
        for empresa_id, periodo in empresas_periodos:
            try:
                calcular_indicadores_y_guardar(empresa_id, periodo, 'CONSULTA')
                print(f"Indicadores guardados para empresa {empresa_id}, período {periodo}")
            except Exception as e:
                print(f"Error al guardar indicadores: {str(e)}")
        
        return {
            "message": f"Se cargaron {len(consultas)} consultas exitosamente",
            "registros_insertados": len(consultas),
            "data": [c.to_dict() for c in consultas]
        }
    except Exception as e:
        session.rollback()
        import traceback
        error_msg = f"Error en la carga: {str(e)}"
        print(error_msg)
        print(traceback.format_exc())
        return {"error": error_msg}
    finally:
        session.close()

def actualizar_consulta(solicitud_id, data):
    """Actualiza una consulta existente"""
    session = SessionLocal()
    try:
        consulta = session.query(Consulta).filter(Consulta.solicitud == solicitud_id).first()
        if not consulta:
            return {"error": "Consulta no encontrada"}
        
        for key, value in data.items():
            if hasattr(consulta, key):
                setattr(consulta, key, value)
        
        session.commit()
        return {"data": consulta.to_dict()}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()

def eliminar_consulta(solicitud_id):
    """Elimina una consulta"""
    session = SessionLocal()
    try:
        consulta = session.query(Consulta).filter(Consulta.solicitud == solicitud_id).first()
        if not consulta:
            return {"error": "Consulta no encontrada"}
        
        session.delete(consulta)
        session.commit()
        return {"message": "Consulta eliminada exitosamente"}
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


def eliminar_consultas_por_periodo_empresa(empresa_id, periodo):
    """
    Elimina todas las consultas de un período y empresa específicos
    
    Args:
        empresa_id: ID de la empresa
        periodo: Período en formato YYYY-MM
    
    Returns:
        Dict con resultado de la operación
    """
    session = SessionLocal()
    try:
        # Convertir período YYYY-MM a rango de fechas
        partes = str(periodo).split('-')
        if len(partes) != 2:
            return {"error": "Formato de período inválido. Use YYYY-MM"}
        
        año = int(partes[0])
        mes = int(partes[1])
        
        from datetime import datetime
        fecha_inicio = datetime(año, mes, 1).date()
        if mes == 12:
            fecha_fin = datetime(año + 1, 1, 1).date() - timedelta(days=1)
        else:
            fecha_fin = datetime(año, mes + 1, 1).date() - timedelta(days=1)
        
        # Contar registros a eliminar
        registros_a_eliminar = session.query(Consulta).filter(
            Consulta.empresa_id == empresa_id,
            Consulta.fecha_solicitud >= fecha_inicio,
            Consulta.fecha_solicitud <= fecha_fin
        ).count()
        
        # Eliminar
        session.query(Consulta).filter(
            Consulta.empresa_id == empresa_id,
            Consulta.fecha_solicitud >= fecha_inicio,
            Consulta.fecha_solicitud <= fecha_fin
        ).delete()
        
        session.commit()
        
        return {
            "success": True,
            "message": f"Se eliminaron {registros_a_eliminar} registros de consultas",
            "registros_eliminados": registros_a_eliminar
        }
    except Exception as e:
        session.rollback()
        return {"error": str(e)}
    finally:
        session.close()


def obtener_kpis_consultas(empresa_id=None, periodo=None):
    """Obtiene KPIs de consultas"""
    session = SessionLocal()
    try:
        query = session.query(Consulta)
        
        if empresa_id:
            query = query.filter(Consulta.empresa_id == empresa_id)
        
        total_consultas = query.count()
        consultas_en_plazo = query.filter(Consulta.en_plazo == 'SI').count()
        consultas_fuera_plazo = query.filter(Consulta.en_plazo == 'NO').count()
        
        porcentaje_plazo = (consultas_en_plazo / total_consultas * 100) if total_consultas > 0 else 0
        
        return {
            "total_consultas": total_consultas,
            "consultas_en_plazo": consultas_en_plazo,
            "consultas_fuera_plazo": consultas_fuera_plazo,
            "porcentaje_plazo": round(porcentaje_plazo, 2)
        }
    except Exception as e:
        return {"error": str(e)}
    finally:
        session.close()
