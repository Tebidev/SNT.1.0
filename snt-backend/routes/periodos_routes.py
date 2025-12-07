from flask import Blueprint, jsonify
from db import get_connection

periodos_routes = Blueprint("periodos_routes", __name__)

@periodos_routes.get("/periodos")
def get_periodos():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT periodo_ntcs,
                   periodo_fec,
                   periodo_fec_creacion
            FROM ntcs.PERIODO
            WHERE periodo_ntcs IS NOT NULL
            ORDER BY periodo_fec ASC
        """)

        rows = cursor.fetchall()
        conn.close()

        periodos = []
        for r in rows:
            periodos.append({
                "codigo": r[0],                           # 012025
                "fecha": str(r[1]),                       # 2025-01-01
                "fecha_creacion": str(r[2]),              # 2025-08-15 17:48...
                "descripcion": formatear_periodo(r[0])    # Enero 2025
            })

        return jsonify(periodos)

    except Exception as e:
        return jsonify({"error": str(e)}), 500



# ============================
# TRANSFORMADOR DE PERIODOS
# ============================
def formatear_periodo(codigo):
    """
    Convierte '012025' → 'Enero 2025'
    """

    if not codigo or len(codigo) != 6:
        return codigo

    mes = codigo[:2]
    anio = codigo[2:]

    meses = {
        "01": "Enero",
        "02": "Febrero",
        "03": "Marzo",
        "04": "Abril",
        "05": "Mayo",
        "06": "Junio",
        "07": "Julio",
        "08": "Agosto",
        "09": "Septiembre",
        "10": "Octubre",
        "11": "Noviembre",
        "12": "Diciembre"
    }

    nombre_mes = meses.get(mes, mes)
    return f"{nombre_mes} {anio}"
