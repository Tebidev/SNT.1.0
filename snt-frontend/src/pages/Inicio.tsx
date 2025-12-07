import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from "recharts";

const data = [
  { mes: "Ene", valor: 120 },
  { mes: "Feb", valor: 200 },
  { mes: "Mar", valor: 150 },
  { mes: "Abr", valor: 180 },
  { mes: "May", valor: 220 },
  { mes: "Jun", valor: 170 },
  { mes: "Jul", valor: 250 },
  { mes: "Ago", valor: 190 },
  { mes: "Sep", valor: 210 },
  { mes: "Oct", valor: 230 },
  { mes: "Nov", valor: 260 },
  { mes: "Dic", valor: 300 },
];

const colores = [
  "#4A90E2", // azul
  "#50E3C2", // turquesa
  "#F5A623", // naranjo
  "#BD10E0", // violeta
  "#FF3366", // rosado
  "#7ED321", // verde
  "#4A90E2",
  "#50E3C2",
  "#F5A623",
  "#BD10E0",
  "#FF3366",
  "#7ED321",
];

export const Inicio: React.FC = () => {
  return (
    <div style={{ width: "100%", height: 420 }}>
      <h2 style={{ color: "var(--color-text)" }}>Gráfico Anual 2025</h2>

      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="#333" strokeDasharray="3 3" />

          <XAxis dataKey="mes" stroke="#ccc" tick={{ fill: "#ccc" }} />
          <YAxis stroke="#ccc" tick={{ fill: "#ccc" }} />

          <Tooltip
            contentStyle={{
              backgroundColor: "#1E2633",
              border: "1px solid #3C4654",
              color: "#fff",
            }}
          />

          <Legend wrapperStyle={{ color: "#ccc" }} />

          {/* BARRA ÚNICA, COLOREADA POR CELLS */}
          <Bar dataKey="valor" name="Valor mensual">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colores[index]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Inicio;
