-- Crear tabla indicadores_ntcs para ARTICLE 5-21 NTCS
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[indicadores_ntcs]') AND type in (N'U'))
BEGIN
    CREATE TABLE indicadores_ntcs (
        indicador_id BIGINT PRIMARY KEY IDENTITY(1,1),
        empresa_id INT NOT NULL,
        periodo_indicador VARCHAR(7) NOT NULL,
        valor DECIMAL(10, 4) NOT NULL,
        indicador_desc VARCHAR(255) NOT NULL,
        exigencia_minima DECIMAL(10, 4) NULL,
        exigencia_maxima DECIMAL(10, 4) NULL,
        fecha_indicador DATETIME NOT NULL DEFAULT GETDATE(),
        fecha_actualizacion DATETIME NOT NULL DEFAULT GETDATE(),
        CONSTRAINT UQ_indicadores_ntcs_empresa_periodo_desc 
            UNIQUE (empresa_id, periodo_indicador, indicador_desc)
    );
    
    -- Crear índices
    CREATE INDEX IX_indicadores_ntcs_empresa_periodo 
        ON indicadores_ntcs(empresa_id, periodo_indicador);
    CREATE INDEX IX_indicadores_ntcs_fecha 
        ON indicadores_ntcs(fecha_indicador);
    
    -- Agregar FK solo si la tabla empresas existe
    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[empresas]') AND type in (N'U'))
    BEGIN
        ALTER TABLE indicadores_ntcs 
        ADD CONSTRAINT FK_indicadores_ntcs_empresa FOREIGN KEY (empresa_id) 
            REFERENCES empresas(empresa_id);
    END
    
    PRINT 'Tabla indicadores_ntcs creada exitosamente';
END
ELSE
BEGIN
    PRINT 'Tabla indicadores_ntcs ya existe';
END
