import React, { useState } from 'react';

const NotificationsSettingsPage = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [smsNotifications, setSmsNotifications] = useState(false);

  const handleSave = () => {
    
    alert('Préférences de notifications enregistrées avec succès !');
  };

  return (
    <div className="notifications-settings-page">
      <div className="settings-header">
        <h2 className="settings-title">Paramètres de notifications</h2>
      </div>

      <div className="settings-section">
        <h3 className="section-title">Notifications</h3>
        <form className="settings-form">
          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={() => setEmailNotifications(!emailNotifications)}
              />
              Notifications par e-mail
            </label>
          </div>

          

          <div className="form-group">
            <label className="form-label">
              <input
                type="checkbox"
                checked={smsNotifications}
                onChange={() => setSmsNotifications(!smsNotifications)}
              />
              Notifications par SMS
            </label>
          </div>

          <button type="button" className="button button-primary" onClick={handleSave}>
            Enregistrer les préférences
          </button>
        </form>
      </div>
    </div>
  );
};

export default NotificationsSettingsPage;