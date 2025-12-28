-- Alterar tabla indicadores_ntcs para cambiar exigencia a exigencia_minima y exigencia_maxima
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[indicadores_ntcs]') AND type in (N'U'))
BEGIN
    -- Verificar si la columna 'exigencia' existe
    IF EXISTS (
        SELECT * FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'indicadores_ntcs' AND COLUMN_NAME = 'exigencia'
    )
    BEGIN
        -- Renombrar la columna exigencia a exigencia_minima
        EXEC sp_rename 'indicadores_ntcs.exigencia', 'exigencia_minima', 'COLUMN';
        
        -- Agregar la nueva columna exigencia_maxima
        ALTER TABLE indicadores_ntcs 
        ADD exigencia_maxima DECIMAL(10, 4) NULL;
        
        PRINT 'Tabla indicadores_ntcs alterada exitosamente';
    END
    ELSE
    BEGIN
        -- Si no existe exigencia, pero existen exigencia_minima y exigencia_maxima, no hacer nada
        PRINT 'Tabla indicadores_ntcs ya tiene la estructura correcta';
    END
END
ELSE
BEGIN
    PRINT 'Tabla indicadores_ntcs no existe';
END
