from sqlalchemy import create_engine
import pyodbc
from app.config import Config

def get_engine(config):
    conn_str = (
        f"mssql+pyodbc://{config.DB_USER}:{config.DB_PASSWORD}"
        f"@{config.DB_SERVER}/{config.DB_NAME}"
        f"?driver={config.DB_DRIVER.replace(' ', '+')}"
    )
    return create_engine(conn_str, echo=False)

def get_connection():
    """Obtiene una conexión directa a la base de datos usando pyodbc"""
    connection_string = f"""
        Driver={{ODBC Driver 17 for SQL Server}};
        Server={Config.DB_SERVER};
        Database={Config.DB_NAME};
        UID={Config.DB_USER};
        PWD={Config.DB_PASSWORD};
    """
    return pyodbc.connect(connection_string)
