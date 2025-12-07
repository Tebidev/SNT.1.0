import os
import pyodbc
from dotenv import load_dotenv

load_dotenv()

def get_connection():
    try:
        server = os.getenv("SQL_SERVER")
        port = os.getenv("SQL_PORT")
        database = os.getenv("SQL_DATABASE")
        user = os.getenv("SQL_USER")
        password = os.getenv("SQL_PASSWORD")

        # IMPORTANTE: ODBC SOLO ACEPTA "yes", "no" u "optional"
        encrypt = os.getenv("SQL_ENCRYPT", "no").lower()
        trust_cert = os.getenv("SQL_TRUST_SERVER_CERTIFICATE", "yes").lower()

        if encrypt not in ["yes", "no", "optional"]:
            encrypt = "no"

        # Formato correcto para SQL Server: server,port
        server_with_port = f"{server},{port}" if port else server

        conn_str = (
            f"DRIVER={{ODBC Driver 17 for SQL Server}};"
            f"SERVER={server_with_port};"
            f"DATABASE={database};"
            f"UID={user};"
            f"PWD={password};"
            f"Encrypt={encrypt};"
            f"TrustServerCertificate={trust_cert};"
        )

        return pyodbc.connect(conn_str)

    except Exception as e:
        print("❌ Error conectando a SQL Server:", e)
        raise
