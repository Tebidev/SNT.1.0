import os
from app.db.connection import get_connection

def run_migrations():
    """Ejecuta todas las migraciones SQL en orden"""
    migrations_path = os.path.join(os.path.dirname(__file__), '..', '..', 'migrations')
    
    # Primero las tablas que ya existen o nuevas sin dependencias
    migration_files = [
        'create_indicadores_ntcs.sql',  # Crear tabla si no existe
        'alter_indicadores_ntcs.sql',   # Alterar tabla para cambiar estructura
    ]
    
    # Las migraciones de consultas y solicitudes ya existen
    # No las ejecutamos nuevamente para evitar "Already exists" errors
    
    for migration_file in migration_files:
        file_path = os.path.join(migrations_path, migration_file)
        
        if os.path.exists(file_path):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    sql = f.read()
                
                conn = get_connection()
                cursor = conn.cursor()
                
                # Ejecutar el script SQL completo
                cursor.execute(sql)
                conn.commit()
                cursor.close()
                conn.close()
                
                print(f"✓ Migración ejecutada: {migration_file}")
            except Exception as e:
                print(f"✗ Error en migración {migration_file}: {str(e)}")
        else:
            print(f"⚠ Archivo de migración no encontrado: {migration_file}")

if __name__ == '__main__':
    run_migrations()


