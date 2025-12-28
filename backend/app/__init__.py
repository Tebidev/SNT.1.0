from flask import Flask
from flask_cors import CORS
from .config import Config
from .routes.health import health_bp
from .controllers.empresa_controller import empresa_bp
from .controllers.solicitud_conexion_controller import solicitud_conexion_bp
from .controllers.solicitud_521_controller import solicitud_521_bp
from .controllers.periodo_controller import periodo_bp
from .controllers.conexion_controller import conexion_bp
from .controllers.export_controller import export_bp
from .controllers.consulta_controller import bp as consulta_bp
from .controllers.indicadores_controller import registrar_rutas_indicadores
from .controllers import intento_controller
from .db.migrations import run_migrations

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)
    
    # Ejecutar migraciones SQL al iniciar la aplicación
    try:
        run_migrations()
    except Exception as e:
        print(f"Aviso: No se pudieron ejecutar las migraciones: {e}")

    # registrar rutas
    app.register_blueprint(health_bp)
    app.register_blueprint(empresa_bp)
    app.register_blueprint(solicitud_conexion_bp)
    app.register_blueprint(solicitud_521_bp)
    app.register_blueprint(periodo_bp)
    app.register_blueprint(intento_controller.bp)
    app.register_blueprint(conexion_bp)
    app.register_blueprint(export_bp)
    app.register_blueprint(consulta_bp)
    
    # registrar rutas de indicadores
    registrar_rutas_indicadores(app)
    
    return app