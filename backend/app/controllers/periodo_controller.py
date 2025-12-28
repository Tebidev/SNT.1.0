from flask import Blueprint, jsonify, request
from sqlalchemy import text
from app.db.connection import get_engine
from app.config import Config
from datetime import datetime

periodo_bp = Blueprint("periodo", __name__, url_prefix="/api/v1/periodos")

def get_db_engine():
    """Obtiene la conexión a la BD"""
    return get_engine(Config)

@periodo_bp.route("", methods=["GET"])
def obtener_periodos():
    """Obtiene todos los períodos disponibles desde periodo_fec"""
    try:
        engine = get_db_engine()
        
        with engine.connect() as connection:
            # Obtener todos los períodos ordenados descendente (más recientes primero)
            sql = text("""
                SELECT 
                    periodo_ntcs,
                    periodo_fec,
                    YEAR(periodo_fec) AS ano,
                    MONTH(periodo_fec) AS mes
                FROM ntcs.PERIODO
                ORDER BY periodo_fec DESC
            """)
            
            result = connection.execute(sql)
            
            periodos = []
            for row in result:
                ano = row.ano
                mes = row.mes
                
                periodos.append({
                    "periodo_ntcs": row.periodo_ntcs,
                    "periodo_fec": row.periodo_fec.isoformat() if row.periodo_fec else None,
                    "ano": int(ano),
                    "mes": int(mes),
                    "display": f"{mes:02d}/{ano}"  # Formato MM/YYYY para mostrar
                })
        
        return jsonify({
            "data": periodos,
            "total": len(periodos)
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@periodo_bp.route("", methods=["POST"])
def crear_periodo():
    """Crea un nuevo período"""
    try:
        data = request.get_json()
        
        if not data or 'periodo_fec' not in data:
            return jsonify({"error": "Debe enviar 'periodo_fec' en formato YYYY-MM-DD"}), 400
        
        periodo_fec = data['periodo_fec']
        
        # Validar formato de fecha
        try:
            fecha_obj = datetime.strptime(periodo_fec, '%Y-%m-%d')
        except ValueError:
            return jsonify({"error": "Formato de fecha inválido. Use YYYY-MM-DD"}), 400
        
        engine = get_db_engine()
        
        with engine.begin() as connection:
            # Verificar si el período ya existe
            check_sql = text("""
                SELECT COUNT(*) as count FROM ntcs.PERIODO 
                WHERE FORMAT(periodo_fec, 'yyyy-MM') = :periodo_mes
            """)
            
            resultado_check = connection.execute(check_sql, {"periodo_mes": periodo_fec[:7]})
            existe = resultado_check.scalar() > 0
            
            if existe:
                return jsonify({"error": "Este período ya existe"}), 409
            
            # Insertar nuevo período
            # Generar periodo_ntcs en formato MMYYYY (ej: 112025 para noviembre 2025)
            periodo_ntcs = datetime.strptime(periodo_fec, '%Y-%m-%d').strftime('%m%Y')
            
            insert_sql = text("""
                INSERT INTO ntcs.PERIODO (periodo_ntcs, periodo_fec)
                VALUES (:periodo_ntcs, :periodo_fec)
            """)
            
            connection.execute(insert_sql, {
                "periodo_ntcs": periodo_ntcs,
                "periodo_fec": periodo_fec
            })
        
        return jsonify({
            "message": "Período creado exitosamente",
            "periodo_fec": periodo_fec
        }), 201
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@periodo_bp.route("/<periodo_id>", methods=["DELETE"])
def eliminar_periodo(periodo_id):
    """Elimina un período"""
    try:
        engine = get_db_engine()
        
        with engine.begin() as connection:
            # Verificar que el período existe
            check_sql = text("""
                SELECT COUNT(*) as count FROM ntcs.PERIODO 
                WHERE periodo_ntcs = :periodo_id
            """)
            
            resultado_check = connection.execute(check_sql, {"periodo_id": periodo_id})
            existe = resultado_check.scalar() > 0
            
            if not existe:
                return jsonify({"error": "Período no encontrado"}), 404
            
            # Eliminar período
            delete_sql = text("""
                DELETE FROM ntcs.PERIODO 
                WHERE periodo_ntcs = :periodo_id
            """)
            
            connection.execute(delete_sql, {"periodo_id": periodo_id})
        
        return jsonify({
            "message": "Período eliminado exitosamente"
        }), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
        return jsonify({"error": str(e)}), 500
