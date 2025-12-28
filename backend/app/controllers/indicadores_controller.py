from flask import request, jsonify
from app.services.indicadores_service import calcular_indicadores
from app.db.connection import get_connection
from datetime import datetime

def registrar_rutas_indicadores(app):
    @app.route('/api/v1/indicadores', methods=['GET'])
    def obtener_indicadores():
        """
        Obtiene los indicadores de servicio comercial
        
        Query params:
            - empresa_id: ID de la empresa (opcional)
            - periodo: Período en formato YYYY-MM (opcional)
        """
        try:
            empresa_id = request.args.get('empresa_id', type=int)
            periodo = request.args.get('periodo', default=None)
            
            indicadores = calcular_indicadores(empresa_id=empresa_id, periodo=periodo)
            
            return jsonify({
                "success": True,
                "data": indicadores
            }), 200
        
        except Exception as e:
            print(f"Error al calcular indicadores: {str(e)}")
            return jsonify({
                "success": False,
                "error": str(e)
            }), 500

    @app.route('/api/v1/indicadores/historico', methods=['GET'])
    def obtener_indicadores_historico():
        """
        Obtiene el histórico de un indicador específico
        
        Query params:
            - empresa_id: ID de la empresa (requerido)
            - indicador: Nombre del indicador (rr, ri, rrps, rrp, eficiencia, eficacia, oportunidad, tiempo_promedio)
            - meses: Cantidad de meses a retornar (por defecto 12)
        """
        try:
            empresa_id = request.args.get('empresa_id', type=int)
            indicador = request.args.get('indicador', default='eficiencia')
            meses = request.args.get('meses', default=12, type=int)
            
            if not empresa_id:
                return jsonify({
                    "success": False,
                    "error": "empresa_id es requerido"
                }), 400
            
            # Mapear nombre corto a descripción en la BD
            mapeo_desc = {
                'rr': 'RR',
                'ri': 'RI',
                'rrps': 'RRPS',
                'rrp': 'RRP',
                'eficiencia': 'Eficiencia',
                'eficacia': 'Eficacia',
                'oportunidad': 'Oportunidad',
                'tiempo_promedio': 'Tiempo Promedio'
            }
            
            indicador_desc = mapeo_desc.get(indicador, 'Eficiencia')
            
            print(f"📊 Obteniendo histórico: empresa_id={empresa_id}, indicador={indicador}, indicador_desc={indicador_desc}, meses={meses}")
            
            conn = get_connection()
            cursor = conn.cursor()
            
            # Consultar últimos N meses
            sql = f"""
            SELECT 
                periodo_indicador,
                valor,
                exigencia_minima,
                exigencia_maxima
            FROM indicadores_ntcs
            WHERE empresa_id = ? AND indicador_desc = ?
            ORDER BY periodo_indicador DESC
            OFFSET 0 ROWS FETCH NEXT {meses} ROWS ONLY
            """
            
            print(f"🔍 SQL Query: {sql}")
            print(f"🔍 Parámetros: empresa_id={empresa_id}, indicador_desc={indicador_desc}")
            
            cursor.execute(sql, (empresa_id, indicador_desc))
            rows = cursor.fetchall()
            
            print(f"📥 Rows encontradas: {len(rows)}")
            for row in rows:
                print(f"  - {row}")
            
            # Invertir para orden cronológico (más viejo a más nuevo)
            datos = []
            for row in reversed(rows):
                datos.append({
                    'periodo': row[0],
                    'valor': float(row[1]) if row[1] is not None else None,
                    'exigencia_minima': float(row[2]) if row[2] is not None else None,
                    'exigencia_maxima': float(row[3]) if row[3] is not None else None
                })
            
            cursor.close()
            conn.close()
            
            return jsonify({
                "success": True,
                "data": {
                    "indicador": indicador,
                    "empresa_id": empresa_id,
                    "datos": datos
                }
            }), 200
        
        except Exception as e:
            print(f"Error al obtener histórico de indicadores: {str(e)}")
            return jsonify({
                "success": False,
                "error": str(e)
            }), 500
