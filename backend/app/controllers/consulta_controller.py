from flask import Blueprint, request, jsonify
from app.services import consulta_service

bp = Blueprint('consultas', __name__, url_prefix='/api/v1/consultas')

@bp.route('/crear-tabla', methods=['POST'])
def crear_tabla():
    """Crea la tabla de consultas si no existe"""
    resultado = consulta_service.crear_tabla()
    return jsonify(resultado), 200

@bp.route('/bulk', methods=['POST'])
def crear_consultas_bulk_endpoint():
    """Carga múltiples consultas desde archivo"""
    try:
        data = request.get_json()
        print(f"Datos recibidos: {data}")
        
        if not data:
            return jsonify({"error": "No se proporcionaron datos"}), 400
        
        registros = data.get('registros', [])
        
        if not registros:
            return jsonify({"error": "No se proporcionaron registros"}), 400
        
        print(f"Cantidad de registros a procesar: {len(registros)}")
        resultado = consulta_service.crear_consultas_bulk(registros)
        if 'error' in resultado:
            return jsonify(resultado), 400
        return jsonify(resultado), 201
    except Exception as e:
        import traceback
        print(f"Error en bulk: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 400

@bp.route('/kpis', methods=['GET'])
def obtener_kpis():
    """Obtiene KPIs de consultas"""
    empresa_id = request.args.get('empresa_id', type=int)
    periodo = request.args.get('periodo')
    
    resultado = consulta_service.obtener_kpis_consultas(empresa_id, periodo)
    return jsonify(resultado), 200

@bp.route('', methods=['GET'])
def obtener_consultas():
    """Obtiene todas las consultas"""
    limit = request.args.get('limit', 100, type=int)
    offset = request.args.get('offset', 0, type=int)
    empresa_id = request.args.get('empresa_id', type=int)
    periodo = request.args.get('periodo')
    
    print(f"Parámetros recibidos: empresa_id={empresa_id}, periodo={periodo}, limit={limit}, offset={offset}")
    
    resultado = consulta_service.obtener_todas_consultas(limit, offset, empresa_id, periodo)
    return jsonify(resultado), 200

@bp.route('/<int:solicitud_id>', methods=['GET'])
def obtener_consulta(solicitud_id):
    """Obtiene una consulta específica"""
    resultado = consulta_service.obtener_consulta_por_id(solicitud_id)
    if 'error' in resultado:
        return jsonify(resultado), 404
    return jsonify(resultado), 200

@bp.route('', methods=['POST'])
def crear_consulta():
    """Crea una nueva consulta"""
    data = request.get_json()
    resultado = consulta_service.crear_consulta(data)
    if 'error' in resultado:
        return jsonify(resultado), 400
    return jsonify(resultado), 201

@bp.route('/<int:solicitud_id>', methods=['PUT'])
def actualizar_consulta(solicitud_id):
    """Actualiza una consulta existente"""
    data = request.get_json()
    resultado = consulta_service.actualizar_consulta(solicitud_id, data)
    if 'error' in resultado:
        return jsonify(resultado), 400
    return jsonify(resultado), 200

@bp.route('/<int:solicitud_id>', methods=['DELETE'])
def eliminar_consulta(solicitud_id):
    """Elimina una consulta"""
    resultado = consulta_service.eliminar_consulta(solicitud_id)
    if 'error' in resultado:
        return jsonify(resultado), 404
    return jsonify(resultado), 200

@bp.route('/periodo-empresa/eliminar', methods=['DELETE'])
def eliminar_consultas_periodo_empresa():
    """
    Elimina todas las consultas de un período y empresa específicos
    
    Query params:
        empresa_id: ID de la empresa
        periodo: Período en formato YYYY-MM
    """
    empresa_id = request.args.get('empresa_id', type=int)
    periodo = request.args.get('periodo', type=str)
    
    if not empresa_id or not periodo:
        return jsonify({"error": "empresa_id y periodo son requeridos"}), 400
    
    resultado = consulta_service.eliminar_consultas_por_periodo_empresa(empresa_id, periodo)
    
    if 'error' in resultado:
        return jsonify(resultado), 400
    
    return jsonify(resultado), 200