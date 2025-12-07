export const EMPRESAS = {
  CHILQUINTA: {
    nombre: "CHILQUINTA",
    logo: "/logos/chilquinta.png",
    colores: {
      fondo: "#bcc1c5ff", // gris claro institucional
      texto: "#B60000"
    }
  },
  CASABLANCA: {
    nombre: "CASABLANCA",
    logo: "/logos/casablanca.jpg",
    colores: {
      fondo: "#1F518C", // azul institucional exacto
      texto: "#FFFFFF"
    }
  },
  LITORAL: {
    nombre: "LITORAL",
    logo: "/logos/litoral.png",
    colores: {
      fondo: "#F2C300", // amarillo institucional exacto
      texto: "#236695ff"  // azul del logo para contraste
    }
  },
  LUZLINARES: {
    nombre: "LUZLINARES",
    logo: "/logos/luzlinares.png",
    colores: {
      fondo: "#3E6C1F", // verde institucional exacto
      texto: "#F2C300"  // amarillo del logo
    }
  },
  LUZPARRAL: {
    nombre: "LUZPARRAL",
    logo: "/logos/luzparral.png",
    colores: {
      fondo: "#B40000", // rojo institucional exacto
      texto: "#FFD700"  // dorado secundario
    }
  }
} as const;

export type EmpresaKey = keyof typeof EMPRESAS;
