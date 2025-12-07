import React, { useEffect, useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import es from "date-fns/locale/es";

import type { Periodo } from "../types/Periodo";
import { PeriodosService } from "../services/periodos.service";

import { EMPRESAS } from "../config/empresas";
import type { EmpresaKey } from "../config/empresas";

import "../styles/navbar.css";
import "../styles/datepicker.css";

registerLocale("es", es);

const convertirCodigoAFecha = (codigo: string) => {
  const mes = parseInt(codigo.substring(0, 2)) - 1;
  const anio = parseInt(codigo.substring(2));
  return new Date(anio, mes, 1);
};

const convertirFechaACodigo = (date: Date) => {
  const mes = (date.getMonth() + 1).toString().padStart(2, "0");
  const anio = date.getFullYear();
  return `${mes}${anio}`;
};

export const Navbar: React.FC = () => {
  const [empresa, setEmpresa] = useState<EmpresaKey>("CHILQUINTA");
  const [periodos, setPeriodos] = useState<Periodo[]>([]);

  const [periodoDate, setPeriodoDate] = useState<Date | null>(() => {
    const codigo = localStorage.getItem("periodoSeleccionado");
    return codigo ? convertirCodigoAFecha(codigo) : null;
  });

  useEffect(() => {
    const cargar = async () => {
      const data = await PeriodosService.obtenerPeriodos();
      setPeriodos(data);

      if (!localStorage.getItem("periodoSeleccionado") && data.length > 0) {
        const ultimo = data[data.length - 1].codigo;
        setPeriodoDate(convertirCodigoAFecha(ultimo));
        localStorage.setItem("periodoSeleccionado", ultimo);
      }
    };
    cargar();
  }, []);

  const fechasPermitidas = new Set(
    periodos.map((p) => convertirCodigoAFecha(p.codigo).getTime())
  );

  const handlePeriodoChange = (date: Date | null) => {
    if (!date) return;
    setPeriodoDate(date);
    localStorage.setItem("periodoSeleccionado", convertirFechaACodigo(date));
  };

  const data = EMPRESAS[empresa];

  return (
    <div className="navbar" style={{ backgroundColor: data.colores.fondo }}>
      
      <div className="navbar-logo-container">
        <img src={data.logo} className="navbar-logo" />
      </div>

      <div className="navbar-inputs">

        {/* Empresa */}
        <div className="navbar-field">
          <label style={{ color: data.colores.texto }}>Empresa:</label>
          <select
            className="input-select"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value as EmpresaKey)}
          >
            {Object.keys(EMPRESAS).map((k) => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>

        {/* Periodo */}
        <div className="navbar-field">
          <label style={{ color: data.colores.texto }}>Periodo:</label>

          <DatePicker
            selected={periodoDate}
            onChange={handlePeriodoChange}
            showMonthYearPicker
            dateFormat="MMMM yyyy"
            locale="es"
            className="input-datepicker"
            filterDate={(date) =>
              fechasPermitidas.has(
                new Date(date.getFullYear(), date.getMonth(), 1).getTime()
              )
            }
            placeholderText="Seleccione periodo"
          />
        </div>
      </div>
    </div>
  );
};

export default Navbar;
