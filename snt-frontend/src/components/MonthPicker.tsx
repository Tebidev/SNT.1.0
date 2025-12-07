import React from "react";
import "../styles/monthpicker.css";

interface Props {
  mesesDisponibles: { codigo: string; label: string }[];
  seleccionado: string | null;
  onChange: (codigo: string) => void;
}

export const MonthPicker: React.FC<Props> = ({
  mesesDisponibles,
  seleccionado,
  onChange,
}) => {
  return (
    <div className="month-picker-container">
      <select
        className="month-picker-select"
        value={seleccionado || ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Seleccione…</option>

        {mesesDisponibles.map((m) => (
          <option key={m.codigo} value={m.codigo}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
};
