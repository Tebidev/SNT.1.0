from flask import Blueprint, jsonify, request
from app.services.solicitud_521_service import (
    crear_tabla,
    obtener_todas_solicitudes,
    obtener_solicitud_por_id,
    crear_solicitud,
    actualizar_solicitud,
    eliminar_solicitud,
    obtener_solicitudes_por_empresa,
    obtener_solicitudes_por_estado,
    bulk_insert_solicitudes,
    obtener_kpis,
    eliminar_todas_por_empresa_periodo
)

solicitud_521_bp = Blueprint("solicitud_521", __name__, url_prefix="/api/v1/solicitudes")

@solicitud_521_bp.route("/crear-tabla", methods=["POST"])
def crear_tabla_solicitudes():
    """Crea la tabla de solicitudes_521"""
    resultado = crear_tabla()
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("", methods=["GET"])
def listar_solicitudes():
    """Obtiene todas las solicitudes con paginación y filtros"""
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    empresa_id = request.args.get("empresa_id", type=int)
    periodo = request.args.get("periodo", type=str)
    
    resultado = obtener_todas_solicitudes(limit=limit, offset=offset, empresa_id=empresa_id, periodo=periodo)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/kpis", methods=["GET"])
def obtener_kpis_endpoint():
    """Obtiene KPIs de solicitudes"""
    empresa_id = request.args.get("empresa_id", type=int)
    periodo = request.args.get("periodo", type=str)
    
    resultado = obtener_kpis(empresa_id=empresa_id, periodo=periodo)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/<solicitud_id>", methods=["GET"])
def obtener_solicitud(solicitud_id):
    """Obtiene una solicitud por ID"""
    empresa_id = request.args.get("empresa_id", type=int)
    
    if not empresa_id:
        return jsonify({"status": "error", "message": "empresa_id requerido"}), 400
    
    resultado = obtener_solicitud_por_id(solicitud_id, empresa_id)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 404

@solicitud_521_bp.route("", methods=["POST"])
def crear_nueva_solicitud():
    """Crea una nueva solicitud"""
    datos = request.get_json()
    resultado = crear_solicitud(datos)
    return jsonify(resultado), 201 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/<solicitud_id>", methods=["PUT"])
def actualizar_solicitud_endpoint(solicitud_id):
    """Actualiza una solicitud existente"""
    empresa_id = request.args.get("empresa_id", type=int)
    datos = request.get_json()
    
    if not empresa_id:
        return jsonify({"status": "error", "message": "empresa_id requerido"}), 400
    
    resultado = actualizar_solicitud(solicitud_id, empresa_id, datos)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/<solicitud_id>", methods=["DELETE"])
def eliminar_solicitud_endpoint(solicitud_id):
    """Elimina una solicitud"""
    empresa_id = request.args.get("empresa_id", type=int)
    
    if not empresa_id:
        return jsonify({"status": "error", "message": "empresa_id requerido"}), 400
    
    resultado = eliminar_solicitud(solicitud_id, empresa_id)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 404

@solicitud_521_bp.route("/empresa/<int:empresa_id>", methods=["GET"])
def obtener_por_empresa(empresa_id):
    """Obtiene todas las solicitudes de una empresa"""
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    
    resultado = obtener_solicitudes_por_empresa(empresa_id, limit=limit, offset=offset)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/estado/<estado>", methods=["GET"])
def obtener_por_estado(estado):
    """Obtiene solicitudes filtradas por estado"""
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    empresa_id = request.args.get("empresa_id", type=int)
    
    resultado = obtener_solicitudes_por_estado(estado, limit=limit, offset=offset, empresa_id=empresa_id)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/bulk", methods=["POST"])
def bulk_crear_solicitudes():
    """Carga múltiples solicitudes desde CSV/TXT"""
    datos = request.get_json()
    
    if not datos or 'solicitudes' not in datos:
        return jsonify({"status": "error", "message": "Formato de datos inválido"}), 400
    
    resultado = bulk_insert_solicitudes(datos['solicitudes'])
    return jsonify(resultado), 201 if resultado["status"] == "success" else 400

@solicitud_521_bp.route("/delete-all", methods=["DELETE"])
def eliminar_todas():
    """Elimina todas las solicitudes de una empresa en un período"""
    empresa_id = request.args.get("empresa_id", type=int)
    periodo = request.args.get("periodo", type=str)
    
    if not empresa_id:
        return jsonify({"status": "error", "message": "empresa_id requerido"}), 400
    
    resultado = eliminar_todas_por_empresa_periodo(empresa_id, periodo)
    return jsonify(resultado), 200 if resultado["status"] == "success" else 400
