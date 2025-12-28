-- Crear tabla dbo.solicitudes_521
CREATE TABLE dbo.solicitudes_521 (
    SOLICITUD_ID bigint NOT NULL,
    EMPRESA_ID int NOT NULL,
    TIPO_ID int NOT NULL,
    TIPO_SOLICITUD nvarchar(200) NOT NULL,
    ESTADO_ID int NOT NULL,
    ESTADO nvarchar(50) NOT NULL,
    CAUSA_ID int NULL,
    CAUSA nvarchar(200) NULL,
    TIPO_INGRESO nvarchar(30) NOT NULL,
    NM_OFICINA nvarchar(120) NOT NULL,
    FECHA_SOLICITUD date NOT NULL,
    FECHA_ATENCION date NULL,
    DIAS_DIF int NULL,
    EN_PLAZO char(2) NOT NULL,
    EJECUTIVO nvarchar(150) NULL,
    
    -- Clave primaria compuesta
    PRIMARY KEY (SOLICITUD_ID, EMPRESA_ID)
);

-- Crear índice por (EMPRESA_ID, FECHA_SOLICITUD)
CREATE INDEX IX_solicitudes_521_empresa_fecha 
    ON dbo.solicitudes_521 (EMPRESA_ID, FECHA_SOLICITUD);

-- Comentarios opcionales para documentación
-- Tabla de solicitudes para el año 521
-- EN_PLAZO: valores 'SI' o 'NO'
