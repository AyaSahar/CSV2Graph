import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { TbHomeFilled, TbLogin2 } from "react-icons/tb";
import { IoDocumentAttachOutline, IoSettingsOutline } from "react-icons/io5";
import { PiFileCsvLight } from "react-icons/pi";
import "./Sidebar.css";

const Sidebar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className={`sidebar ${open ? "open" : ""}`} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link to="/" className={location.pathname === "/" ? "active" : ""}>
        <TbHomeFilled />
        {open && <span>Home</span>}
      </Link>
      <Link to="/upload-csv" className={location.pathname === "/upload-csv" ? "active" : ""}>
        <PiFileCsvLight />
        {open && <span>Upload CSV</span>}
      </Link>
      <Link to="/upload-owl" className={location.pathname === "/upload-owl" ? "active" : ""}>
        <IoDocumentAttachOutline />
        {open && <span>Upload OWL</span>}
      </Link>
      <Link to="/login" className={location.pathname === "/login" ? "active" : ""}>
        <TbLogin2 />
        {open && <span>Login</span>}
      </Link>
      <Link to="/settings" className={location.pathname === "/settings" ? "active" : ""}>
        <IoSettingsOutline />
        {open && <span>Settings</span>}
      </Link>
    </div>
  );
};

export default Sidebar;
