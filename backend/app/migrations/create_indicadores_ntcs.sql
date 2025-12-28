CREATE TABLE indicadores_ntcs (
    indicador_id BIGINT PRIMARY KEY IDENTITY(1,1),
    empresa_id INT NOT NULL,
    periodo_indicador VARCHAR(7) NOT NULL, -- Formato YYYY-MM
    valor DECIMAL(10, 4) NOT NULL,
    indicador_desc VARCHAR(255) NOT NULL,
    exigencia DECIMAL(10, 4),
    fecha_indicador DATETIME NOT NULL DEFAULT GETDATE(),
    fecha_actualizacion DATETIME NOT NULL DEFAULT GETDATE(),
    
    -- Constraints
    CONSTRAINT FK_indicadores_ntcs_empresa FOREIGN KEY (empresa_id) 
        REFERENCES empresas(empresa_id),
    CONSTRAINT UQ_indicadores_ntcs_empresa_periodo_desc 
        UNIQUE (empresa_id, periodo_indicador, indicador_desc)
)

-- Crear índice para búsquedas rápidas
CREATE INDEX IX_indicadores_ntcs_empresa_periodo 
    ON indicadores_ntcs(empresa_id, periodo_indicador)

CREATE INDEX IX_indicadores_ntcs_fecha 
    ON indicadores_ntcs(fecha_indicador)
