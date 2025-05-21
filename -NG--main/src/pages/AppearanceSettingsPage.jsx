import React, { useState, useEffect } from 'react';

const AppearanceSettingsPage = () => {
  const [theme, setTheme] = useState('light');
  const [primaryColor, setPrimaryColor] = useState('#7289da');

  // Appliquer les changements de thème à l'application
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);


  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', primaryColor);
  }, [primaryColor]);

  return (
    <div className="appearance-settings-page p-4 space-y-6">
      <header className="settings-header">
        <h2 className="settings-title text-xl font-semibold">Paramètres d'apparence</h2>
      </header>

      <section className="settings-section">
        <h3 className="section-title text-lg font-medium">Thème</h3>
        <div className="form-group mt-2">
          <label htmlFor="theme-select" className="form-label block mb-1">Choisissez le thème :</label>
          <select
            id="theme-select"
            className="form-input p-2 rounded border"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="light">Clair</option>
            <option value="dark">Sombre</option>
          </select>
        </div>
      </section>

      
    </div>
  );
};

export default AppearanceSettingsPage;