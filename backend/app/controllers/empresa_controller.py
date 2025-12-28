from flask import Blueprint, jsonify
from app.services.empresa_service import (
    get_all_empresas,
    get_empresa_by_id
)

empresa_bp = Blueprint("empresa", __name__, url_prefix="/api/v1/empresas")


@empresa_bp.route("", methods=["GET"])
def listar_empresas():
    empresas = get_all_empresas()
    return jsonify(empresas)


@empresa_bp.route("/<int:empresa_id>", methods=["GET"])
def obtener_empresa(empresa_id):
    empresa = get_empresa_by_id(empresa_id)

    if empresa is None:
        return jsonify({"error": "Empresa no encontrada"}), 404

    return jsonify(empresa)
