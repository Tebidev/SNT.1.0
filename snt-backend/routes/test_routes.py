from flask import Blueprint, jsonify
from db import get_connection

test_routes = Blueprint("test_routes", __name__)

@test_routes.get("/test")
def test():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT GETDATE() AS fecha_actual")
        row = cursor.fetchone()
        conn.close()

        return jsonify({"fecha_actual": str(row[0])})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
