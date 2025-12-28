from flask import Blueprint, jsonify, request
from app.services.conexion_service import populate_conexiones_table
import logging

conexion_bp = Blueprint("conexion", __name__, url_prefix="/api/v1/conexiones")
logger = logging.getLogger(__name__)

@conexion_bp.route("/calcular", methods=["POST"])
def calcular_conexiones():
    """
    Endpoint para calcular y poblar la tabla de conexiones
    basada en el cruce de solicitudes e intentos
    
    Body:
    {
        "empresa_id": int,
        "periodo": string (formato YYYY-MM o YYYYMM)
    }
    """
    try:
        data = request.get_json()
        empresa_id = data.get('empresa_id')
        periodo = data.get('periodo')
        
        if not empresa_id or not periodo:
            return jsonify({
                "success": False,
                "message": "empresa_id y periodo son requeridos"
            }), 400
        
        # Normalizar formato del período (convertir 2025-11 a 202511)
        periodo_normalizado = periodo.replace('-', '') if '-' in periodo else periodo
        
        resultado = populate_conexiones_table(empresa_id, periodo_normalizado)
        return jsonify({
            "success": resultado.get("success", True),
            "message": resultado.get("message", "Conexiones calculadas exitosamente"),
            "registros_conectados": resultado.get("registros_conectados", 0),
            "registros_pendientes": resultado.get("registros_pendientes", 0),
            "registros_totales": resultado.get("registros_totales", 0)
        }), 200
    except Exception as e:
        logger.error(f"Error al calcular conexiones: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error al calcular conexiones: {str(e)}"
        }), 500

@conexion_bp.route("", methods=["GET"])
def obtener_conexiones():
    """
    Endpoint para obtener todas las conexiones
    """
    try:
        from app.db.connection import get_connection
        from app.models.conexion import Conexion
        from sqlalchemy.orm import sessionmaker
        
        connection_string = f"""
            Driver={{ODBC Driver 17 for SQL Server}};
            Server={__import__('app.config', fromlist=['Config']).Config.DB_SERVER};
            Database={__import__('app.config', fromlist=['Config']).Config.DB_NAME};
            UID={__import__('app.config', fromlist=['Config']).Config.DB_USER};
            PWD={__import__('app.config', fromlist=['Config']).Config.DB_PASSWORD};
        """
        
        import pyodbc
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM conexiones")
        total = cursor.fetchone()[0]
        
        return jsonify({
            "success": True,
            "total": total,
            "message": f"Total de conexiones: {total}"
        }), 200
        
    except Exception as e:
        logger.error(f"Error al obtener conexiones: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error al obtener conexiones: {str(e)}"
        }), 500

@conexion_bp.route('/listar', methods=['GET'])
def listar_conexiones():
    """
    Endpoint para obtener todas las conexiones exitosas (con FECHA_CONEXION)
    filtradas por empresa y periodo
    
    Query params:
    - empresa_id: ID de la empresa
    - periodo: Período en formato YYYYMM o YYYY-MM
    """
    try:
        import pyodbc
        from app.config import Config
        
        empresa_id = request.args.get('empresa_id')
        periodo = request.args.get('periodo')
        
        if not empresa_id or not periodo:
            return jsonify({
                'success': False,
                'message': 'empresa_id y periodo son requeridos'
            }), 400
        
        # Normalizar período
        periodo_normalizado = periodo.replace('-', '') if '-' in periodo else periodo
        
        connection_string = f'Driver={{ODBC Driver 17 for SQL Server}};Server={Config.DB_SERVER};Database={Config.DB_NAME};UID={Config.DB_USER};PWD={Config.DB_PASSWORD};'
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()
        
        # Obtener TODAS las conexiones del período
        cursor.execute("""
            SELECT 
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
                SUBCATEGORIA,
                created_at,
                updated_at,
                empresa_id
            FROM conexiones
            WHERE PERIODO_INGRESO = ?
            ORDER BY REGISTRO
        """, (periodo_normalizado,))
        
        rows = cursor.fetchall()
        
        # Convertir a lista de diccionarios
        registros = []
        for row in rows:
            registros.append({
                'id_emp_sol_pro': row[0],
                'empresa': row[1],
                'registro': row[2],
                'canal': row[3],
                'rut': row[4],
                'nombre': row[5],
                'contacto': row[6],
                'direccion': row[7],
                'comuna': row[8],
                'comuna_cut': row[9],
                'potencia': row[10],
                'tarifa': row[11],
                'nivel_tension': row[12],
                'fases': row[13],
                'n_cliente': row[14],
                'puntos_conectados': row[15],
                'tipo_requerimientos': row[16],
                'uso': row[17],
                'solicitud_requirente': row[18],
                'respuesta_solicitud': row[19],
                'dias_factibilidad': row[20],
                'n_factibilidad': row[21],
                'requiere_estudio_proyecto': row[22],
                'obs_factibilidad': row[23],
                'fecha_inicio_estudio': str(row[24]) if row[24] else None,
                'fecha_entrega_estudio': str(row[25]) if row[25] else None,
                'dias_estudio': row[26],
                'requiere_visita': row[27],
                'fecha_visita_terreno': str(row[28]) if row[28] else None,
                'obs_estudio_proyecto': row[29],
                'fecha_solicitud_conexion': str(row[30]) if row[30] else None,
                'requiere_antecedentes': row[31],
                'fecha_solicitud_antecedentes': str(row[32]) if row[32] else None,
                'dias_antecedentes': row[33],
                'fecha_presentacion_antecedentes': str(row[34]) if row[34] else None,
                'requiere_obras_adicionales': row[35],
                'requiere_permisos_terceros': row[36],
                'fecha_primera_visita': str(row[37]) if row[37] else None,
                'fecha_conexion': str(row[38]) if row[38] else None,
                'dias_conexion': row[39],
                'observacion': row[40],
                'plazo_maximo': row[41],
                'cumple': row[42],
                'propiedad_acometida': row[43],
                'periodo_cierre': row[44],
                'periodo_ingreso': row[45],
                'intentos': row[46],
                'tramo_potencia': row[47],
                'tipo_obra': row[48],
                'densidad': row[49],
                'subcategoria': row[50],
                'created_at': str(row[51]) if row[51] else None,
                'updated_at': str(row[52]) if row[52] else None,
                'empresa_id': row[53]
            })
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'success': True,
            'total': len(registros),
            'registros': registros,
            'message': f'Se encontraron {len(registros)} conexiones exitosas'
        }), 200
        
    except Exception as e:
        logger.error(f'Error al listar conexiones: {str(e)}')
        return jsonify({
            'success': False,
            'message': f'Error al listar conexiones: {str(e)}'
        }), 500

@conexion_bp.route('/pendientes', methods=['GET'])
def obtener_conexiones_pendientes():
    try:
        import pyodbc
        from app.config import Config
        
        connection_string = f'Driver={{ODBC Driver 17 for SQL Server}};Server={Config.DB_SERVER};Database={Config.DB_NAME};UID={Config.DB_USER};PWD={Config.DB_PASSWORD};'
        
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()
        
        cursor.execute('SELECT COUNT(*) FROM pend_conexion')
        total = cursor.fetchone()[0]
        
        return jsonify({
            'success': True,
            'total': total,
            'message': f'Total de conexiones pendientes: {total}'
        }), 200
        
    except Exception as e:
        logger.error(f'Error al obtener conexiones pendientes: {str(e)}')
        return jsonify({
            'success': False,
            'message': f'Error al obtener conexiones pendientes: {str(e)}'
        }), 500

@conexion_bp.route('/kpis', methods=['GET'])
def obtener_kpis_conexiones():
    """
    Endpoint para obtener KPIs de conexiones
    Calcula desde la base de datos los estadísticas básicas
    
    Query params:
    - empresa_id: ID de la empresa (opcional)
    - periodo: Período en formato YYYY-MM (opcional)
    """
    try:
        import pyodbc
        from app.config import Config
        
        empresa_id = request.args.get('empresa_id')
        periodo = request.args.get('periodo')  # Formato YYYY-MM
        
        connection_string = f'Driver={{ODBC Driver 17 for SQL Server}};Server={Config.DB_SERVER};Database={Config.DB_NAME};UID={Config.DB_USER};PWD={Config.DB_PASSWORD};'
        conn = pyodbc.connect(connection_string)
        cursor = conn.cursor()
        
        # Total de solicitudes distintas
        sql_total = "SELECT COUNT(DISTINCT solicitud) FROM SOLICITUDES_CONEXION WHERE 1=1"
        
        if empresa_id:
            sql_total += " AND empresa_id = ?"
            cursor.execute(sql_total, [empresa_id])
        elif periodo:
            periodo_normalizado = periodo.replace('-', '')
            sql_total += " AND FORMAT(ingreso, 'yyyyMM') = ?"
            cursor.execute(sql_total, [periodo_normalizado])
        else:
            cursor.execute(sql_total)
        
        total_solicitudes = cursor.fetchone()[0] or 0
        
        # Solicitudes conectadas (con FECHA_CONEXION)
        sql_conectadas = "SELECT COUNT(DISTINCT REGISTRO) FROM conexiones WHERE FECHA_CONEXION IS NOT NULL"
        
        if empresa_id:
            sql_conectadas += " AND empresa_id = ?"
            cursor.execute(sql_conectadas, [empresa_id])
        elif periodo:
            periodo_normalizado = periodo.replace('-', '')
            sql_conectadas += " AND PERIODO_INGRESO = ?"
            cursor.execute(sql_conectadas, [periodo_normalizado])
        else:
            cursor.execute(sql_conectadas)
        
        solicitudes_conectadas = cursor.fetchone()[0] or 0
        
        # Solicitudes pendientes
        sql_pendientes = "SELECT COUNT(DISTINCT ID_EMP_SOL_PRO) FROM pend_conexion"
        
        if empresa_id:
            sql_pendientes += " WHERE empresa_id = ?"
            cursor.execute(sql_pendientes, [empresa_id])
        elif periodo:
            periodo_normalizado = periodo.replace('-', '')
            sql_pendientes += " WHERE PERIODO_INGRESO = ?"
            cursor.execute(sql_pendientes, [periodo_normalizado])
        else:
            cursor.execute(sql_pendientes)
        
        solicitudes_pendientes = cursor.fetchone()[0] or 0
        
        # Solicitudes con intentos = conectadas + pendientes
        solicitudes_con_intentos = solicitudes_conectadas + solicitudes_pendientes
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'success': True,
            'data': {
                'total_solicitudes': int(total_solicitudes),
                'solicitudes_con_intentos': int(solicitudes_con_intentos),
                'solicitudes_conectadas': int(solicitudes_conectadas),
                'solicitudes_pendientes': int(solicitudes_pendientes)
            },
            'message': 'KPIs calculados exitosamente'
        }), 200
        
    except Exception as e:
        logger.error(f'Error al obtener KPIs de conexiones: {str(e)}', exc_info=True)
        return jsonify({
            'success': False,
            'message': f'Error al obtener KPIs: {str(e)}'
        }), 500
