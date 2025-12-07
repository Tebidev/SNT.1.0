import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import "../styles/layout.css";

const MainLayout: React.FC = () => {
  return (
    <div className="layout-grid">
      <Sidebar />
      <Navbar />
      <main className="content">
        <Outlet />   {/* ← Aquí React Router insertará las páginas */}
      </main>
    </div>
  );
};

export default MainLayout;
