from datetime import datetime, timedelta, date as date_type
from sqlalchemy.orm import sessionmaker
from app.models.consulta import Consulta
from app.models.indicador_ntcs import IndicadorNtcs
from app.config import Config
from app.db.connection import get_engine

engine = get_engine(Config)
SessionLocal = sessionmaker(bind=engine)

def calcular_indicadores(empresa_id=None, periodo=None):
    """
    Calcula todos los indicadores de servicio comercial
    
    Args:
        empresa_id: ID de la empresa (opcional)
        periodo: Período en formato YYYY-MM (opcional)
    
    Returns:
        Dict con todos los indicadores calculados
    """
    session = SessionLocal()
    
    try:
        # Determinar rango de fechas
        fecha_inicio = None
        fecha_fin = None
        
        if periodo:
            try:
                partes = str(periodo).split('-')
                if len(partes) == 2:
                    año = int(partes[0])
                    mes = int(partes[1])
                    fecha_inicio = datetime(año, mes, 1).date()
                    if mes == 12:
                        fecha_fin = datetime(año + 1, 1, 1).date() - timedelta(days=1)
                    else:
                        fecha_fin = datetime(año, mes + 1, 1).date() - timedelta(days=1)
            except:
                pass
        
        # Construir query base
        query = session.query(Consulta)
        
        if empresa_id:
            query = query.filter(Consulta.empresa_id == empresa_id)
        
        if fecha_inicio and fecha_fin:
            query = query.filter(Consulta.fecha_solicitud >= fecha_inicio)
            query = query.filter(Consulta.fecha_solicitud <= fecha_fin)
        
        todas_las_consultas = query.all()
        
        # Calcular indicadores
        
        # RR: Cantidad de Consultas respondidas en el período
        rr = len([c for c in todas_las_consultas if c.fecha_atencion])
        
        # RI: Cantidad de Consultas ingresadas en el período
        ri = len(todas_las_consultas)
        
        # 1 Eficiencia: (RR / RI) * 100
        eficiencia = (rr / ri * 100) if ri > 0 else 0
        
        # RRPS: Cantidad Consultas respondidas y presentadas a la Superintendencia
        # (Asumiendo que 'estado' contiene esta información)
        rrps = len([c for c in todas_las_consultas 
                    if c.fecha_atencion and c.estado and 'presentada' in str(c.estado).lower()])
        
        # 2 Eficacia: 1 - ((RRPS / RR) * 100)
        eficacia = (1 - (rrps / rr * 100 / 100)) * 100 if rr > 0 else 100
        
        # RRP: Cantidad de Consultas respondidas dentro del plazo
        rrp = len([c for c in todas_las_consultas 
                   if c.fecha_atencion and c.en_plazo == 'SI'])
        
        # 3 Oportunidad: (RRP / RR) * 100
        oportunidad = (rrp / rr * 100) if rr > 0 else 0
        
        # Calcular tiempo promedio de resolución
        tiempos_resolucion = []
        for c in todas_las_consultas:
            if c.fecha_solicitud and c.fecha_atencion:
                if isinstance(c.fecha_solicitud, str):
                    fecha_sol = datetime.strptime(c.fecha_solicitud, '%Y-%m-%d').date()
                else:
                    fecha_sol = c.fecha_solicitud
                
                if isinstance(c.fecha_atencion, str):
                    fecha_ate = datetime.strptime(c.fecha_atencion, '%Y-%m-%d').date()
                else:
                    fecha_ate = c.fecha_atencion
                
                dias = (fecha_ate - fecha_sol).days
                tiempos_resolucion.append(dias)
        
        tiempo_promedio = sum(tiempos_resolucion) / len(tiempos_resolucion) if tiempos_resolucion else 0
        
        # Guardar indicadores en la tabla indicadores_ntcs si se especifica empresa y período
        if empresa_id and periodo:
            guardar_indicadores_ntcs(session, empresa_id, periodo, {
                'rr': rr,
                'ri': ri,
                'rrps': rrps,
                'rrp': rrp,
                'eficiencia': eficiencia,
                'eficacia': eficacia,
                'oportunidad': oportunidad,
                'tiempo_promedio': tiempo_promedio
            })
        
        return {
            "rr": rr,  # Respondidas
            "ri": ri,  # Ingresadas
            "rrps": rrps,  # Respondidas y presentadas a superintendencia
            "rrp": rrp,  # Respondidas en plazo
            "eficiencia": round(eficiencia, 2),  # %
            "eficacia": round(eficacia, 2),  # %
            "oportunidad": round(oportunidad, 2),  # %
            "tiempo_promedio": round(tiempo_promedio, 2),  # días
            "total_registros": ri
        }
    
    finally:
        session.close()


def guardar_indicadores_ntcs(session, empresa_id, periodo, indicadores, tipo='CONSULTA'):
    """
    Guarda los indicadores calculados en la tabla indicadores_ntcs usando SQL directo
    
    Args:
        session: Sesión SQLAlchemy (no se usa, pero se mantiene por compatibilidad)
        empresa_id: ID de la empresa
        periodo: Período en formato YYYY-MM
        indicadores: Dict con los indicadores calculados
        tipo: Tipo de dato (CONSULTA, RECLAMO, SOLICITUD)
    """
    try:
        from app.db.connection import get_connection
        
        # Mapeo de nombres de indicadores a descripción y exigencias (mín, máx)
        # Variables base: RR, RI, RRPS, RRP (sin exigencia)
        # Indicadores calculados: Eficiencia, Eficacia, Oportunidad, Tiempo Promedio
        exigencias_por_tipo = {
            'CONSULTA': {
                'RR': (None, None),                   # Variable base
                'RI': (None, None),                   # Variable base
                'RRPS': (None, None),                 # Variable base
                'RRP': (None, None),                  # Variable base
                'Eficiencia': (99.0, None),           # >= 99%
                'Eficacia': (None, None),             # Sin exigencia
                'Oportunidad': (99.0, None),          # >= 99%
                'Tiempo Promedio': (None, 1.0)        # <= 1 día
            },
            'RECLAMO': {
                'RR': (None, None),
                'RI': (None, None),
                'RRPS': (None, None),
                'RRP': (None, None),
                'Eficiencia': (99.0, None),
                'Eficacia': (None, None),
                'Oportunidad': (99.0, None),
                'Tiempo Promedio': (None, 1.0)
            },
            'SOLICITUD': {
                'RR': (None, None),
                'RI': (None, None),
                'RRPS': (None, None),
                'RRP': (None, None),
                'Eficiencia': (99.0, None),
                'Eficacia': (None, None),
                'Oportunidad': (99.0, None),
                'Tiempo Promedio': (None, 1.0)
            }
        }
        
        exigencias = exigencias_por_tipo.get(tipo, exigencias_por_tipo['CONSULTA'])
        
        # Mapeo de claves de indicadores a nombres descriptivos
        mapeo = {
            'rr': 'RR',
            'ri': 'RI',
            'rrps': 'RRPS',
            'rrp': 'RRP',
            'eficiencia': 'Eficiencia',
            'eficacia': 'Eficacia',
            'oportunidad': 'Oportunidad',
            'tiempo_promedio': 'Tiempo Promedio'
        }
        
        conn = get_connection()
        cursor = conn.cursor()
        
        for clave, valor in indicadores.items():
            if clave in mapeo:
                desc = mapeo[clave]
                exigencia_tuple = exigencias.get(desc, (None, None))
                exigencia_minima = exigencia_tuple[0] if exigencia_tuple else None
                exigencia_maxima = exigencia_tuple[1] if exigencia_tuple else None
                
                # Usar MERGE para insert/update
                sql = """
                MERGE INTO indicadores_ntcs AS target
                USING (SELECT ? AS empresa_id, ? AS periodo_indicador, ? AS indicador_desc) AS source
                ON (target.empresa_id = source.empresa_id 
                    AND target.periodo_indicador = source.periodo_indicador 
                    AND target.indicador_desc = source.indicador_desc)
                WHEN MATCHED THEN
                    UPDATE SET 
                        valor = ?,
                        exigencia_minima = ?,
                        exigencia_maxima = ?,
                        fecha_actualizacion = GETDATE()
                WHEN NOT MATCHED THEN
                    INSERT (empresa_id, periodo_indicador, valor, indicador_desc, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
                    VALUES (?, ?, ?, ?, ?, ?, GETDATE(), GETDATE());
                """
                
                cursor.execute(sql, 
                    empresa_id, periodo, desc,  # Parámetros para USING
                    valor, exigencia_minima, exigencia_maxima,  # Parámetros para UPDATE
                    empresa_id, periodo, valor, desc, exigencia_minima, exigencia_maxima  # Parámetros para INSERT
                )
        
        conn.commit()
        cursor.close()
        conn.close()
        print(f"✓ Indicadores guardados para empresa {empresa_id}, período {periodo}, tipo {tipo}")
    
    except Exception as e:
        print(f"✗ Error al guardar indicadores: {str(e)}")


def calcular_indicadores_y_guardar(empresa_id, periodo, tipo='CONSULTA'):
    """
    Calcula los indicadores para una empresa y período, y los guarda en la BD
    
    Args:
        empresa_id: ID de la empresa
        periodo: Período en formato YYYY-MM
        tipo: Tipo de dato (CONSULTA, RECLAMO, SOLICITUD)
    """
    try:
        # Calcular indicadores
        indicadores = calcular_indicadores(empresa_id, periodo)
        
        # Guardar en la tabla (session=None ya que usamos SQL directo)
        guardar_indicadores_ntcs(None, empresa_id, periodo, {
            'rr': indicadores['rr'],
            'ri': indicadores['ri'],
            'rrps': indicadores['rrps'],
            'rrp': indicadores['rrp'],
            'eficiencia': indicadores['eficiencia'],
            'eficacia': indicadores['eficacia'],
            'oportunidad': indicadores['oportunidad'],
            'tiempo_promedio': indicadores['tiempo_promedio']
        }, tipo)
        
        return indicadores
    
    except Exception as e:
        print(f"Error en calcular_indicadores_y_guardar: {str(e)}")
        return None

