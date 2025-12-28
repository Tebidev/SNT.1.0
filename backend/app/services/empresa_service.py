from sqlalchemy import text
from app.db.connection import get_engine
from app.config import Config


def get_all_empresas():
    engine = get_engine(Config)

    query = text("""
        SELECT
            empresa_id,
            cd_empresa,
            empresa,
            direccion,
            comuna,
            distribuidora,
            logo,
            logo_corporativo,
            rut,
            dv_rut
        FROM dbo.EMPRESA_SNT
        WHERE activo = 1
        ORDER BY empresa
    """)

    with engine.connect() as conn:
        result = conn.execute(query)
        rows = result.mappings().all()

    return [dict(row) for row in rows]


def get_empresa_by_id(empresa_id: int):
    engine = get_engine(Config)

    query = text("""
        SELECT
            empresa_id,
            cd_empresa,
            empresa,
            direccion,
            comuna,
            distribuidora,
            logo,
            logo_corporativo,
            rut,
            dv_rut
        FROM dbo.EMPRESA_SNT
        WHERE empresa_id = :empresa_id
          AND activo = 1
    """)

    with engine.connect() as conn:
        result = conn.execute(query, {"empresa_id": empresa_id})
        row = result.mappings().first()

    return dict(row) if row else None
