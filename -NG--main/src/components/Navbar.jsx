import React, { useState } from "react";
import { TbHomeFilled } from "react-icons/tb";
import { IoDuplicate } from "react-icons/io5";
import { FaFileCsv } from "react-icons/fa6";
import { FiInfo } from "react-icons/fi";
import { IoSettingsOutline } from "react-icons/io5";
import { FaEnvelope } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import "./navbar.css";

const Navbar = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { icon: <TbHomeFilled />, label: "Home", path: "/" },
    { icon: <FaFileCsv />, label: "Upload CSV", path: "/upload-csv" },
    { icon: <IoDuplicate />, label: "Upload OWL", path: "/upload-owl" },
    { icon: <IoSettingsOutline />, label: "Settings", path: "/settings" },
    { icon: <FiInfo />, label: "About", path: "/about" },
  ];

  return (
    <div
      className={`sidebar ${isExpanded ? "expanded" : ""}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      

      <ul>
        {menuItems.map((item, index) => (
          <li key={index} onClick={() => navigate(item.path)}>
            <span className="icon">{item.icon}</span>
            {isExpanded && <span className="text">{item.label}</span>}
          </li>
        ))}
      </ul>

      {/* Espace entre les autres boutons et CONTACT */}
      <div style={{ marginTop: '-60px' }} />

      {/* Bouton CONTACT avec un espace */}
      <ul>
        <li onClick={() => navigate("/contact")}>
          <span className="icon"><FaEnvelope /></span>
          {isExpanded && <span className="text">Contact</span>}
        </li>
      </ul>
    </div>
  );
};

export default Navbar;
