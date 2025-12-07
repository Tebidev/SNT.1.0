import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import Inicio from "../pages/Inicio";

// Aquí vas agregando más páginas a medida que tu app crece:
import Pagina521 from "../pages/Pagina521";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Layout principal */}
        <Route path="/" element={<MainLayout />}>
          
          {/* Rutas internas que se renderizan dentro del layout */}
          <Route index element={<Inicio />} />
          <Route path="521" element={<Pagina521 />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
