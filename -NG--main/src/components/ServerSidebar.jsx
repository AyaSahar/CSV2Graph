import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';


const UserIcon = () => (
  <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
  </svg>
);

const ServerIcon = () => (
  <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 6h-8l-2-2H4C2.9 4 2.01 4.9 2.01 6L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z"/>
  </svg>
);

const PrivacyIcon = () => (
  <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
  </svg>
);

const NotificationIcon = () => (
  <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
  </svg>
);

const AppearanceIcon = () => (
  <svg className="sidebar-item-icon" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
  </svg>
);




const ServerSidebar = () => {
  const location = useLocation();
  const [activeServers, setActiveServers] = useState([]);
  
  // Vérifier si nous sommes dans la section des paramètres du serveur
  const isServerSettings = location.pathname.includes('/settings/server/');
  
  
  
  
  // Gestion du toggle des sections de serveurs
  const toggleServerSection = () => {
    setActiveServers(activeServers.length === mockServers.length ? [] : mockServers.map(s => s.id));
  };

  return (
    <div className="settings-sidebar">
      <div className="sidebar-header">
        <h3>settings</h3>
      </div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-title">Paramètres utilisateur</div>
        <NavLink to="/settings/user" className={({isActive}) => 
          `sidebar-item ${isActive ? 'active' : ''}`}>
          <UserIcon />
          <span>Mon compte</span>
        </NavLink>
        
        <NavLink to="/settings/notifications" className={({isActive}) => 
          `sidebar-item ${isActive ? 'active' : ''}`}>
          <NotificationIcon />
          <span>Notifications</span>
        </NavLink>
        <NavLink to="/settings/appearance" className={({isActive}) => 
          `sidebar-item ${isActive ? 'active' : ''}`}>
          <AppearanceIcon />
          <span>Apparence</span>
        </NavLink>
      </div>
      
      <div className="sidebar-section">
        <div 
          className="sidebar-section-title" 
          onClick={toggleServerSection} 
          style={{cursor: 'pointer'}}
        >
          
        </div>
        

      </div>
    </div>
  );
};

export default ServerSidebar;