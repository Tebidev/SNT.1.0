import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/layout/Layout'
import PageTransition from '../components/PageTransition'
import Login from '../pages/Login'
import UserProfile from '../pages/UserProfile'
import Dashboard from '../pages/Dashboard'
import Empresas from '../pages/Empresas'
import EmpresaInfo from '../pages/EmpresaInfo'
import Conexiones from '../pages/Conexiones'
import DashboardConexiones from '../pages/DashboardConexiones'
import SolicitudesConexion from '../pages/SolicitudesConexion'
import SolicitudesMain from '../pages/SolicitudesMain'
import DashboardSolicitudes from '../pages/DashboardSolicitudes'
import SolicitudesListado from '../pages/SolicitudesListado'
import SolicitudesReportes from '../pages/SolicitudesReportes'
import ReclamosMain from '../pages/ReclamosMain'
import DashboardReclamos from '../pages/DashboardReclamos'
import ReclamosListado from '../pages/ReclamosListado'
import ReclamosReportes from '../pages/ReclamosReportes'
import ConsultasMain from '../pages/ConsultasMain'
import DashboardConsultas from '../pages/DashboardConsultas'
import ConsultasListado from '../pages/ConsultasListado'
import ConsultasReportes from '../pages/ConsultasReportes'
import Reposiciones from '../pages/Reposiciones'
import ReposicionesPage from '../pages/ReposicionesPage'
import Interrupciones from '../pages/Interrupciones'
import InterrupcionesPage from '../pages/InterrupcionesPage'
import Llamados from '../pages/Llamados'
import LlamadosPage from '../pages/LlamadosPage'
import FacturacionMain from '../pages/FacturacionMain'
import DashboardFacturacion from '../pages/DashboardFacturacion'
import FacturacionListado from '../pages/FacturacionListado'
import FacturacionReportes from '../pages/FacturacionReportes'
import Pagos from '../pages/Pagos'
import PagosPage from '../pages/PagosPage'
import Periodos from '../pages/Periodos'
import Intentos from '../pages/Intentos'
import ConexionesSeccion from '../pages/ConexionesSeccion'
import Reportes from '../pages/Reportes'
import NotFound from '../pages/NotFound'

function AppRouter() {
  const { isLoggedIn, loading } = useAuth()

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#1C2430', color: '#fff' }}>Cargando...</div>
  }

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <PageTransition>
        <Routes>
          <Route path="/inicio" element={<Dashboard />} />
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/perfil" element={<UserProfile />} />
          <Route path="/empresas" element={<Empresas />} />
          <Route path="/info-empresa" element={<EmpresaInfo />} />
          <Route path="/conexiones" element={<Conexiones />}>
            <Route index element={<Navigate to="/conexiones/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardConexiones />} />
            <Route path="solicitudes" element={<SolicitudesConexion />} />
            <Route path="intentos" element={<Intentos />} />
            <Route path="conexiones" element={<ConexionesSeccion />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
          <Route path="/solicitudes" element={<SolicitudesMain />}>
            <Route index element={<Navigate to="/solicitudes/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardSolicitudes />} />
            <Route path="listado" element={<SolicitudesListado />} />
            <Route path="reportes" element={<SolicitudesReportes />} />
          </Route>
          <Route path="/reclamos/*" element={<ReclamosMain />} />
          <Route path="/consultas/*" element={<ConsultasMain />} />
          <Route path="/reposiciones" element={<ReposicionesPage />}>
            <Route index element={<Navigate to="/reposiciones/listado" replace />} />
            <Route path="listado" element={<Reposiciones />} />
            <Route path="intentos" element={<Intentos />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
          <Route path="/interrupciones" element={<InterrupcionesPage />}>
            <Route index element={<Navigate to="/interrupciones/listado" replace />} />
            <Route path="listado" element={<Interrupciones />} />
            <Route path="intentos" element={<Intentos />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
          <Route path="/llamados" element={<LlamadosPage />}>
            <Route index element={<Navigate to="/llamados/listado" replace />} />
            <Route path="listado" element={<Llamados />} />
            <Route path="intentos" element={<Intentos />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
          <Route path="/facturacion/*" element={<FacturacionMain />} />
          <Route path="/pagos" element={<PagosPage />}>
            <Route index element={<Navigate to="/pagos/listado" replace />} />
            <Route path="listado" element={<Pagos />} />
            <Route path="intentos" element={<Intentos />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
          <Route path="/periodos" element={<Periodos />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </Layout>
  )
}

export default AppRouter
