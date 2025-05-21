
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ServerSidebar from "../components/ServerSidebar.jsx";
import './settings.css';


const SettingsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Animation d'entrée pour le conteneur des paramètres
    const container = document.querySelector('.settings-container');
    if (container) {
      container.style.opacity = '0';
      container.style.transform = 'scale(0.98)';
      
      setTimeout(() => {
        container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        container.style.opacity = '1';
        container.style.transform = 'scale(1)';
      }, 50);
    }
    
    // Gestionnaire pour la touche Escape
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        navigate('/');
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [navigate]);

  useEffect(() => {
    setIsAnimating(true);
    const timeout = setTimeout(() => {
      setIsAnimating(false);
    }, 300);
    
    return () => clearTimeout(timeout);
  }, [location.pathname]);

  return (
    <div className="settings-container">
      <ServerSidebar />
      <div className={`settings-content ${isAnimating ? 'page-transitioning' : ''}`}>
        <Outlet />
      </div>
    </div>
  );
};

export default SettingsPage;