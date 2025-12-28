import pyodbc
from app.config import Config
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

def is_invalid_date(date_value):
    """
    Verifica si una fecha es inválida (01-01-2000, 01-01-1900, 00-01-1900, etc)
    """
    if not date_value:
        return True
    
    fecha_str = str(date_value).strip()
    invalid_dates = [
        "01-01-1900", "1900-01-01",
        "01-01-2000", "2000-01-01",
        "00-01-1900", "1900-01-00",
        "01-01-1900 00:00:00", "2000-01-01 00:00:00"
    ]
    
    if fecha_str in invalid_dates:
        return True
    
    # Intentar parsear como datetime
    try:
        dt = datetime.strptime(fecha_str, "%Y-%m-%d")
        # Rechazar años < 1950 o 2000-01-01
        if dt.year < 1950 or (dt.year == 2000 and dt.month == 1 and dt.day == 1):
            return True
    except:
        pass
    
    return False

def get_ultimo_intento_valido(connection, id_emp_sol_pro):
    """
    Obtiene el último intento válido (con fechas válidas) para la solicitud.
    Revisa intentos 1 al 5 y retorna el más reciente con datos válidos.
    
    IMPORTANTE:
    - FECHA_SOLICITUD_DE_CONEXION = Fcrea (del último intento válido)
    - FECHA_CONEXION = Fexecu SOLO si Causal = "1 - ÉXITO", sino NULL
    - DIAS_DE_CONEXION = Dias (del último intento válido)
    - OBSERVACION = Causal (del último intento válido)
    
    Retorna: (Fcrea, Fexecu, Dias, Causal)
    """
    cursor = connection.cursor()
    
    try:
        cursor.execute("""
            SELECT 
                Fcrea1, Fexecu1, nuTOrdenIntento1_dias, Causal1,
                Fcrea2, Fexecu2, nuTOrdenIntento2_dias, Causal2,
                Fcrea3, Fexecu3, nuTOrdenIntento3_dias, Causal3,
                Fcrea4, Fexecu4, nuTOrdenIntento4_dias, Causal4,
                Fcrea5, Fexecu5, nuTOrdenIntento5_dias, Causal5
            FROM intentos_conexion
            WHERE ID_EMP_SOL_PRO = ?
        """, (id_emp_sol_pro,))
        
        result = cursor.fetchone()
        
        if not result:
            return None, None, None, None
        
        # Revisar intentos en orden inverso (5, 4, 3, 2, 1) para obtener el último válido
        for intento_num in [5, 4, 3, 2, 1]:
            idx = (intento_num - 1) * 4
            fcrea = result[idx]
            fexecu = result[idx + 1]
            dias = result[idx + 2]
            causal = result[idx + 3]
            
            # Si tanto fecha creación como ejecución son válidas, retornar este intento
            if not is_invalid_date(fcrea) and not is_invalid_date(fexecu):
                return fcrea, fexecu, dias, causal
        
        # Si ningún intento tiene fechas válidas, retornar None
        return None, None, None, None
        
    except Exception as e:
        logger.error(f"Error obteniendo último intento válido para {id_emp_sol_pro}: {str(e)}")
        return None, None, None, None
    finally:
        cursor.close()

def get_dias_habiles(fecha_inicio, fecha_fin, connection):
    """
    Calcula días hábiles entre dos fechas, excluyendo:
    - Sábados (5)
    - Domingos (6)
    - Feriados en la tabla feriados
    """
    if not fecha_inicio or not fecha_fin:
        return 0
    
    try:
        # Obtener feriados de la BD
        cursor = connection.cursor()
        cursor.execute("SELECT DISTINCT fecha FROM feriados WHERE fecha IS NOT NULL")
        feriados_db = set()
        for row in cursor.fetchall():
            if row[0]:
                feriados_db.add(row[0].date() if hasattr(row[0], 'date') else row[0])
        
        # Convertir a datetime.date si es necesario
        if isinstance(fecha_inicio, datetime):
            fecha_inicio = fecha_inicio.date()
        if isinstance(fecha_fin, datetime):
            fecha_fin = fecha_fin.date()
        
        # Contar días hábiles
        dias_habiles = 0
        fecha_actual = fecha_inicio
        
        while fecha_actual <= fecha_fin:
            # Verificar que no sea sábado (5) ni domingo (6)
            # weekday(): Monday=0, Sunday=6
            es_fin_de_semana = fecha_actual.weekday() >= 5
            
            # Verificar que no sea feriado
            es_feriado = fecha_actual in feriados_db
            
            # Contar si es día hábil
            if not es_fin_de_semana and not es_feriado:
                dias_habiles += 1
            
            fecha_actual += timedelta(days=1)
        
        return dias_habiles
        
    except Exception as e:
        logger.error(f"Error calculando días hábiles: {str(e)}")
        # Si hay error, retornar diferencia simple de días
        return (fecha_fin - fecha_inicio).days

def populate_conexiones_table(empresa_id, periodo):
    """
    Puebla la tabla conexiones con datos de solicitudes e intentos.
    
    Lógica CORRECTA:
    1. Agrupa solicitudes por ID_EMP_SOL_PRO
    2. Para cada solicitud, toma el PRODUCTO más pequeño (menor valor numérico)
    3. Busca el último intento válido (sin fechas como 01-01-2000 o 01-01-1900)
    4. Mapea:
       - FECHA_SOLICITUD_DE_CONEXION = Fcrea (del último intento válido)
       - FECHA_CONEXION = Fexecu (del último intento válido)
       - DIAS_DE_CONEXION = Dias (del último intento válido)
       - OBSERVACION = Causal (del último intento válido)
    
    Args:
        empresa_id: ID de la empresa
        periodo: Período en formato YYYY-MM
    """
    connection_string = f"""
        Driver={{ODBC Driver 17 for SQL Server}};
        Server={Config.DB_SERVER};
        Database={Config.DB_NAME};
        UID={Config.DB_USER};
        PWD={Config.DB_PASSWORD};
    """
    
    connection = None
    try:
        connection = pyodbc.connect(connection_string)
        cursor = connection.cursor()
        
        # Obtener el período en formato YYYYMM para la consulta
        periodo_yyyymm = periodo.replace('-', '')
        
        # Limpiar AMBAS tablas para esta empresa y periodo
        cursor.execute("""
            DELETE FROM conexiones 
            WHERE EMPRESA IN (
                SELECT DISTINCT empresa FROM solicitudes_conexion 
                WHERE empresa_id = ? AND periodo_ingreso = ?
            )
        """, (empresa_id, periodo_yyyymm))
        
        cursor.execute("""
            DELETE FROM pend_conexion 
            WHERE EMPRESA IN (
                SELECT DISTINCT empresa FROM solicitudes_conexion 
                WHERE empresa_id = ? AND periodo_ingreso = ?
            )
        """, (empresa_id, periodo_yyyymm))
        
        connection.commit()
        logger.info(f"Registros previos eliminados para empresa {empresa_id} y periodo {periodo_yyyymm}")
        
        # Obtener solicitudes: AGRUPA POR SOLICITUD y toma el PRODUCTO MÁS PEQUEÑO
        # Esto asegura que REGISTRO (= solicitud) sea único
        cursor.execute("""
            SELECT 
                id_emp_sol_pro,
                empresa,
                solicitud,
                canal,
                rut_cliente,
                nombre_cliente,
                correo_electronico_principal,
                telefono,
                correo_electronico_alterno,
                direccion,
                comuna,
                comuna_sec,
                potencia_total,
                tarifa,
                producto,
                puntos_conexion,
                tipo_requerimiento,
                categoria,
                plazo_maximo_legal,
                propiedad_acometida,
                periodo_cierre,
                periodo_ingreso,
                tramo_potencia,
                tipo_obra,
                densidad,
                subcategoria
            FROM (
                SELECT 
                    id_emp_sol_pro,
                    empresa,
                    solicitud,
                    canal,
                    rut_cliente,
                    nombre_cliente,
                    correo_electronico_principal,
                    telefono,
                    correo_electronico_alterno,
                    direccion,
                    comuna,
                    comuna_sec,
                    potencia_total,
                    tarifa,
                    producto,
                    puntos_conexion,
                    tipo_requerimiento,
                    categoria,
                    plazo_maximo_legal,
                    propiedad_acometida,
                    periodo_cierre,
                    periodo_ingreso,
                    tramo_potencia,
                    tipo_obra,
                    densidad,
                    subcategoria,
                    ROW_NUMBER() OVER (PARTITION BY solicitud ORDER BY CAST(producto AS INT) ASC) as rn
                FROM solicitudes_conexion
                WHERE empresa_id = ? AND periodo_ingreso = ?
            ) subquery
            WHERE rn = 1
            ORDER BY solicitud
        """, (empresa_id, periodo_yyyymm))
        
        solicitudes = cursor.fetchall()
        logger.info(f"Procesando {len(solicitudes)} solicitudes (únicas, con producto mínimo) para empresa {empresa_id} y periodo {periodo_yyyymm}...")
        
        registros_conectados = 0
        registros_pendientes = 0
        
        for solicitud in solicitudes:
            try:
                id_emp_sol_pro = solicitud[0]
                empresa = solicitud[1]
                registro = solicitud[2]  # Número de solicitud (es el REGISTRO único)
                canal = solicitud[3]
                rut = solicitud[4]
                nombre = solicitud[5]
                correo_principal = solicitud[6]
                telefono = solicitud[7]
                correo_alterno = solicitud[8]
                direccion = solicitud[9]
                comuna = solicitud[10]
                comuna_sec = solicitud[11]
                potencia = solicitud[12]
                tarifa = solicitud[13]
                producto = solicitud[14]
                puntos_conectados = solicitud[15]
                tipo_requerimiento = solicitud[16]
                categoria = solicitud[17]
                plazo_maximo = solicitud[18]
                propiedad_acometida = solicitud[19]
                periodo_cierre = solicitud[20]
                periodo_ingreso = solicitud[21]
                tramo_potencia = solicitud[22]
                tipo_obra = solicitud[23]
                densidad = solicitud[24]
                subcategoria = solicitud[25]
                
                # Determinar contacto (prefiere correo, luego teléfono)
                contacto = correo_principal or telefono or correo_alterno
                
                # Obtener el ÚLTIMO INTENTO VÁLIDO (no el primero)
                fcrea, fexecu, dias, causal = get_ultimo_intento_valido(connection, id_emp_sol_pro)
                
                # IMPORTANTE: FECHA_CONEXION SOLO se asigna si Causal = "1 - ÉXITO"
                fecha_conexion = None
                if causal and causal.strip() == "1 - ÉXITO":
                    fecha_conexion = fexecu
                
                # CALCULAR DIAS_DE_CONEXION (DÍAS HÁBILES):
                # IMPORTANTE: El conteo debe empezar desde el DÍA SIGUIENTE a la solicitud
                # - Si FECHA_CONEXION != NULL: días hábiles entre (FECHA_SOLICITUD_DE_CONEXION + 1) y FECHA_CONEXION
                # - Si FECHA_CONEXION = NULL: días hábiles entre (FECHA_SOLICITUD_DE_CONEXION + 1) y último día del PERIODO
                # - Excluir sábados, domingos y feriados
                dias_de_conexion = None
                if fcrea:  # Solo calcular si tenemos fecha de solicitud
                    # El cálculo comienza desde el día SIGUIENTE a la solicitud
                    fecha_inicio_calculo = fcrea
                    if isinstance(fecha_inicio_calculo, datetime):
                        fecha_inicio_calculo = fecha_inicio_calculo.date()
                    fecha_inicio_calculo = fecha_inicio_calculo + timedelta(days=1)
                    
                    if fecha_conexion:
                        # Calcular días hábiles desde el día siguiente de solicitud hasta conexión
                        dias_de_conexion = get_dias_habiles(fecha_inicio_calculo, fecha_conexion, connection)
                    else:
                        # Calcular desde el día siguiente de solicitud hasta el último día del período
                        try:
                            anio = int(periodo_ingreso[:4])
                            mes = int(periodo_ingreso[4:6])
                            
                            # Obtener el último día del mes
                            if mes == 12:
                                ultimo_dia_mes = datetime(anio + 1, 1, 1) - timedelta(days=1)
                            else:
                                ultimo_dia_mes = datetime(anio, mes + 1, 1) - timedelta(days=1)
                            
                            dias_de_conexion = get_dias_habiles(fecha_inicio_calculo, ultimo_dia_mes.date(), connection)
                        except:
                            dias_de_conexion = None
                
                # INSERTAR EN LA TABLA CORRESPONDIENTE:
                # - Si FECHA_CONEXION != NULL: insertar en "conexiones" (conexiones exitosas)
                # - Si FECHA_CONEXION = NULL: insertar en "pend_conexion" (conexiones pendientes)
                
                if fecha_conexion:
                    # Registros CON FECHA DE CONEXIÓN → tabla conexiones
                    cursor.execute("""
                        INSERT INTO conexiones (
                            ID_EMP_SOL_PRO,
                            EMPRESA,
                            REGISTRO,
                            CANAL,
                            RUT,
                            NOMBRE,
                            CONTACTO,
                            DIRECCION,
                            COMUNA,
                            COMUNA_CUT,
                            POTENCIA,
                            TARIFA,
                            N_DE_CLIENTE,
                            PUNTOS_CONECTADOS,
                            TIPO_DE_REQUERIMIENTOS,
                            USO,
                            FECHA_SOLICITUD_DE_CONEXION,
                            FECHA_CONEXION,
                            DIAS_DE_CONEXION,
                            OBSERVACION,
                            PLAZO_MAXIMO,
                            PROPIEDAD_ACOMETIDA,
                            PERIODO_CIERRE,
                            PERIODO_INGRESO,
                            INTENTOS,
                            TRAMO_POTENCIA,
                            TIPO_OBRA,
                            DENSIDAD,
                            SUBCATEGORIA
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        id_emp_sol_pro,
                        empresa,
                        registro,
                        canal,
                        rut,
                        nombre,
                        contacto,
                        direccion,
                        comuna,
                        comuna_sec,
                        potencia,
                        tarifa,
                        producto,
                        puntos_conectados,
                        tipo_requerimiento,
                        categoria,
                        fcrea,
                        fecha_conexion,
                        dias_de_conexion,
                        causal,
                        plazo_maximo,
                        propiedad_acometida,
                        periodo_cierre,
                        periodo_ingreso,
                        1,
                        tramo_potencia,
                        tipo_obra,
                        densidad,
                        subcategoria
                    ))
                    registros_conectados += 1
                else:
                    # Registros SIN FECHA DE CONEXIÓN → tabla pend_conexion (con todos los campos, FECHA_CONEXION = NULL)
                    cursor.execute("""
                        INSERT INTO pend_conexion (
                            ID_EMP_SOL_PRO,
                            EMPRESA,
                            REGISTRO,
                            CANAL,
                            RUT,
                            NOMBRE,
                            CONTACTO,
                            DIRECCION,
                            COMUNA,
                            COMUNA_CUT,
                            POTENCIA,
                            TARIFA,
                            NIVEL_DE_TENSION,
                            FASES,
                            N_DE_CLIENTE,
                            PUNTOS_CONECTADOS,
                            TIPO_DE_REQUERIMIENTOS,
                            USO,
                            SOLICITUD_DEL_REQUIRENTE,
                            RESPUESTA_A_SOLICITUD_DEL_REQUIRENTE,
                            DIAS_FACTIBILIDAD,
                            N_DE_FACTIBILIDAD,
                            REQUIERE_ESTUDIO_DE_PROYECTO,
                            OBSERVACION_FACTIBILIDAD,
                            FECHA_INICIO_ESTUDIO_DE_PROYECTO,
                            ENTREGA_ESTUDIO_DE_PROYECTO,
                            DIAS_ESTUDIO_DE_PROYECTO,
                            REQUIERE_VISITA,
                            FECHA_VISITA_TERRENO,
                            OBSERVACION_ESTUDIO_PROYECTO,
                            FECHA_SOLICITUD_DE_CONEXION,
                            REQUIERE_ANTECEDENTES,
                            FECHA_SOLICITUD_ANTECEDENTES,
                            DIAS_REQUIERE_ANTECEDENTES,
                            FECHA_PRESENTACION_ANTECEDENTES,
                            REQUIERE_OBRAS_ADICIONALES,
                            REQUIERE_PERMISOS_DE_TERCEROS,
                            FECHA_PRIMERA_VISITA,
                            FECHA_CONEXION,
                            DIAS_DE_CONEXION,
                            OBSERVACION,
                            PLAZO_MAXIMO,
                            CUMPLE,
                            PROPIEDAD_ACOMETIDA,
                            PERIODO_CIERRE,
                            PERIODO_INGRESO,
                            INTENTOS,
                            TRAMO_POTENCIA,
                            TIPO_OBRA,
                            DENSIDAD,
                            SUBCATEGORIA
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        id_emp_sol_pro,
                        empresa,
                        registro,
                        canal,
                        rut,
                        nombre,
                        contacto,
                        direccion,
                        comuna,
                        comuna_sec,
                        potencia,
                        tarifa,
                        None,  # NIVEL_DE_TENSION
                        None,  # FASES
                        producto,
                        puntos_conectados,
                        tipo_requerimiento,
                        categoria,
                        None,  # SOLICITUD_DEL_REQUIRENTE
                        None,  # RESPUESTA_A_SOLICITUD_DEL_REQUIRENTE
                        None,  # DIAS_FACTIBILIDAD
                        None,  # N_DE_FACTIBILIDAD
                        None,  # REQUIERE_ESTUDIO_DE_PROYECTO
                        None,  # OBSERVACION_FACTIBILIDAD
                        None,  # FECHA_INICIO_ESTUDIO_DE_PROYECTO
                        None,  # ENTREGA_ESTUDIO_DE_PROYECTO
                        None,  # DIAS_ESTUDIO_DE_PROYECTO
                        None,  # REQUIERE_VISITA
                        None,  # FECHA_VISITA_TERRENO
                        None,  # OBSERVACION_ESTUDIO_PROYECTO
                        fcrea,
                        None,  # REQUIERE_ANTECEDENTES
                        None,  # FECHA_SOLICITUD_ANTECEDENTES
                        None,  # DIAS_REQUIERE_ANTECEDENTES
                        None,  # FECHA_PRESENTACION_ANTECEDENTES
                        None,  # REQUIERE_OBRAS_ADICIONALES
                        None,  # REQUIERE_PERMISOS_DE_TERCEROS
                        None,  # FECHA_PRIMERA_VISITA
                        None,  # FECHA_CONEXION (NULL para pendientes)
                        dias_de_conexion,
                        causal,
                        plazo_maximo,
                        None,  # CUMPLE
                        propiedad_acometida,
                        periodo_cierre,
                        periodo_ingreso,
                        1,
                        tramo_potencia,
                        tipo_obra,
                        densidad,
                        subcategoria
                    ))
                    registros_pendientes += 1
                
            except Exception as e:
                logger.error(f"Error insertando conexión {id_emp_sol_pro}: {str(e)}")
                continue
        
        connection.commit()
        total_registros = registros_conectados + registros_pendientes
        logger.info(f"Tablas pobladas exitosamente: {registros_conectados} en conexiones + {registros_pendientes} en pend_conexion")
        
        return {
            "success": True,
            "message": f"Tablas pobladas exitosamente",
            "registros_conectados": registros_conectados,
            "registros_pendientes": registros_pendientes,
            "registros_totales": total_registros
        }
        
    except Exception as e:
        logger.error(f"Error poblando tabla conexiones: {str(e)}")
        if connection:
            try:
                connection.rollback()
            except:
                pass
        return {
            "success": False,
            "message": f"Error poblando tabla conexiones: {str(e)}",
            "registros_procesados": 0
        }
    finally:
        if connection:
            try:
                connection.close()
            except:
                pass
