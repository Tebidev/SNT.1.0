from flask import Blueprint, send_file, request
from app.services.export_service import export_to_excel
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

export_bp = Blueprint('export', __name__, url_prefix='/api/v1/export')

@export_bp.route('/excel', methods=['GET'])
def export_excel():
    """Exporta todos los datos a un archivo Excel"""
    try:
        # Obtener parámetros
        periodo = request.args.get('periodo', None)
        
        excel_file = export_to_excel(periodo=periodo)
        
        filename = f"reporte_conexiones_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        
        return send_file(
            excel_file,
            mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        logger.error(f"Error en export_excel: {str(e)}", exc_info=True)
        return {'error': str(e)}, 500
