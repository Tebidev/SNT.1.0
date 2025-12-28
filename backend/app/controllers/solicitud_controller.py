from flask import Blueprint, jsonify, request
from app.services.solicitud_service import (
    crear_tabla,
    obtener_todas_solicitudes,
    obtener_solicitud_por_id,
    crear_solicitud,
    actualizar_solicitud,
    eliminar_solicitud,
    obtener_solicitudes_por_empresa,
    obtener_solicitudes_por_rut,
    bulk_insert_solicitudes
)

solicitud_bp = Blueprint("solicitud", __name__, url_prefix="/api/v1/solicitudes")

@solicitud_bp.route("/crear-tabla", methods=["POST"])
def crear_tabla_solicitudes():
    """Crea la tabla de solicitudes"""
    resultado = crear_tabla()
    return jsonify(resultado)

@solicitud_bp.route("", methods=["GET"])
def listar_solicitudes():
    """Obtiene todas las solicitudes con paginación"""
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    resultado = obtener_todas_solicitudes(limit=limit, offset=offset)
    return jsonify(resultado)

@solicitud_bp.route("/<id_emp_sol_pro>", methods=["GET"])
def obtener_solicitud(id_emp_sol_pro):
    """Obtiene una solicitud específica"""
    solicitud = obtener_solicitud_por_id(id_emp_sol_pro)
    
    if solicitud is None:
        return jsonify({"error": "Solicitud no encontrada"}), 404
    
    return jsonify(solicitud)

@solicitud_bp.route("", methods=["POST"])
def crear_nueva_solicitud():
    """Crea una nueva solicitud"""
    datos = request.get_json()
    
    if not datos:
        return jsonify({"error": "Datos requeridos"}), 400
    
    resultado = crear_solicitud(datos)
    
    if "error" in resultado:
        return jsonify(resultado), 400
    
    return jsonify(resultado), 201

@solicitud_bp.route("/<id_emp_sol_pro>", methods=["PUT"])
def actualizar_solicitud_endpoint(id_emp_sol_pro):
    """Actualiza una solicitud existente"""
    datos = request.get_json()
    
    if not datos:
        return jsonify({"error": "Datos requeridos"}), 400
    
    resultado = actualizar_solicitud(id_emp_sol_pro, datos)
    
    if resultado is None:
        return jsonify({"error": "Solicitud no encontrada"}), 404
    
    if "error" in resultado:
        return jsonify(resultado), 400
    
    return jsonify(resultado)

@solicitud_bp.route("/<id_emp_sol_pro>", methods=["DELETE"])
def eliminar_solicitud_endpoint(id_emp_sol_pro):
    """Elimina una solicitud"""
    resultado = eliminar_solicitud(id_emp_sol_pro)
    
    if resultado is None:
        return jsonify({"error": "Solicitud no encontrada"}), 404
    
    return jsonify(resultado)

@solicitud_bp.route("/empresa/<int:empresa_id>", methods=["GET"])
def obtener_por_empresa(empresa_id):
    """Obtiene solicitudes por empresa"""
    limit = request.args.get("limit", default=100, type=int)
    offset = request.args.get("offset", default=0, type=int)
    resultado = obtener_solicitudes_por_empresa(empresa_id, limit=limit, offset=offset)
    return jsonify(resultado)

@solicitud_bp.route("/cliente/<rut_cliente>", methods=["GET"])
def obtener_por_rut(rut_cliente):
    """Obtiene solicitudes por RUT del cliente"""
    solicitudes = obtener_solicitudes_por_rut(rut_cliente)
    return jsonify(solicitudes)

@solicitud_bp.route("/bulk", methods=["POST"])
def bulk_crear_solicitudes():
    """Crea múltiples solicitudes de forma masiva"""
    datos = request.get_json()
    
    if not datos:
        return jsonify({"error": "Datos requeridos"}), 400
    
    registros = datos.get("registros", [])
    
    if not registros:
        return jsonify({"error": "Campo 'registros' es requerido"}), 400
    
    if not isinstance(registros, list):
        return jsonify({"error": "El campo 'registros' debe ser una lista"}), 400
    
    resultado = bulk_insert_solicitudes(registros)
    
    if "error" in resultado:
        return jsonify(resultado), 400
    
    return jsonify(resultado), 201
