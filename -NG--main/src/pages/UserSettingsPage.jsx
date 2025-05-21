import { useState, useRef, useEffect } from 'react';
import Tabs from '../components/settings/Tabs';


const UserSettingsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [saved, setSaved] = useState(false);
  const formRef = useRef(null);

  const [userData, setUserData] = useState({
    username: 'User',
    email: 'user@example.com',
    aboutMe: '',
    
    privacySettings: {
      allowDirectMessages: true,
      filterExplicitContent: false,
    }
  });

  useEffect(() => {
    const elements = document.querySelectorAll('.settings-section');
    elements.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      setTimeout(() => {
        el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 100 + i * 100);
    });
  }, [activeTab]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
  };

  const handlePrivacyChange = (e) => {
    const { name, checked } = e.target;
    setUserData(prev => ({
      ...prev,
      privacySettings: {
        ...prev.privacySettings,
        [name]: checked
      }
    }));
  };

  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setUserData(prev => ({ ...prev, avatar: URL.createObjectURL(e.target.files[0]) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { label: 'Mon compte' },
    { label: 'Profil' },
    { label: 'Confidentialité' }
  ];

  return (
    <div>
      <div className="settings-header">
        <h2 className="settings-title">Paramètres utilisateur</h2>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 0 && (
        <form ref={formRef} className="settings-form" onSubmit={handleSubmit}>
          <div className="settings-section">
            <h3 className="section-title">Informations du compte</h3>
            <div className="form-group">
              <label className="form-label">Nom d'utilisateur</label>
              <input
                type="text"
                name="username"
                className="form-input"
                value={userData.username}
                onChange={handleInputChange}
              />
              <div className="form-description">
                Vous pouvez modifier votre nom d'utilisateur une fois tous les 7 jours.
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={userData.email}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="settings-section">
            <h3 className="section-title">Image</h3>
            <div className="form-group avatar-wrapper">
              <div className="image">
                {userData.avatar ? (
                  <img src={userData.avatar} alt="image" className="avatar-img" />
                ) : (
                  userData.username.charAt(0).toUpperCase()
                )}
              </div>
              <label className="button button-secondary avatar-upload">
                Changer l'image
                <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
              </label>
            </div>
          </div>

          <div className="settings-section align-right">
            <button type="submit" className={`button button-primary ${saved ? 'saved' : ''}`}>
              {saved ? 'Sauvegardé !' : 'Sauvegarder les changements'}
              {saved && <span className="checkmark">✓</span>}
            </button>
          </div>
        </form>
      )}

      {activeTab === 1 && (
        <div className="settings-form">
          <div className="settings-section">
            <h3 className="section-title">Profil personnalisé</h3>
            <div className="form-group">
              <label className="form-label">À propos de moi</label>
              <textarea
                className="form-input"
                name="aboutMe"
                value={userData.aboutMe}
                onChange={handleInputChange}
                placeholder="Partagez quelques détails sur vous..."
                style={{ height: '100px', resize: 'vertical' }}
              />
              <div className="form-description">Jusqu'à 190 caractères</div>
            </div>

            <div className="form-group">
              <label className="form-label">Statut personnalisé</label>
              <input
                type="text"
                name="status"
                className="form-input"
                placeholder="Définir un statut..."
              />
            </div>

            <div className="align-right">
              <button
                className={`button button-primary ${saved ? 'saved' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSaved(true);
                  setTimeout(() => setSaved(false), 2000);
                }}
              >
                {saved ? 'Sauvegardé !' : 'Sauvegarder le profil'}
                {saved && <span className="checkmark">✓</span>}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 2 && (
        <div className="settings-form">
          <div className="settings-section">
            <h3 className="section-title">Confidentialité & Sécurité</h3>
            <div className="form-group">
              <label className="form-label">
                <input
                  type="checkbox"
                  name="allowDirectMessages"
                  checked={userData.privacySettings.allowDirectMessages}
                  onChange={handlePrivacyChange}
                />
                Autoriser les messages directs des membres du serveur
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">
                <input
                  type="checkbox"
                  name="filterExplicitContent"
                  checked={userData.privacySettings.filterExplicitContent}
                  onChange={handlePrivacyChange}
                />
                Filtrer le contenu explicite
              </label>
            </div>

            <div className="form-group">
              <h4 className="form-label">Sécurité du compte</h4>
              <button className="button button-secondary">Changer le mot de passe</button>
              <button className="button button-secondary">Activer l'authentification à deux facteurs</button>
            </div>

            <div className="align-right">
              <button
                className={`button button-primary ${saved ? 'saved' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  setSaved(true);
                  setTimeout(() => setSaved(false), 2000);
                }}
              >
                {saved ? 'Sauvegardé !' : 'Sauvegarder les paramètres'}
                {saved && <span className="checkmark">✓</span>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSettingsPage;