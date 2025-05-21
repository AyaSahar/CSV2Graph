import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Home2 from "./pages/Home2";
import About from "./pages/About";
import Contact from "./pages/Contact";
import UploadCSV from "./pages/UploadCSV";
import Semi from "./pages/Semi";
import Auto from "./pages/Auto";
import UploadOWL from "./pages/UploadOWL";
import SettingsPage from './pages/SettingsPage';
import UserSettingsPage from './pages/UserSettingsPage';
import NotificationsSettingsPage from './pages/NotificationsSettingsPage';
import AppearanceSettingsPage from './pages/AppearanceSettingsPage';
import ServerSettingsPage from './pages/ServerSettingsPage';
<source src="/data6.mp4" type="video/mp4" />


function App() {
  return (
    <div className="app-container">
       <video
  autoPlay
  loop
  muted
  playsInline
  className="background-video"
>
  <source src="/data0.mp4" type="video/mp4" />
  Your browser does not support the video tag.
</video>

      <Navbar />
      <div className="main-content" style={{ padding: "1rem" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home2" element={<Home2 />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/upload-csv" element={<UploadCSV />} />
          <Route path="/semi" element={<Semi />} />
          <Route path="/auto" element={<Auto />} />
          <Route path="/upload-owl" element={<UploadOWL />} />
          <Route path="/settings" element={<SettingsPage />}>
            <Route index element={<UserSettingsPage />} />
            <Route path="user" element={<UserSettingsPage />} />
            <Route path="notifications" element={<NotificationsSettingsPage />} />
            <Route path="appearance" element={<AppearanceSettingsPage />} />
            <Route path="server" element={<ServerSettingsPage />} />
          </Route>
        </Routes>
      </div>
    </div>
  );
}

export default App;