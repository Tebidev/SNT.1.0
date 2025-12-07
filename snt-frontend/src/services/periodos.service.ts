import type { Periodo } from "../types/Periodo";

const API_URL = "http://localhost:4000/api";

export const PeriodosService = {
  async obtenerPeriodos(): Promise<Periodo[]> {
    try {
      const res = await fetch(`${API_URL}/periodos`);
      if (!res.ok) {
        throw new Error("Error al obtener los períodos desde el backend");
      }
      return res.json();
    } catch (error) {
      console.error("Error en PeriodosService.obtenerPeriodos:", error);
      throw error;
    }
  },
};
