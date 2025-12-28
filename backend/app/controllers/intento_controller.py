from flask import Blueprint, request, jsonify
import csv
from sqlalchemy import text
from app.db.connection import get_engine
from app.config import Config
from datetime import datetime
import io

bp = Blueprint('intento_controller', __name__, url_prefix='/api/v1/intentos-conexion')

def get_db_engine():
    """Obtiene la conexión a la BD"""
    return get_engine(Config)

def get_csv_value(row, *possible_keys, default=''):
    """Obtiene un valor del CSV tratando de múltiples claves posibles"""
    for key in possible_keys:
        if key in row and row[key]:
            value = row[key]
            if isinstance(value, str):
                return value.strip()
            return value
    return default

def normalize_row(row):
    """Normaliza los nombres de columnas del CSV para manejar variaciones de formato"""
    # Mantener la fila original pero agregar versiones normalizadas como claves alternativas
    normalized = dict(row)  # Copiar todos los datos originales
    
    for key, value in row.items():
        if not key:
            continue
        # Normalizar claves para manejar paréntesis - crear alias para acceso más fácil
        if '(' in key or '(dias)' in key:
            normalized_key = key.replace('(dias)', '').replace('(', '').replace(')', '').strip()
            # Agregar la clave normalizada si no existe
            if normalized_key and normalized_key not in normalized:
                normalized[normalized_key] = value
    
    return normalized

def safe_get(row, *possible_keys, default=''):
    """Obtiene seguramente un valor del row probando múltiples claves"""
    for key in possible_keys:
        value = row.get(key, '')
        if value and (isinstance(value, str) and value.strip() or not isinstance(value, str)):
            return value.strip() if isinstance(value, str) else value
    return default

def parse_int(value, default=0):
    """Convierte valor a int"""
    try:
        if isinstance(value, str):
            value = value.strip()
            if value and value != '-':
                return int(value)
        return default
    except:
        return default

def parse_float(value, default=0):
    """Convierte valor a float"""
    try:
        if isinstance(value, str):
            value = value.strip()
            if value and value != '-':
                return float(value)
        return default
    except:
        return default

def parse_date(value):
    """Convierte fecha de DD-MM-YYYY a YYYY-MM-DD para SQL Server"""
    if not value:
        return None
    
    value_str = value.strip() if isinstance(value, str) else str(value).strip()
    
    if not value_str or value_str in ['01-01-2000', '00-01-1900', '01/01/2000', '00/01/1900']:
        return None
    
    try:
        # Intenta convertir de DD-MM-YYYY o DD/MM/YYYY a YYYY-MM-DD
        if '-' in value_str:
            parts = value_str.split('-')
        elif '/' in value_str:
            parts = value_str.split('/')
        else:
            return None
        
        if len(parts) == 3:
            day, month, year = parts[0].strip(), parts[1].strip(), parts[2].strip()
            # Validar que sean números válidos
            day_int = int(day)
            month_int = int(month)
            year_int = int(year)
            
            # Validar rangos
            if day_int < 1 or day_int > 31 or month_int < 1 or month_int > 12 or year_int < 1900 or year_int > 2100:
                return None
            
            # Convertir a formato YYYY-MM-DD
            return f"{year_int:04d}-{month_int:02d}-{day_int:02d}"
        return None
    except Exception as e:
        print(f"DEBUG: Error parseando fecha '{value}': {str(e)}")
        return None

@bp.route('/upload', methods=['POST'])
def upload_intento():
    """Carga un archivo CSV de intentos de conexión"""
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    periodo = request.form.get('periodo')  # Obtener el período del formulario
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not file.filename.endswith('.csv'):
        return jsonify({'error': 'Only CSV files are allowed'}), 400
    
    try:
        # Leer el contenido del archivo
        stream = io.StringIO(file.stream.read().decode("UTF8"), newline=None)
        reader = csv.DictReader(stream)
        
        if not reader:
            return jsonify({'error': 'CSV file is empty'}), 400
        
        # Obtener conexión
        engine = get_db_engine()
        
        print(f"DEBUG: Iniciando lectura del CSV")
        
        errors = []
        insertados = 0
        
        with engine.begin() as conn:
            for idx, row in enumerate(reader, start=2):
                try:
                    # Normalizar nombres de columnas del CSV
                    row = normalize_row(row)
                    
                    # Validar campos requeridos
                    if not row.get('ID_EMP_SOL_PRO'):
                        errors.append({'row': idx, 'message': 'Campo ID_EMP_SOL_PRO es requerido'})
                        continue
                    
                    id_emp = row.get('ID_EMP_SOL_PRO', '').strip()
                    print(f"DEBUG: Procesando fila {idx}: {id_emp}")
                    
                    # Obtener empresa_id desde solicitudes_conexion basándose en Solicitud
                    empresa_id = None
                    solicitud_valor = row.get('Solicitud', '').strip() if row.get('Solicitud') else None
                    
                    if solicitud_valor and solicitud_valor != '':
                        try:
                            # Intentar con búsqueda directa de VARCHAR - normalizar valores
                            empresa_query = text("SELECT TOP 1 empresa_id FROM solicitudes_conexion WHERE RTRIM(LTRIM(CAST(solicitud AS VARCHAR))) = :solicitud")
                            empresa_result = conn.execute(empresa_query, {'solicitud': solicitud_valor}).fetchone()
                            if empresa_result:
                                empresa_id = empresa_result[0]
                                print(f"DEBUG: Encontrada empresa_id={empresa_id} para solicitud '{solicitud_valor}'")
                            else:
                                print(f"Info: No se encontró empresa_id para solicitud '{solicitud_valor}'")
                        except Exception as query_error:
                            print(f"Warning: Error al obtener empresa_id para solicitud '{solicitud_valor}': {str(query_error)}")
                    
                    # Verificar si ya existe
                    check_query = text("SELECT COUNT(*) as cnt FROM intentos_conexion WHERE ID_EMP_SOL_PRO = :id")
                    result = conn.execute(check_query, {'id': id_emp}).fetchone()
                    existe = result[0] > 0 if result else False
                    
                    if existe:
                        # Actualizar
                        update_query = text("""
                            UPDATE intentos_conexion SET
                                EMPRESA = :empresa,
                                empresa_id = :empresa_id,
                                Solicitud = :solicitud,
                                TipoSolicitud = :tipo_solicitud,
                                Producto = :producto,
                                SolicitudProducto = :solicitud_producto,
                                Intentos = :intentos,
                                nuTOrdenCliente = :nu_orden_cliente,
                                Fcrea1 = :fcrea1, Fexecu1 = :fexecu1, nuTOrdenIntento1_dias = :nu_intento1_dias,
                                Causal1 = :causal1, UnidadTrab1 = :unidad_trab1, Contratista1 = :contratista1,
                                Fcrea2 = :fcrea2, Fexecu2 = :fexecu2, nuTOrdenIntento2_dias = :nu_intento2_dias,
                                Causal2 = :causal2, UnidadTrab2 = :unidad_trab2, Contratista2 = :contratista2,
                                Fcrea3 = :fcrea3, Fexecu3 = :fexecu3, nuTOrdenIntento3_dias = :nu_intento3_dias,
                                Causal3 = :causal3, UnidadTrab3 = :unidad_trab3, Contratista3 = :contratista3,
                                Fcrea4 = :fcrea4, Fexecu4 = :fexecu4, nuTOrdenIntento4_dias = :nu_intento4_dias,
                                Causal4 = :causal4, UnidadTrab4 = :unidad_trab4, Contratista4 = :contratista4,
                                Fcrea5 = :fcrea5, Fexecu5 = :fexecu5, nuTOrdenIntento5_dias = :nu_intento5_dias,
                                Causal5 = :causal5, UnidadTrab5 = :unidad_trab5, Contratista5 = :contratista5,
                                PromedioIntentos_dias = :promedio_dias, FechaPrimOT = :fecha_prim_ot,
                                FechaPago = :fecha_pago, MontoPago = :monto_pago, CuponPago = :cupon_pago,
                                TUltimoIntento = :ultimo_intento, periodo = :periodo, fecha_actualizacion = GETDATE()
                            WHERE ID_EMP_SOL_PRO = :id
                        """)
                        
                        conn.execute(update_query, {
                            'empresa': row.get('EMPRESA', '').strip(),
                            'empresa_id': empresa_id,
                            'solicitud': row.get('Solicitud', '').strip(),
                            'tipo_solicitud': row.get('TipoSolicitud', '').strip(),
                            'producto': row.get('Producto', '').strip(),
                            'solicitud_producto': row.get('Solicitud-Producto', '').strip(),
                            'intentos': parse_int(row.get('Intentos')),
                            'nu_orden_cliente': row.get('nuTOrdenCliente', '').strip(),
                            'fcrea1': parse_date(row.get('Fcrea1')), 'fexecu1': parse_date(row.get('Fexecu1')),
                            'nu_intento1_dias': parse_int(row.get('nuTOrdenIntento1(dias)')),
                            'causal1': row.get('Causal1', '').strip(), 'unidad_trab1': row.get('UnidadTrab1', '').strip(),
                            'contratista1': row.get('Contratista1', '').strip(),
                            'fcrea2': parse_date(row.get('Fcrea2')), 'fexecu2': parse_date(row.get('Fexecu2')),
                            'nu_intento2_dias': parse_int(row.get('nuTOrdenIntento2(dias)')),
                            'causal2': row.get('Causal2', '').strip(), 'unidad_trab2': row.get('UnidadTrab2', '').strip(),
                            'contratista2': row.get('Contratista2', '').strip(),
                            'fcrea3': parse_date(row.get('Fcrea3')), 'fexecu3': parse_date(row.get('Fexecu3')),
                            'nu_intento3_dias': parse_int(row.get('nuTOrdenIntento3(dias)') or row.get('nuTOrdenIntento3')),
                            'causal3': row.get('Causal3', '').strip(), 'unidad_trab3': row.get('UnidadTrab3', '').strip(),
                            'contratista3': row.get('Contratista3', '').strip(),
                            'fcrea4': parse_date(row.get('Fcrea4')), 'fexecu4': parse_date(row.get('Fexecu4')),
                            'nu_intento4_dias': parse_int(row.get('nuTOrdenIntento4(dias)')),
                            'causal4': row.get('Causal4', '').strip(), 'unidad_trab4': row.get('UnidadTrab4', '').strip(),
                            'contratista4': row.get('Contratista4', '').strip(),
                            'fcrea5': parse_date(row.get('Fcrea5')), 'fexecu5': parse_date(row.get('Fexecu5')),
                            'nu_intento5_dias': parse_int(row.get('nuTOrdenIntento5(dias)')),
                            'causal5': row.get('Causal5', '').strip(), 'unidad_trab5': row.get('UnidadTrab5', '').strip(),
                            'contratista5': row.get('Contratista5', '').strip(),
                            'promedio_dias': parse_float(row.get('PromedioIntentos(dias)')),
                            'fecha_prim_ot': parse_date(row.get('FechaPrimOT')), 'fecha_pago': parse_date(row.get('FechaPago')),
                            'monto_pago': parse_float(row.get('MontoPago')), 'cupon_pago': row.get('CuponPago', '').strip(),
                            'ultimo_intento': parse_int(row.get('TUltimoIntento')),
                            'periodo': periodo,
                            'id': id_emp
                        })
                        # Insertar
                        insert_query = text("""
                            INSERT INTO intentos_conexion (
                                ID_EMP_SOL_PRO, EMPRESA, empresa_id, Solicitud, TipoSolicitud, Producto,
                                SolicitudProducto, Intentos, nuTOrdenCliente,
                                Fcrea1, Fexecu1, nuTOrdenIntento1_dias, Causal1, UnidadTrab1, Contratista1,
                                Fcrea2, Fexecu2, nuTOrdenIntento2_dias, Causal2, UnidadTrab2, Contratista2,
                                Fcrea3, Fexecu3, nuTOrdenIntento3_dias, Causal3, UnidadTrab3, Contratista3,
                                Fcrea4, Fexecu4, nuTOrdenIntento4_dias, Causal4, UnidadTrab4, Contratista4,
                                Fcrea5, Fexecu5, nuTOrdenIntento5_dias, Causal5, UnidadTrab5, Contratista5,
                                PromedioIntentos_dias, FechaPrimOT, FechaPago, MontoPago, CuponPago, TUltimoIntento, periodo
                            ) VALUES (
                                :id, :empresa, :empresa_id, :solicitud, :tipo_solicitud, :producto,
                                :solicitud_producto, :intentos, :nu_orden_cliente,
                                :fcrea1, :fexecu1, :nu_intento1_dias, :causal1, :unidad_trab1, :contratista1,
                                :fcrea2, :fexecu2, :nu_intento2_dias, :causal2, :unidad_trab2, :contratista2,
                                :fcrea3, :fexecu3, :nu_intento3_dias, :causal3, :unidad_trab3, :contratista3,
                                :fcrea4, :fexecu4, :nu_intento4_dias, :causal4, :unidad_trab4, :contratista4,
                                :fcrea5, :fexecu5, :nu_intento5_dias, :causal5, :unidad_trab5, :contratista5,
                                :promedio_dias, :fecha_prim_ot, :fecha_pago, :monto_pago, :cupon_pago, :ultimo_intento, :periodo
                            )
                        """)
                        
                        conn.execute(insert_query, {
                            'id': id_emp,
                            'empresa': row.get('EMPRESA', '').strip(),
                            'empresa_id': empresa_id,
                            'solicitud': row.get('Solicitud', '').strip(),
                            'tipo_solicitud': row.get('TipoSolicitud', '').strip(),
                            'producto': row.get('Producto', '').strip(),
                            'solicitud_producto': row.get('Solicitud-Producto', '').strip(),
                            'intentos': parse_int(row.get('Intentos')),
                            'nu_orden_cliente': row.get('nuTOrdenCliente', '').strip(),
                            'fcrea1': parse_date(row.get('Fcrea1')), 'fexecu1': parse_date(row.get('Fexecu1')),
                            'nu_intento1_dias': parse_int(row.get('nuTOrdenIntento1(dias)')),
                            'causal1': row.get('Causal1', '').strip(), 'unidad_trab1': row.get('UnidadTrab1', '').strip(),
                            'contratista1': row.get('Contratista1', '').strip(),
                            'fcrea2': parse_date(row.get('Fcrea2')), 'fexecu2': parse_date(row.get('Fexecu2')),
                            'nu_intento2_dias': parse_int(row.get('nuTOrdenIntento2(dias)')),
                            'causal2': row.get('Causal2', '').strip(), 'unidad_trab2': row.get('UnidadTrab2', '').strip(),
                            'contratista2': row.get('Contratista2', '').strip(),
                            'fcrea3': parse_date(row.get('Fcrea3')), 'fexecu3': parse_date(row.get('Fexecu3')),
                            'nu_intento3_dias': parse_int(row.get('nuTOrdenIntento3(dias)') or row.get('nuTOrdenIntento3')),
                            'causal3': row.get('Causal3', '').strip(), 'unidad_trab3': row.get('UnidadTrab3', '').strip(),
                            'contratista3': row.get('Contratista3', '').strip(),
                            'fcrea4': parse_date(row.get('Fcrea4')), 'fexecu4': parse_date(row.get('Fexecu4')),
                            'nu_intento4_dias': parse_int(row.get('nuTOrdenIntento4(dias)')),
                            'causal4': row.get('Causal4', '').strip(), 'unidad_trab4': row.get('UnidadTrab4', '').strip(),
                            'contratista4': row.get('Contratista4', '').strip(),
                            'fcrea5': parse_date(row.get('Fcrea5')), 'fexecu5': parse_date(row.get('Fexecu5')),
                            'nu_intento5_dias': parse_int(row.get('nuTOrdenIntento5(dias)')),
                            'causal5': row.get('Causal5', '').strip(), 'unidad_trab5': row.get('UnidadTrab5', '').strip(),
                            'contratista5': row.get('Contratista5', '').strip(),
                            'promedio_dias': parse_float(row.get('PromedioIntentos(dias)')),
                            'fecha_prim_ot': parse_date(row.get('FechaPrimOT')), 'fecha_pago': parse_date(row.get('FechaPago')),
                            'monto_pago': parse_float(row.get('MontoPago')), 'cupon_pago': row.get('CuponPago', '').strip(),
                            'ultimo_intento': parse_int(row.get('TUltimoIntento')),
                            'periodo': periodo
                        })
                    
                    insertados += 1
                    
                except Exception as e:
                    errors.append({'row': idx, 'message': str(e)})
        
        print(f"DEBUG: Completado. Total insertados: {insertados}, Total errores: {len(errors)}")
        
        mensaje = f'Se cargaron {insertados} registros'
        if errors:
            mensaje += f' y se encontraron {len(errors)} errores'
        
        return jsonify({
            'message': mensaje,
            'insertados': insertados,
            'errors': errors if errors else None,
            'total_procesados': len(reader)
        }), 200 if not errors else 207
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/bulk', methods=['POST'])
def bulk_upload_intento():
    """Carga múltiples registros de intentos de conexión desde JSON"""
    
    data = request.get_json()
    
    if not data or 'records' not in data:
        return jsonify({'error': 'No records provided'}), 400
    
    records = data.get('records', [])
    periodo = data.get('periodo')  # Obtener el período del JSON
    
    if not records:
        return jsonify({'error': 'Records array is empty'}), 400
    
    print(f"DEBUG: Recibidos {len(records)} registros para insertar")
    
    try:
        # Obtener conexión
        engine = get_db_engine()
        
        errors = []
        inserted = 0
        
        with engine.begin() as conn:
            for idx, row in enumerate(records, start=1):
                try:
                    # Normalizar nombres de columnas del CSV
                    row = normalize_row(row)
                    
                    # Validar campos requeridos
                    if not row.get('ID_EMP_SOL_PRO'):
                        errors.append({'row': idx, 'message': 'Campo ID_EMP_SOL_PRO es requerido'})
                        continue
                    
                    id_emp = row.get('ID_EMP_SOL_PRO', '').strip() if isinstance(row.get('ID_EMP_SOL_PRO'), str) else str(row.get('ID_EMP_SOL_PRO', ''))
                    print(f"DEBUG: Procesando registro {idx}: {id_emp}")
                    print(f"DEBUG: Keys disponibles en row: {list(row.keys())[:10]}...")  # Mostrar primeras 10 keys
                    
                    # Obtener empresa_id desde solicitudes_conexion basándose en Solicitud
                    empresa_id = None
                    solicitud_valor = safe_get(row, 'Solicitud', default='').strip()
                    
                    if solicitud_valor:
                        try:
                            # Intentar con búsqueda directa de VARCHAR - normalizar valores
                            empresa_query = text("SELECT TOP 1 empresa_id FROM solicitudes_conexion WHERE RTRIM(LTRIM(CAST(solicitud AS VARCHAR))) = :solicitud")
                            empresa_result = conn.execute(empresa_query, {'solicitud': solicitud_valor}).fetchone()
                            if empresa_result:
                                empresa_id = empresa_result[0]
                                print(f"DEBUG: Encontrada empresa_id={empresa_id} para solicitud '{solicitud_valor}'")
                            else:
                                print(f"DEBUG: No se encontró empresa_id para solicitud '{solicitud_valor}'")
                        except Exception as query_error:
                            print(f"DEBUG ERROR: Error al obtener empresa_id: {str(query_error)}")
                    
                    # Verificar si ya existe
                    check_query = text("SELECT COUNT(*) as cnt FROM intentos_conexion WHERE ID_EMP_SOL_PRO = :id")
                    result = conn.execute(check_query, {'id': id_emp}).fetchone()
                    existe = result[0] > 0 if result else False
                    
                    print(f"DEBUG: Registro {idx} {'existe' if existe else 'no existe'}, insertando...")
                    if existe:
                        # Actualizar
                        update_query = text("""
                            UPDATE intentos_conexion SET
                                EMPRESA = :empresa,
                                empresa_id = :empresa_id,
                                Solicitud = :solicitud,
                                TipoSolicitud = :tipo_solicitud,
                                Producto = :producto,
                                SolicitudProducto = :solicitud_producto,
                                Intentos = :intentos,
                                nuTOrdenCliente = :nu_orden_cliente,
                                Fcrea1 = :fcrea1, Fexecu1 = :fexecu1, nuTOrdenIntento1_dias = :nu_intento1_dias,
                                Causal1 = :causal1, UnidadTrab1 = :unidad_trab1, Contratista1 = :contratista1,
                                Fcrea2 = :fcrea2, Fexecu2 = :fexecu2, nuTOrdenIntento2_dias = :nu_intento2_dias,
                                Causal2 = :causal2, UnidadTrab2 = :unidad_trab2, Contratista2 = :contratista2,
                                Fcrea3 = :fcrea3, Fexecu3 = :fexecu3, nuTOrdenIntento3_dias = :nu_intento3_dias,
                                Causal3 = :causal3, UnidadTrab3 = :unidad_trab3, Contratista3 = :contratista3,
                                Fcrea4 = :fcrea4, Fexecu4 = :fexecu4, nuTOrdenIntento4_dias = :nu_intento4_dias,
                                Causal4 = :causal4, UnidadTrab4 = :unidad_trab4, Contratista4 = :contratista4,
                                Fcrea5 = :fcrea5, Fexecu5 = :fexecu5, nuTOrdenIntento5_dias = :nu_intento5_dias,
                                Causal5 = :causal5, UnidadTrab5 = :unidad_trab5, Contratista5 = :contratista5,
                                PromedioIntentos_dias = :promedio_dias, FechaPrimOT = :fecha_prim_ot,
                                FechaPago = :fecha_pago, MontoPago = :monto_pago, CuponPago = :cupon_pago,
                                TUltimoIntento = :ultimo_intento, periodo = :periodo, fecha_actualizacion = GETDATE()
                            WHERE ID_EMP_SOL_PRO = :id
                        """)
                        
                        conn.execute(update_query, {
                            'empresa': row.get('EMPRESA', '').strip() if row.get('EMPRESA') else '',
                            'empresa_id': empresa_id,
                            'solicitud': row.get('Solicitud', '').strip() if row.get('Solicitud') else '',
                            'tipo_solicitud': row.get('TipoSolicitud', '').strip() if row.get('TipoSolicitud') else '',
                            'producto': row.get('Producto', '').strip() if row.get('Producto') else '',
                            'solicitud_producto': row.get('Solicitud-Producto', '').strip() if row.get('Solicitud-Producto') else '',
                            'intentos': parse_int(row.get('Intentos')),
                            'nu_orden_cliente': row.get('nuTOrdenCliente', '').strip() if row.get('nuTOrdenCliente') else '',
                            'fcrea1': parse_date(row.get('Fcrea1')), 'fexecu1': parse_date(row.get('Fexecu1')),
                            'nu_intento1_dias': parse_int(row.get('nuTOrdenIntento1(dias)')),
                            'causal1': row.get('Causal1', '').strip() if row.get('Causal1') else '', 'unidad_trab1': row.get('UnidadTrab1', '').strip() if row.get('UnidadTrab1') else '',
                            'contratista1': row.get('Contratista1', '').strip() if row.get('Contratista1') else '',
                            'fcrea2': parse_date(row.get('Fcrea2')), 'fexecu2': parse_date(row.get('Fexecu2')),
                            'nu_intento2_dias': parse_int(row.get('nuTOrdenIntento2(dias)')),
                            'causal2': row.get('Causal2', '').strip() if row.get('Causal2') else '', 'unidad_trab2': row.get('UnidadTrab2', '').strip() if row.get('UnidadTrab2') else '',
                            'contratista2': row.get('Contratista2', '').strip() if row.get('Contratista2') else '',
                            'fcrea3': parse_date(row.get('Fcrea3')), 'fexecu3': parse_date(row.get('Fexecu3')),
                            'nu_intento3_dias': parse_int(row.get('nuTOrdenIntento3(dias)') or row.get('nuTOrdenIntento3')),
                            'causal3': row.get('Causal3', '').strip() if row.get('Causal3') else '', 'unidad_trab3': row.get('UnidadTrab3', '').strip() if row.get('UnidadTrab3') else '',
                            'contratista3': row.get('Contratista3', '').strip() if row.get('Contratista3') else '',
                            'fcrea4': parse_date(row.get('Fcrea4')), 'fexecu4': parse_date(row.get('Fexecu4')),
                            'nu_intento4_dias': parse_int(row.get('nuTOrdenIntento4(dias)')),
                            'causal4': row.get('Causal4', '').strip() if row.get('Causal4') else '', 'unidad_trab4': row.get('UnidadTrab4', '').strip() if row.get('UnidadTrab4') else '',
                            'contratista4': row.get('Contratista4', '').strip() if row.get('Contratista4') else '',
                            'fcrea5': parse_date(row.get('Fcrea5')), 'fexecu5': parse_date(row.get('Fexecu5')),
                            'nu_intento5_dias': parse_int(row.get('nuTOrdenIntento5(dias)')),
                            'causal5': row.get('Causal5', '').strip() if row.get('Causal5') else '', 'unidad_trab5': row.get('UnidadTrab5', '').strip() if row.get('UnidadTrab5') else '',
                            'contratista5': row.get('Contratista5', '').strip() if row.get('Contratista5') else '',
                            'promedio_dias': parse_float(row.get('PromedioIntentos(dias)')),
                            'fecha_prim_ot': parse_date(row.get('FechaPrimOT')), 'fecha_pago': parse_date(row.get('FechaPago')),
                            'monto_pago': parse_float(row.get('MontoPago')), 'cupon_pago': row.get('CuponPago', '').strip() if row.get('CuponPago') else '',
                            'ultimo_intento': parse_int(row.get('TUltimoIntento')),
                            'periodo': periodo,
                            'id': id_emp
                        })
                    else:
                        # Insertar
                        insert_query = text("""
                            INSERT INTO intentos_conexion (
                                ID_EMP_SOL_PRO, EMPRESA, empresa_id, Solicitud, TipoSolicitud, Producto,
                                SolicitudProducto, Intentos, nuTOrdenCliente,
                                Fcrea1, Fexecu1, nuTOrdenIntento1_dias, Causal1, UnidadTrab1, Contratista1,
                                Fcrea2, Fexecu2, nuTOrdenIntento2_dias, Causal2, UnidadTrab2, Contratista2,
                                Fcrea3, Fexecu3, nuTOrdenIntento3_dias, Causal3, UnidadTrab3, Contratista3,
                                Fcrea4, Fexecu4, nuTOrdenIntento4_dias, Causal4, UnidadTrab4, Contratista4,
                                Fcrea5, Fexecu5, nuTOrdenIntento5_dias, Causal5, UnidadTrab5, Contratista5,
                                PromedioIntentos_dias, FechaPrimOT, FechaPago, MontoPago, CuponPago, TUltimoIntento, periodo
                            ) VALUES (
                                :id, :empresa, :empresa_id, :solicitud, :tipo_solicitud, :producto,
                                :solicitud_producto, :intentos, :nu_orden_cliente,
                                :fcrea1, :fexecu1, :nu_intento1_dias, :causal1, :unidad_trab1, :contratista1,
                                :fcrea2, :fexecu2, :nu_intento2_dias, :causal2, :unidad_trab2, :contratista2,
                                :fcrea3, :fexecu3, :nu_intento3_dias, :causal3, :unidad_trab3, :contratista3,
                                :fcrea4, :fexecu4, :nu_intento4_dias, :causal4, :unidad_trab4, :contratista4,
                                :fcrea5, :fexecu5, :nu_intento5_dias, :causal5, :unidad_trab5, :contratista5,
                                :promedio_dias, :fecha_prim_ot, :fecha_pago, :monto_pago, :cupon_pago, :ultimo_intento, :periodo
                            )
                        """)
                        
                        conn.execute(insert_query, {
                            'id': id_emp,
                            'empresa': row.get('EMPRESA', '').strip() if row.get('EMPRESA') else '',
                            'empresa_id': empresa_id,
                            'solicitud': row.get('Solicitud', '').strip() if row.get('Solicitud') else '',
                            'tipo_solicitud': row.get('TipoSolicitud', '').strip() if row.get('TipoSolicitud') else '',
                            'producto': row.get('Producto', '').strip() if row.get('Producto') else '',
                            'solicitud_producto': row.get('Solicitud-Producto', '').strip() if row.get('Solicitud-Producto') else '',
                            'intentos': parse_int(row.get('Intentos')),
                            'nu_orden_cliente': row.get('nuTOrdenCliente', '').strip() if row.get('nuTOrdenCliente') else '',
                            'fcrea1': parse_date(row.get('Fcrea1')), 'fexecu1': parse_date(row.get('Fexecu1')),
                            'nu_intento1_dias': parse_int(row.get('nuTOrdenIntento1(dias)')),
                            'causal1': row.get('Causal1', '').strip() if row.get('Causal1') else '', 'unidad_trab1': row.get('UnidadTrab1', '').strip() if row.get('UnidadTrab1') else '',
                            'contratista1': row.get('Contratista1', '').strip() if row.get('Contratista1') else '',
                            'fcrea2': parse_date(row.get('Fcrea2')), 'fexecu2': parse_date(row.get('Fexecu2')),
                            'nu_intento2_dias': parse_int(row.get('nuTOrdenIntento2(dias)')),
                            'causal2': row.get('Causal2', '').strip() if row.get('Causal2') else '', 'unidad_trab2': row.get('UnidadTrab2', '').strip() if row.get('UnidadTrab2') else '',
                            'contratista2': row.get('Contratista2', '').strip() if row.get('Contratista2') else '',
                            'fcrea3': parse_date(row.get('Fcrea3')), 'fexecu3': parse_date(row.get('Fexecu3')),
                            'nu_intento3_dias': parse_int(row.get('nuTOrdenIntento3(dias)') or row.get('nuTOrdenIntento3')),
                            'causal3': row.get('Causal3', '').strip() if row.get('Causal3') else '', 'unidad_trab3': row.get('UnidadTrab3', '').strip() if row.get('UnidadTrab3') else '',
                            'contratista3': row.get('Contratista3', '').strip() if row.get('Contratista3') else '',
                            'fcrea4': parse_date(row.get('Fcrea4')), 'fexecu4': parse_date(row.get('Fexecu4')),
                            'nu_intento4_dias': parse_int(row.get('nuTOrdenIntento4(dias)')),
                            'causal4': row.get('Causal4', '').strip() if row.get('Causal4') else '', 'unidad_trab4': row.get('UnidadTrab4', '').strip() if row.get('UnidadTrab4') else '',
                            'contratista4': row.get('Contratista4', '').strip() if row.get('Contratista4') else '',
                            'fcrea5': parse_date(row.get('Fcrea5')), 'fexecu5': parse_date(row.get('Fexecu5')),
                            'nu_intento5_dias': parse_int(row.get('nuTOrdenIntento5(dias)')),
                            'causal5': row.get('Causal5', '').strip() if row.get('Causal5') else '', 'unidad_trab5': row.get('UnidadTrab5', '').strip() if row.get('UnidadTrab5') else '',
                            'contratista5': row.get('Contratista5', '').strip() if row.get('Contratista5') else '',
                            'promedio_dias': parse_float(row.get('PromedioIntentos(dias)')),
                            'fecha_prim_ot': parse_date(row.get('FechaPrimOT')), 'fecha_pago': parse_date(row.get('FechaPago')),
                            'monto_pago': parse_float(row.get('MontoPago')), 'cupon_pago': row.get('CuponPago', '').strip() if row.get('CuponPago') else '',
                            'ultimo_intento': parse_int(row.get('TUltimoIntento')),
                            'periodo': periodo
                        })
                    
                    inserted += 1
                    print(f"DEBUG: Registro {idx} insertado/actualizado correctamente")
                    
                except Exception as e:
                    print(f"DEBUG: Error en registro {idx}: {str(e)}")
                    errors.append({'row': idx, 'message': str(e)})
        
        print(f"DEBUG: Total insertados: {inserted}, Total errores: {len(errors)}")
        return jsonify({
            'inserted': inserted,
            'errors': errors if errors else None,
            'total': len(records)
        }), 200 if not errors else 207
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('', methods=['GET'])
def obtener_intentos():
    """Obtiene intentos de conexión con filtros opcionales"""
    try:
        limit = request.args.get("limit", default=100, type=int)
        offset = request.args.get("offset", default=0, type=int)
        empresa_id = request.args.get("empresa_id", default=None, type=int)
        periodo = request.args.get("periodo", default=None, type=str)  # Formato: YYYY-MM
        
        # Filtros dinámicos por columna
        column_filters = {}
        for key, value in request.args.items():
            if key.startswith('filter_') and value and value.strip():
                column_name = key.replace('filter_', '')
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
                # Filtrar por año y mes del campo Fcrea1
                where_conditions.append("FORMAT(Fcrea1, 'yyyy-MM') = :periodo")
                params["periodo"] = periodo
            
            # Agregar filtros dinámicos por columna
            for column, values in column_filters.items():
                placeholders = [f":val_{i}" for i in range(len(values))]
                where_conditions.append(f"{column} IN ({','.join(placeholders)})")
                for i, val in enumerate(values):
                    params[f"val_{i}"] = val
            
            # Construir query final
            where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
            
            query = text(f"""
                SELECT * FROM intentos_conexion 
                WHERE {where_clause}
                ORDER BY ID_EMP_SOL_PRO DESC 
                OFFSET {offset} ROWS FETCH NEXT {limit} ROWS ONLY
            """)
            
            result = connection.execute(query, params)
            
            columns = [col for col in result.keys()]
            resultados = []
            
            for row in result:
                resultados.append(dict(zip(columns, row)))
        
        return jsonify({
            'data': resultados,
            'limit': limit,
            'offset': offset,
            'total': len(resultados)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<id_emp_sol_pro>', methods=['GET'])
def obtener_intento(id_emp_sol_pro):
    """Obtiene un intento específico"""
    
    try:
        engine = get_db_engine()
        
        with engine.connect() as conn:
            query = text("SELECT * FROM intentos_conexion WHERE ID_EMP_SOL_PRO = :id")
            result = conn.execute(query, {'id': id_emp_sol_pro}).fetchone()
            
            if not result:
                return jsonify({'error': 'Intento no encontrado'}), 404
            
            columns = [col for col in conn.execute(text("SELECT * FROM intentos_conexion WHERE ID_EMP_SOL_PRO = :id"), {'id': id_emp_sol_pro}).keys()]
            resultado = dict(zip(columns, result))
        
        return jsonify({'data': resultado}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
