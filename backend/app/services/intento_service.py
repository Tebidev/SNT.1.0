class IntentosService:
    
    @staticmethod
    def insertar_intento(cursor, conn, datos):
        """Inserta o actualiza un registro de intento de conexión"""
        
        try:
            # Verificar si ya existe
            cursor.execute(
                "SELECT COUNT(*) FROM intentos_conexion WHERE ID_EMP_SOL_PRO = ?",
                (datos['ID_EMP_SOL_PRO'],)
            )
            existe = cursor.fetchone()[0] > 0
            
            if existe:
                # Actualizar
                update_query = """
                    UPDATE intentos_conexion SET
                        EMPRESA = ?,
                        Solicitud = ?,
                        TipoSolicitud = ?,
                        Producto = ?,
                        SolicitudProducto = ?,
                        Intentos = ?,
                        nuTOrdenCliente = ?,
                        Fcrea1 = ?,
                        Fexecu1 = ?,
                        nuTOrdenIntento1_dias = ?,
                        Causal1 = ?,
                        UnidadTrab1 = ?,
                        Contratista1 = ?,
                        Fcrea2 = ?,
                        Fexecu2 = ?,
                        nuTOrdenIntento2_dias = ?,
                        Causal2 = ?,
                        UnidadTrab2 = ?,
                        Contratista2 = ?,
                        Fcrea3 = ?,
                        Fexecu3 = ?,
                        nuTOrdenIntento3_dias = ?,
                        Causal3 = ?,
                        UnidadTrab3 = ?,
                        Contratista3 = ?,
                        Fcrea4 = ?,
                        Fexecu4 = ?,
                        nuTOrdenIntento4_dias = ?,
                        Causal4 = ?,
                        UnidadTrab4 = ?,
                        Contratista4 = ?,
                        Fcrea5 = ?,
                        Fexecu5 = ?,
                        nuTOrdenIntento5_dias = ?,
                        Causal5 = ?,
                        UnidadTrab5 = ?,
                        Contratista5 = ?,
                        PromedioIntentos_dias = ?,
                        FechaPrimOT = ?,
                        FechaPago = ?,
                        MontoPago = ?,
                        CuponPago = ?,
                        TUltimoIntento = ?,
                        fecha_actualizacion = GETDATE()
                    WHERE ID_EMP_SOL_PRO = ?
                """
                
                cursor.execute(update_query, (
                    datos['EMPRESA'],
                    datos['Solicitud'],
                    datos['TipoSolicitud'],
                    datos['Producto'],
                    datos['SolicitudProducto'],
                    datos['Intentos'],
                    datos['nuTOrdenCliente'],
                    datos['Fcrea1'],
                    datos['Fexecu1'],
                    datos['nuTOrdenIntento1_dias'],
                    datos['Causal1'],
                    datos['UnidadTrab1'],
                    datos['Contratista1'],
                    datos['Fcrea2'],
                    datos['Fexecu2'],
                    datos['nuTOrdenIntento2_dias'],
                    datos['Causal2'],
                    datos['UnidadTrab2'],
                    datos['Contratista2'],
                    datos['Fcrea3'],
                    datos['Fexecu3'],
                    datos['nuTOrdenIntento3_dias'],
                    datos['Causal3'],
                    datos['UnidadTrab3'],
                    datos['Contratista3'],
                    datos['Fcrea4'],
                    datos['Fexecu4'],
                    datos['nuTOrdenIntento4_dias'],
                    datos['Causal4'],
                    datos['UnidadTrab4'],
                    datos['Contratista4'],
                    datos['Fcrea5'],
                    datos['Fexecu5'],
                    datos['nuTOrdenIntento5_dias'],
                    datos['Causal5'],
                    datos['UnidadTrab5'],
                    datos['Contratista5'],
                    datos['PromedioIntentos_dias'],
                    datos['FechaPrimOT'],
                    datos['FechaPago'],
                    datos['MontoPago'],
                    datos['CuponPago'],
                    datos['TUltimoIntento'],
                    datos['ID_EMP_SOL_PRO']
                ))
            else:
                # Insertar
                insert_query = """
                    INSERT INTO intentos_conexion (
                        ID_EMP_SOL_PRO, EMPRESA, Solicitud, TipoSolicitud, Producto,
                        SolicitudProducto, Intentos, nuTOrdenCliente,
                        Fcrea1, Fexecu1, nuTOrdenIntento1_dias, Causal1, UnidadTrab1, Contratista1,
                        Fcrea2, Fexecu2, nuTOrdenIntento2_dias, Causal2, UnidadTrab2, Contratista2,
                        Fcrea3, Fexecu3, nuTOrdenIntento3_dias, Causal3, UnidadTrab3, Contratista3,
                        Fcrea4, Fexecu4, nuTOrdenIntento4_dias, Causal4, UnidadTrab4, Contratista4,
                        Fcrea5, Fexecu5, nuTOrdenIntento5_dias, Causal5, UnidadTrab5, Contratista5,
                        PromedioIntentos_dias, FechaPrimOT, FechaPago, MontoPago, CuponPago, TUltimoIntento
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """
                
                cursor.execute(insert_query, (
                    datos['ID_EMP_SOL_PRO'],
                    datos['EMPRESA'],
                    datos['Solicitud'],
                    datos['TipoSolicitud'],
                    datos['Producto'],
                    datos['SolicitudProducto'],
                    datos['Intentos'],
                    datos['nuTOrdenCliente'],
                    datos['Fcrea1'],
                    datos['Fexecu1'],
                    datos['nuTOrdenIntento1_dias'],
                    datos['Causal1'],
                    datos['UnidadTrab1'],
                    datos['Contratista1'],
                    datos['Fcrea2'],
                    datos['Fexecu2'],
                    datos['nuTOrdenIntento2_dias'],
                    datos['Causal2'],
                    datos['UnidadTrab2'],
                    datos['Contratista2'],
                    datos['Fcrea3'],
                    datos['Fexecu3'],
                    datos['nuTOrdenIntento3_dias'],
                    datos['Causal3'],
                    datos['UnidadTrab3'],
                    datos['Contratista3'],
                    datos['Fcrea4'],
                    datos['Fexecu4'],
                    datos['nuTOrdenIntento4_dias'],
                    datos['Causal4'],
                    datos['UnidadTrab4'],
                    datos['Contratista4'],
                    datos['Fcrea5'],
                    datos['Fexecu5'],
                    datos['nuTOrdenIntento5_dias'],
                    datos['Causal5'],
                    datos['UnidadTrab5'],
                    datos['Contratista5'],
                    datos['PromedioIntentos_dias'],
                    datos['FechaPrimOT'],
                    datos['FechaPago'],
                    datos['MontoPago'],
                    datos['CuponPago'],
                    datos['TUltimoIntento']
                ))
            
            conn.commit()
            
        except Exception as e:
            conn.rollback()
            raise Exception(f"Error al insertar intento: {str(e)}")
