-- Insertar datos históricos de indicadores para pruebas
-- Este script crea 12 meses de datos históricos para poder mostrar en el gráfico

-- Datos históricos para empresa 99 (Chilquinta)
DECLARE @empresa_id INT = 99
DECLARE @fecha_inicio DATETIME = '2024-12-01'
DECLARE @i INT = 0

WHILE @i < 12
BEGIN
    DECLARE @periodo NVARCHAR(7) = FORMAT(DATEADD(MONTH, @i, @fecha_inicio), 'yyyy-MM')
    
    -- RR (Respondidas)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RR', @periodo, ROUND(95.0 + RAND() * 5, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RI (Ingresadas)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RI', @periodo, ROUND(90.0 + RAND() * 8, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RRPS (Presentadas a Superintendencia)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RRPS', @periodo, ROUND(85.0 + RAND() * 10, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RRP (En Plazo)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RRP', @periodo, ROUND(97.0 + RAND() * 3, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Eficiencia (RR / RI * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Eficiencia', @periodo, ROUND(98.0 + RAND() * 2, 2), 99.0, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Eficacia (1 - RRPS / RR * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Eficacia', @periodo, ROUND(88.0 + RAND() * 8, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Oportunidad (RRP / RR * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Oportunidad', @periodo, ROUND(97.5 + RAND() * 2.5, 2), 99.0, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Tiempo Promedio
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Tiempo Promedio', @periodo, ROUND(0.5 + RAND() * 0.8, 2), NULL, 1.0, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    SET @i = @i + 1
END

-- Datos históricos para empresa 6 (Edecsa)
SET @empresa_id = 6
SET @i = 0

WHILE @i < 12
BEGIN
    SET @periodo = FORMAT(DATEADD(MONTH, @i, @fecha_inicio), 'yyyy-MM')
    
    -- RR (Respondidas)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RR', @periodo, ROUND(92.0 + RAND() * 5, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RI (Ingresadas)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RI', @periodo, ROUND(88.0 + RAND() * 10, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RRPS (Presentadas a Superintendencia)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RRPS', @periodo, ROUND(83.0 + RAND() * 12, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- RRP (En Plazo)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'RRP', @periodo, ROUND(95.0 + RAND() * 4, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Eficiencia (RR / RI * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Eficiencia', @periodo, ROUND(96.5 + RAND() * 2.5, 2), 99.0, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Eficacia (1 - RRPS / RR * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Eficacia', @periodo, ROUND(85.0 + RAND() * 10, 2), NULL, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Oportunidad (RRP / RR * 100)
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Oportunidad', @periodo, ROUND(95.0 + RAND() * 4, 2), 99.0, NULL, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    -- Tiempo Promedio
    INSERT INTO indicadores_ntcs (empresa_id, indicador_desc, periodo_indicador, valor, exigencia_minima, exigencia_maxima, fecha_indicador, fecha_actualizacion)
    VALUES (@empresa_id, 'Tiempo Promedio', @periodo, ROUND(0.6 + RAND() * 0.7, 2), NULL, 1.0, DATEADD(MONTH, @i, @fecha_inicio), GETDATE())
    
    SET @i = @i + 1
END

PRINT 'Datos históricos insertados exitosamente'
