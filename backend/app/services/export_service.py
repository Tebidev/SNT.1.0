from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from io import BytesIO
from app.db.connection import get_connection
import logging

logger = logging.getLogger(__name__)

def export_to_excel(periodo=None):
    """Genera un archivo Excel con tres hojas: conexiones, solicitudes e intentos"""
    wb = Workbook()
    wb.remove(wb.active)
    
    try:
        logger.info("Iniciando exportación a Excel")
        conexiones_data = get_conexiones(periodo=periodo)
        logger.info(f"Conexiones obtenidas: {len(conexiones_data[1]) if conexiones_data[1] else 0} registros")
        
        solicitudes_data = get_solicitudes(periodo=periodo)
        logger.info(f"Solicitudes obtenidas: {len(solicitudes_data[1]) if solicitudes_data[1] else 0} registros")
        
        intentos_data = get_intentos()
        logger.info(f"Intentos obtenidos: {len(intentos_data[1]) if intentos_data[1] else 0} registros")
        
        pend_conexion_data = get_pend_conexion(periodo=periodo)
        logger.info(f"Conexiones pendientes obtenidas: {len(pend_conexion_data[1]) if pend_conexion_data[1] else 0} registros")
        
        create_pivot_table_sheet(wb, conexiones_data, pend_conexion_data, periodo=periodo)
        create_conexiones_sheet(wb, conexiones_data, pend_conexion_data)
        create_solicitudes_sheet(wb, solicitudes_data)
        create_intentos_sheet(wb, intentos_data)
        
        output = BytesIO()
        wb.save(output)
        output.seek(0)
        
        logger.info("Excel generado exitosamente")
        return output
        
    except Exception as e:
        logger.error(f"Error generando Excel: {str(e)}", exc_info=True)
        raise

def get_conexiones(periodo=None):
    """Obtiene todas las conexiones de la base de datos filtradas por periodo"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        if periodo:
            query = f"""
            SELECT *
            FROM conexiones
            WHERE PERIODO_INGRESO = '{periodo}'
            ORDER BY ID_EMP_SOL_PRO
            """
        else:
            query = "SELECT * FROM conexiones ORDER BY ID_EMP_SOL_PRO"
        
        cursor.execute(query)
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        logger.info(f"get_conexiones: {len(columns)} columnas, {len(rows)} filas (periodo={periodo})")
        return columns, rows
    except Exception as e:
        logger.error(f"Error obteniendo conexiones: {str(e)}", exc_info=True)
        return [], []

def get_solicitudes(periodo=None):
    """Obtiene todas las solicitudes de la base de datos filtradas por periodo"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        if periodo:
            query = f"""
            SELECT *
            FROM solicitudes_conexion
            WHERE periodo_ingreso = '{periodo}'
            ORDER BY solicitud
            """
        else:
            query = "SELECT * FROM solicitudes_conexion ORDER BY solicitud"
        
        cursor.execute(query)
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        logger.info(f"get_solicitudes: {len(columns)} columnas, {len(rows)} filas (periodo={periodo})")
        return columns, rows
    except Exception as e:
        logger.error(f"Error obteniendo solicitudes: {str(e)}", exc_info=True)
        return [], []

def get_intentos():
    """Obtiene todos los intentos de la base de datos sin filtrar por periodo"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        query = "SELECT * FROM intentos_conexion ORDER BY Solicitud, Intentos"
        
        cursor.execute(query)
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        logger.info(f"get_intentos: {len(columns)} columnas, {len(rows)} filas")
        return columns, rows
    except Exception as e:
        logger.error(f"Error obteniendo intentos: {str(e)}", exc_info=True)
        return [], []

def get_pend_conexion(periodo=None):
    """Obtiene todas las conexiones pendientes filtradas por periodo"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        if periodo:
            query = f"""
            SELECT *
            FROM pend_conexion
            WHERE PERIODO_INGRESO = '{periodo}'
            ORDER BY ID_EMP_SOL_PRO
            """
        else:
            query = "SELECT * FROM pend_conexion ORDER BY ID_EMP_SOL_PRO"
        
        cursor.execute(query)
        columns = [desc[0] for desc in cursor.description]
        rows = cursor.fetchall()
        cursor.close()
        conn.close()
        logger.info(f"get_pend_conexion: {len(columns)} columnas, {len(rows)} filas (periodo={periodo})")
        return columns, rows
    except Exception as e:
        logger.error(f"Error obteniendo conexiones pendientes: {str(e)}", exc_info=True)
        return [], []

def create_pivot_table_sheet(wb, conexiones_data, pend_conexion_data, periodo=None):
    """Crea una hoja con tabla dinamica de conexiones por empresa"""
    ws = wb.create_sheet("dinamica", 0)
    
    header_fill = PatternFill(start_color="8B4513", end_color="8B4513", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=12)
    data_fill = PatternFill(start_color="F4E4C1", end_color="F4E4C1", fill_type="solid")
    border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    ws.merge_cells('A1:C1')
    title = ws['A1']
    title.value = "Resumen de Conexiones por Empresa"
    title.font = Font(bold=True, size=14, color="FFFFFF")
    title.fill = PatternFill(start_color="8B4513", end_color="8B4513", fill_type="solid")
    title.alignment = Alignment(horizontal='center', vertical='center')
    ws.row_dimensions[1].height = 25
    
    if periodo:
        ws.merge_cells('A2:C2')
        period_cell = ws['A2']
        period_cell.value = f"Periodo: {periodo}"
        period_cell.font = Font(italic=True, size=10)
        period_cell.alignment = Alignment(horizontal='center')
        start_row = 4
    else:
        start_row = 3
    
    ws[f'A{start_row}'] = "Empresa"
    ws[f'B{start_row}'] = "Conexiones Confirmadas"
    ws[f'C{start_row}'] = "Conexiones Pendientes"
    
    for col in ['A', 'B', 'C']:
        cell = ws[f'{col}{start_row}']
        cell.fill = header_fill
        cell.font = header_font
        cell.border = border
        cell.alignment = Alignment(horizontal='center', vertical='center')
    
    empresa_stats = {}
    
    if conexiones_data and conexiones_data[0]:
        columns, rows = conexiones_data
        empresa_idx = None
        for idx, col in enumerate(columns):
            if col.upper() == 'EMPRESA':
                empresa_idx = idx
                break
        
        if empresa_idx is not None:
            for row in rows:
                empresa = row[empresa_idx] if empresa_idx < len(row) else "Desconocida"
                if empresa not in empresa_stats:
                    empresa_stats[empresa] = {'confirmadas': 0, 'pendientes': 0}
                empresa_stats[empresa]['confirmadas'] += 1
    
    if pend_conexion_data and pend_conexion_data[0]:
        columns, rows = pend_conexion_data
        empresa_idx = None
        for idx, col in enumerate(columns):
            if col.upper() == 'EMPRESA':
                empresa_idx = idx
                break
        
        if empresa_idx is not None:
            for row in rows:
                empresa = row[empresa_idx] if empresa_idx < len(row) else "Desconocida"
                if empresa not in empresa_stats:
                    empresa_stats[empresa] = {'confirmadas': 0, 'pendientes': 0}
                empresa_stats[empresa]['pendientes'] += 1
    
    row_idx = start_row + 1
    total_confirmadas = 0
    total_pendientes = 0
    
    for empresa in sorted(empresa_stats.keys()):
        stats = empresa_stats[empresa]
        ws[f'A{row_idx}'] = empresa
        ws[f'B{row_idx}'] = stats['confirmadas']
        ws[f'C{row_idx}'] = stats['pendientes']
        total_confirmadas += stats['confirmadas']
        total_pendientes += stats['pendientes']
        for col in ['A', 'B', 'C']:
            cell = ws[f'{col}{row_idx}']
            cell.fill = data_fill
            cell.border = border
            cell.alignment = Alignment(horizontal='center' if col != 'A' else 'left', vertical='center')
        row_idx += 1
    
    ws[f'A{row_idx}'] = "TOTAL"
    ws[f'B{row_idx}'] = total_confirmadas
    ws[f'C{row_idx}'] = total_pendientes
    for col in ['A', 'B', 'C']:
        cell = ws[f'{col}{row_idx}']
        cell.fill = header_fill
        cell.font = Font(bold=True, color="FFFFFF")
        cell.border = border
        cell.alignment = Alignment(horizontal='center' if col != 'A' else 'left', vertical='center')
    
    ws.column_dimensions['A'].width = 25
    ws.column_dimensions['B'].width = 25
    ws.column_dimensions['C'].width = 25
    logger.info(f"Tabla dinamica creada con {len(empresa_stats)} empresas")

def create_conexiones_sheet(wb, conexiones_data, pend_conexion_data):
    """Crea la hoja de Conexiones con conexiones confirmadas y pendientes apiladas"""
    ws = wb.create_sheet("conexiones", 1)
    
    header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    # Determinar columnas (usar las de conexiones confirmadas como base)
    columns = []
    if conexiones_data and conexiones_data[0]:
        columns = conexiones_data[0]
    elif pend_conexion_data and pend_conexion_data[0]:
        columns = pend_conexion_data[0]
    
    if not columns:
        return
    
    # Crear encabezado
    for col_idx, col_name in enumerate(columns, 1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.fill = header_fill
        cell.font = header_font
        cell.border = border
        cell.alignment = Alignment(horizontal='center', vertical='center')
    
    # Fijar ancho de columnas
    for col_idx, col_name in enumerate(columns, 1):
        ws.column_dimensions[ws.cell(1, col_idx).column_letter].width = max(len(str(col_name)) + 2, 15)
    
    current_row = 2
    
    # Agregar conexiones confirmadas
    if conexiones_data and conexiones_data[1]:
        rows = conexiones_data[1]
        for row in rows:
            for col_idx, value in enumerate(row, 1):
                cell = ws.cell(row=current_row, column=col_idx, value=value)
                cell.border = border
                cell.alignment = Alignment(horizontal='left', vertical='center')
            current_row += 1
    
    # Agregar conexiones pendientes (apiladas)
    if pend_conexion_data and pend_conexion_data[1]:
        rows = pend_conexion_data[1]
        for row in rows:
            for col_idx, value in enumerate(row, 1):
                cell = ws.cell(row=current_row, column=col_idx, value=value)
                cell.border = border
                cell.alignment = Alignment(horizontal='left', vertical='center')
            current_row += 1

def create_solicitudes_sheet(wb, solicitudes_data):
    """Crea la hoja de Solicitudes"""
    ws = wb.create_sheet("solicitudes", 2)
    
    header_fill = PatternFill(start_color="27AE60", end_color="27AE60", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    if solicitudes_data and solicitudes_data[0]:
        columns, rows = solicitudes_data
        
        for col_idx, col_name in enumerate(columns, 1):
            cell = ws.cell(row=1, column=col_idx, value=col_name)
            cell.fill = header_fill
            cell.font = header_font
            cell.border = border
            cell.alignment = Alignment(horizontal='center', vertical='center')
        
        for row_idx, row in enumerate(rows, 2):
            for col_idx, value in enumerate(row, 1):
                cell = ws.cell(row=row_idx, column=col_idx, value=value)
                cell.border = border
                cell.alignment = Alignment(horizontal='left', vertical='center')
        
        for col_idx, col_name in enumerate(columns, 1):
            ws.column_dimensions[ws.cell(1, col_idx).column_letter].width = max(len(str(col_name)) + 2, 15)

def create_intentos_sheet(wb, intentos_data):
    """Crea la hoja de Intentos"""
    ws = wb.create_sheet("intentos", 3)
    
    header_fill = PatternFill(start_color="F39C12", end_color="F39C12", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF")
    border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    
    if intentos_data and intentos_data[0]:
        columns, rows = intentos_data
        
        for col_idx, col_name in enumerate(columns, 1):
            cell = ws.cell(row=1, column=col_idx, value=col_name)
            cell.fill = header_fill
            cell.font = header_font
            cell.border = border
            cell.alignment = Alignment(horizontal='center', vertical='center')
        
        for row_idx, row in enumerate(rows, 2):
            for col_idx, value in enumerate(row, 1):
                cell = ws.cell(row=row_idx, column=col_idx, value=value)
                cell.border = border
                cell.alignment = Alignment(horizontal='left', vertical='center')
        
        for col_idx, col_name in enumerate(columns, 1):
            ws.column_dimensions[ws.cell(1, col_idx).column_letter].width = max(len(str(col_name)) + 2, 15)
