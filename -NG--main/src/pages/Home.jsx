import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const [showText, setShowText] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [loginMessage, setLoginMessage] = useState("");
  const [signupMessage, setSignupMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowText(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const toggleLogin = () => {
    setShowLogin(true);
    setShowLogout(false);
    setShowSignup(false);
  };

  const toggleLogout = () => {
    setShowLogout(true);
    setShowLogin(false);
    setShowSignup(false);
  };

  const toggleSignup = () => {
    setShowSignup(true);
    setShowLogin(false);
    setShowLogout(false);
  };

  const closeForm = () => {
    setShowLogin(false);
    setShowLogout(false);
    setShowSignup(false);
  };

  const isPopupVisible = showLogin || showLogout || showSignup;

  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const response = await fetch("http://localhost/kglogin/login.php", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    setLoginMessage(data.message);
    // Optionally, close the form or update UI on success
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const response = await fetch("http://localhost/kglogin/signup.php", {
      method: "POST",
      body: formData,
    });
    const data = await response.json();
    setSignupMessage(data.message);
    // Optionally, close the form or update UI on success
  };

  return (
    <div className="homeWrapper">
      <div className={`homeContent ${isPopupVisible ? "blurred" : ""}`}>
        <video autoPlay loop muted className="backgroundVideo">
          <source src="/data0.mp4" type="video/mp4" />
        </video>

        {showText && (
          <>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="welcomeText"
            >
              Bienvenue
            </motion.h1>

            <div className="buttonGroup">
              <button onClick={toggleLogin} className="topButton">Login</button>
              <button onClick={toggleLogout} className="topButton">Logout</button>
            </div>

            <div className="bottomButtonWrapper">
              <motion.button
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/home2")}
                className="circleNavButton"
              />
            </div>
          </>
        )}
      </div>

      {/* LOGIN FORM */}
      {showLogin && (
        <div className="popup">
          <div className="custom-login-box">
            <p className="custom-login-title">Login</p>
            <form onSubmit={handleLogin}>
              <div className="input-container">
                <span className="icon">@</span>
                <input type="text" name="username" placeholder="Username" required />
              </div>
              <div className="input-container">
                <span className="icon">🔒</span>
                <input type="password" name="password" placeholder="Password" required />
              </div>
              <div className="button-row">
                <button type="submit" className="custom-btn">Login</button>
                <button type="button" className="custom-btn" onClick={toggleSignup}>Sign Up</button>
              </div>
              <button type="button" className="custom-btn full-width">Forgot Password</button>
              <button onClick={closeForm} type="button" className="closeBtn">Fermer</button>
            </form>
            {loginMessage && <div className="login-message">{loginMessage}</div>}
          </div>
        </div>
      )}

      {/* SIGNUP FORM */}
      {showSignup && (
        <div className="popup">
          <div className="custom-login-box">
            <p className="custom-login-title">Sign Up</p>
            <form onSubmit={handleSignup}>
              <div className="input-container">
                <span className="icon">@</span>
                <input type="text" name="username" placeholder="Username" required />
              </div>
              <div className="input-container">
                <span className="icon">🔒</span>
                <input type="password" name="password" placeholder="Password" required />
              </div>
              <div className="button-row">
                <button type="submit" className="custom-btn">Register</button>
                <button type="button" onClick={toggleLogin} className="custom-btn">Back to Login</button>
              </div>
              <button onClick={closeForm} type="button" className="closeBtn">Fermer</button>
            </form>
            {signupMessage && <div className="signup-message">{signupMessage}</div>}
          </div>
        </div>
      )}

      {/* LOGOUT FORM */}
      {showLogout && (
        <div className="popup">
          <div className="custom-login-box">
            <p className="custom-login-title">Logout</p>
            <div style={{ marginBottom: "20px", textAlign: "center" }}>
              Voulez-vous vraiment vous déconnecter ?
            </div>
            <div className="button-row">
              <button className="custom-btn">Confirmer</button>
              <button onClick={closeForm} className="custom-btn">Annuler</button>
            </div>
            <button onClick={closeForm} className="closeBtn">Fermer</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
