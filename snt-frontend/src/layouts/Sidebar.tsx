import React from "react";
import { Link } from "react-router-dom";
import "../styles/theme.css";
import "../styles/sidebar.css";

export const Sidebar: React.FC = () => {
  return (
    <div className="sidebar">
      <h2 className="sidebar-title">SNT</h2>
 
      <ul className="menu">
        <li><Link to="/">Inicio</Link></li>
        <li><Link to="/521">5-21</Link></li>
      </ul>
    </div>
  );
};

export default Sidebar;