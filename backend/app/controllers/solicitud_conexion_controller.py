from flask import Blueprint, jsonify, request
from sqlalchemy import text
from app.db.connection import get_engine
from app.config import Config
from datetime import datetime

solicitud_conexion_bp = Blueprint("solicitud_conexion", __name__, url_prefix="/api/v1/solicitudes-conexion")

def get_db_engine():
    """Obtiene la conexión a la BD"""
    return get_engine(Config)

def convert_date(date_str):
    """Convierte fecha en formato DD-MM-YYYY o DD/MM/YYYY a formato YYYY-MM-DD para SQL Server"""
    if not date_str or date_str.strip() == '':
        return None
    
    try:
        # Intentar varios formatos
        for fmt in ['%d-%m-%Y', '%d/%m/%Y', '%Y-%m-%d', '%d/%m/%y', '%d-%m-%y']:
            try:
                return datetime.strptime(date_str.strip(), fmt).strftime('%Y-%m-%d')
            except ValueError:
                continue
        return None
    except:
        return None

@solicitud_conexion_bp.route("/bulk", methods=["POST"])
def cargar_solicitudes_bulk():
    """Carga múltiples solicitudes desde CSV en lote (reemplaza todos los registros existentes)"""
    try:
        data = request.get_json()
        
        if not data or 'records' not in data:
            return jsonify({"error": "Debe enviar un JSON con 'records'"}), 400
        
        records = data['records']
        
        if not records or len(records) == 0:
            return jsonify({"error": "No hay registros para cargar"}), 400
        
        engine = get_db_engine()
        
        # Conectar a la BD y ejecutar insert en lote
        with engine.begin() as connection:
            # TRUNCATE la tabla para eliminar todos los registros existentes
            connection.execute(text("TRUNCATE TABLE SOLICITUDES_CONEXION"))
            
            inserted_count = 0
            errors = []
            
            for idx, record in enumerate(records):
                try:
                    # Normalizar las claves a minúsculas para hacer case-insensitive
                    normalized_record = {k.lower(): v for k, v in record.items()}
                    
                    # Preparar los datos
                    id_emp_sol_pro = normalized_record.get('id_emp_sol_pro')
                    empresa_id = normalized_record.get('empresa_id')
                    solicitud = normalized_record.get('solicitud')
                    producto = normalized_record.get('producto')
                    empresa = normalized_record.get('empresa')
                    
                    if not id_emp_sol_pro:
                        errors.append(f"Fila {idx + 1}: falta id_emp_sol_pro")
                        continue
                    
                    # Validar que empresa_id no sea NULL/vacío (campo requerido)
                    if not empresa_id or str(empresa_id).strip() == '':
                        errors.append(f"Fila {idx + 1} ({id_emp_sol_pro}): empresa_id está vacío")
                        continue
                    
                    # Validar que ID_EMP_SOL_PRO sea la concatenación de: primeros 5 caracteres de empresa + solicitud + producto
                    if solicitud and producto and empresa:
                        empresa_prefijo = str(empresa).strip()[:5].upper()
                        solicitud_str = str(solicitud).strip()
                        producto_str = str(producto).strip()
                        id_esperado = empresa_prefijo + solicitud_str + producto_str
                        
                        if str(id_emp_sol_pro).strip() != id_esperado:
                            errors.append(f"Fila {idx + 1} ({id_emp_sol_pro}): ID_EMP_SOL_PRO debe ser {id_esperado} (primeros 5 caracteres de {empresa} + {solicitud} + {producto})")
                            continue
                    
                    # Mapear campos del CSV
                    columns = []
                    values = []
                    
                    # Convertir empresa_id a INT
                    try:
                        empresa_id_int = int(empresa_id) if empresa_id else None
                    except:
                        empresa_id_int = None
                    
                    if empresa_id_int is None:
                        errors.append(f"Fila {idx + 1} ({id_emp_sol_pro}): empresa_id no es un número válido: {empresa_id}")
                        continue
                    
                    # Agregar campos obligatorios
                    columns.append('id_emp_sol_pro')
                    values.append(id_emp_sol_pro)
                    columns.append('empresa_id')
                    values.append(empresa_id_int)
                    
                    field_mapping = {
                        'empresa': 'empresa',
                        'solicitud': 'solicitud',
                        'producto': 'producto',
                        'canal': 'canal',
                        'tipo_sol': 'tipo_sol',
                        'tipo_requerimiento': 'tipo_requerimiento',
                        'puntos_conexion': 'puntos_conexion',
                        'rut_cliente': 'rut_cliente',
                        'nombre_cliente': 'nombre_cliente',
                        'rut_contacto': 'rut_contacto',
                        'nombre_contacto': 'nombre_contacto',
                        'telefono': 'telefono',
                        'correo_electronico_principal': 'correo_electronico_principal',
                        'correo_electronico_alterno': 'correo_electronico_alterno',
                        'direccion': 'direccion',
                        'comuna': 'comuna',
                        'comuna_sec': 'comuna_sec',
                        'densidad': 'densidad',
                        'ingreso': 'ingreso',
                        'fecha': 'fecha',
                        'periodo_ingreso': 'periodo_ingreso',
                        'periodo_cierre': 'periodo_cierre',
                        'tarifa': 'tarifa',
                        'pot_ant': 'pot_ant',
                        'pot_nueva': 'pot_nueva',
                        'potencia_total': 'potencia_total',
                        'tramo_potencia': 'tramo_potencia',
                        'reinstalado': 'reinstalado',
                        'categoria': 'categoria',
                        'subcategoria': 'subcategoria',
                        'tipo_obra': 'tipo_obra',
                        'propiedad_acometida': 'propiedad_acometida',
                        'oficina': 'oficina',
                        'usuario': 'usuario',
                        'description': 'description',
                        'plazo_maximo_legal': 'plazo_maximo_legal'
                    }
                    
                    for csv_field, db_field in field_mapping.items():
                        if csv_field in normalized_record and normalized_record[csv_field]:
                            value = normalized_record[csv_field]
                            
                            # Convertir tipos de datos
                            if db_field in ['empresa_id', 'puntos_conexion', 'plazo_maximo_legal']:
                                try:
                                    value = int(value) if value else None
                                except:
                                    value = None
                            elif db_field in ['pot_ant', 'pot_nueva', 'potencia_total']:
                                try:
                                    value = float(value) if value else None
                                except:
                                    value = None
                            elif db_field in ['fecha', 'ingreso']:
                                # Convertir fechas
                                value = convert_date(value)
                            
                            if value is not None and value != '':
                                columns.append(db_field)
                                values.append(value)
                    
                    # Construir INSERT
                    if columns:
                        placeholders = ', '.join([':' + col for col in columns])
                        cols_str = ', '.join(columns)
                        sql = f"INSERT INTO SOLICITUDES_CONEXION ({cols_str}) VALUES ({placeholders})"
                        
                        params = {col: values[columns.index(col)] for col in columns}
                        connection.execute(text(sql), params)
                        inserted_count += 1
                
                except Exception as e:
                    errors.append(f"Fila {idx + 1}: {str(e)}")
        
        result = {
            "inserted": inserted_count,
            "total": len(records),
            "errors": errors if errors else None
        }
        
        return jsonify(result), 201
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@solicitud_conexion_bp.route("", methods=["GET"])
def obtener_solicitudes():
    """Obtiene solicitudes de conexión con filtros opcionales dinámicos por cualquier campo"""
    try:
        limit = request.args.get("limit", default=100, type=int)
        offset = request.args.get("offset", default=0, type=int)
        empresa_id = request.args.get("empresa_id", default=None, type=int)
        periodo = request.args.get("periodo", default=None, type=str)  # Formato: YYYY-MM
        
        # Campos de búsqueda específicos
        solicitud_search = request.args.get("solicitud", default=None, type=str)
        producto_search = request.args.get("producto", default=None, type=str)
        tipo_requerimiento = request.args.get("tipo_requerimiento", default=None, type=str)
        
        # Filtros dinámicos por columna (como en Excel)
        # Los parámetros vienen en formato: column_filtro=valor
        column_filters = {}
        for key, value in request.args.items():
            if key.startswith('filter_') and value and value.strip():
                column_name = key.replace('filter_', '')
                # Soportar múltiples valores separados por coma
                values = [v.strip() for v in value.split(',') if v.strip()]
                if values:
                    column_filters[column_name] = values
        
        engine = get_db_engine()
        
        with engine.connect() as connection:
            # Construir query con filtros opcionales
            where_conditions = []
            params = {"limit": limit, "offset": offset}
            
            if empresa_id:
                where_conditions.append("empresa_id = :empresa_id")
                params["empresa_id"] = empresa_id
            
            if periodo:
                # Filtrar por año y mes del campo ingreso (YYYY-MM)
                # Usar formato 'yyyy-MM' (minúsculas) en SQL Server
                where_conditions.append("FORMAT(ingreso, 'yyyy-MM') = :periodo")
                params["periodo"] = periodo
            
            if solicitud_search and solicitud_search.strip():
                # Búsqueda LIKE para solicitud (case-insensitive en SQL Server)
                where_conditions.append("solicitud LIKE :solicitud_search")
                params["solicitud_search"] = f"%{solicitud_search}%"
            
            if producto_search and producto_search.strip():
                # Búsqueda LIKE para producto (case-insensitive en SQL Server)
                where_conditions.append("producto LIKE :producto_search")
                params["producto_search"] = f"%{producto_search}%"
            
            if tipo_requerimiento and tipo_requerimiento.strip():
                # Filtro exacto para tipo_requerimiento
                where_conditions.append("tipo_requerimiento = :tipo_requerimiento")
                params["tipo_requerimiento"] = tipo_requerimiento
            
            # Agregar filtros dinámicos por columna
            for column, value in column_filters.items():
                # Validar que el nombre de columna sea válido (evitar SQL injection)
                valid_columns = [
                    'solicitud', 'producto', 'canal', 'tipo_sol', 'tipo_requerimiento',
                    'puntos_conexion', 'rut_cliente', 'nombre_cliente', 'rut_contacto',
                    'nombre_contacto', 'telefono', 'correo_electronico_principal',
                    'correo_electronico_alterno', 'direccion', 'comuna', 'comuna_sec',
                    'densidad', 'ingreso', 'fecha', 'periodo_ingreso', 'periodo_cierre',
                    'tarifa', 'pot_ant', 'pot_nueva', 'potencia_total',
                    'tramo_potencia', 'reinstalado', 'categoria', 'subcategoria',
                    'tipo_obra', 'propiedad_acometida', 'oficina', 'usuario', 'description',
                    'plazo_maximo_legal'
                ]
                
                if column in valid_columns and isinstance(value, list):
                    # Soportar múltiples valores con OR - búsqueda exacta
                    or_conditions = []
                    for idx, val in enumerate(value):
                        param_key = f"filter_{column}_{idx}"
                        or_conditions.append(f"{column} = :{param_key}")
                        params[param_key] = val
                    
                    if or_conditions:
                        where_conditions.append(f"({' OR '.join(or_conditions)})")
            
            where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""
            
            # Total de registros
            count_sql = f"SELECT COUNT(*) as total FROM SOLICITUDES_CONEXION {where_clause}"
            total_result = connection.execute(text(count_sql), params)
            total = total_result.scalar() or 0
            
            # Datos paginados
            sql = f"SELECT * FROM SOLICITUDES_CONEXION {where_clause} ORDER BY id_emp_sol_pro OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY"
            result = connection.execute(text(sql), params)
            
            solicitudes = []
            for row in result:
                solicitudes.append(dict(row._mapping))
        
        return jsonify({
            "data": solicitudes,
            "total": total,
            "limit": limit,
            "offset": offset
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@solicitud_conexion_bp.route("/tipos-requerimiento", methods=["GET"])
def obtener_tipos_requerimiento():
    """Obtiene los tipos de requerimiento únicos de la tabla SOLICITUDES_CONEXION"""
    try:
        engine = get_db_engine()
        
        with engine.connect() as connection:
            # Obtener tipos de requerimiento únicos y no vacíos, ordenados alfabéticamente
            sql = """
            SELECT DISTINCT tipo_requerimiento 
            FROM SOLICITUDES_CONEXION 
            WHERE tipo_requerimiento IS NOT NULL AND tipo_requerimiento != ''
            ORDER BY tipo_requerimiento ASC
            """
            result = connection.execute(text(sql))
            
            tipos = [row[0] for row in result]
        
        return jsonify({
            "data": tipos,
            "total": len(tipos)
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@solicitud_conexion_bp.route("/valores-columna/<columna>", methods=["GET"])
def obtener_valores_columna(columna):
    """Obtiene los valores únicos de una columna específica"""
    try:
        # Validar que el nombre de columna sea válido (evitar SQL injection)
        valid_columns = [
            'solicitud', 'producto', 'canal', 'tipo_sol', 'tipo_requerimiento',
            'puntos_conexion', 'rut_cliente', 'nombre_cliente', 'rut_contacto',
            'nombre_contacto', 'telefono', 'correo_electronico_principal',
            'correo_electronico_alterno', 'direccion', 'comuna', 'comuna_sec',
            'densidad', 'ingreso', 'fecha', 'periodo_ingreso', 'periodo_cierre',
            'tarifa', 'pot_ant', 'pot_nueva', 'potencia_total',
            'tramo_potencia', 'reinstalado', 'categoria', 'subcategoria',
            'tipo_obra', 'propiedad_acometida', 'oficina', 'usuario', 'description',
            'plazo_maximo_legal', 'empresa_id', 'id_emp_sol_pro', 'empresa'
        ]
        
        if columna not in valid_columns:
            return jsonify({"error": f"Columna no válida: {columna}"}), 400
        
        # Obtener parámetros de filtro de la query string
        empresa_id = request.args.get('empresa_id')
        periodo = request.args.get('periodo')
        
        # Construir filtros dinámicos desde query parameters
        filtros_dinamicos = {}
        for key, value in request.args.items():
            if key.startswith('filter_') and key not in ['empresa_id', 'periodo']:
                col_name = key.replace('filter_', '')
                if col_name in valid_columns:
                    filtros_dinamicos[col_name] = value
        
        engine = get_db_engine()
        
        with engine.connect() as connection:
            # Construir query base
            sql = f"""SELECT DISTINCT {columna} FROM SOLICITUDES_CONEXION WHERE {columna} IS NOT NULL AND {columna} != ''"""
            params = {}
            where_conditions = []
            
            # Agregar filtro de empresa_id
            if empresa_id:
                where_conditions.append("empresa_id = :empresa_id")
                params['empresa_id'] = empresa_id
            
            # Agregar filtro de período
            if periodo:
                where_conditions.append("FORMAT(ingreso, 'yyyy-MM') = :periodo")
                params['periodo'] = periodo
            
            # Agregar filtros dinámicos (multi-valor con OR)
            param_counter = 0
            for col_name, filter_value in filtros_dinamicos.items():
                if col_name != columna:  # No filtrar por la columna que estamos consultando
                    filter_values = [v.strip() for v in filter_value.split(',')]
                    or_conditions = []
                    for fv in filter_values:
                        param_name = f"filter_{param_counter}"
                        or_conditions.append(f"{col_name} = :{param_name}")
                        params[param_name] = fv
                        param_counter += 1
                    if or_conditions:
                        where_conditions.append(f"({' OR '.join(or_conditions)})")
            
            # Agregar condiciones WHERE
            if where_conditions:
                sql += " AND " + " AND ".join(where_conditions)
            
            sql += f" ORDER BY {columna} ASC"
            
            # Ejecutar query con parámetros
            result = connection.execute(text(sql), params)
            valores = [row[0] for row in result]
        
        return jsonify({
            "data": valores,
            "total": len(valores)
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@solicitud_conexion_bp.route("/delete-all", methods=["DELETE"])
def eliminar_todas_solicitudes():
    """Elimina todos los registros de una empresa y período específicos"""
    try:
        # Obtener parámetros de query
        empresa_id = request.args.get("empresa_id", type=int)
        periodo = request.args.get("periodo", default=None, type=str)  # Formato: YYYY-MM
        
        engine = get_db_engine()
        
        with engine.begin() as connection:
            # Construir condiciones WHERE
            where_conditions = []
            params = {}
            
            if empresa_id:
                where_conditions.append("empresa_id = :empresa_id")
                params["empresa_id"] = empresa_id
            
            if periodo:
                where_conditions.append("FORMAT(ingreso, 'yyyy-MM') = :periodo")
                params["periodo"] = periodo
            
            # Contar registros antes de eliminar
            where_clause = "WHERE " + " AND ".join(where_conditions) if where_conditions else ""
            count_result = connection.execute(text(f"SELECT COUNT(*) as total FROM SOLICITUDES_CONEXION {where_clause}"), params)
            total_antes = count_result.scalar() or 0
            
            # Eliminar registros
            if where_conditions:
                delete_sql = f"DELETE FROM SOLICITUDES_CONEXION {where_clause}"
                connection.execute(text(delete_sql), params)
            else:
                # Si no hay condiciones, no eliminar nada (seguridad)
                return jsonify({
                    "error": "Debe especificar al menos empresa_id o periodo"
                }), 400
        
        return jsonify({
            "message": f"Se eliminaron {total_antes} registros exitosamente",
            "deleted_count": total_antes
        }), 200
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
