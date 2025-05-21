import React from 'react';
import './Contact.css';
import { motion } from 'framer-motion';

const Contact = () => {
  return (
    <motion.div className="contact-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
    >
      <motion.h1 
        className="contact-title"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1 }}
      >
        Contact Us
      </motion.h1>

      <motion.div 
        className="contact-emoji"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 1 }}
      >
        ✉️
      </motion.div>

      <motion.p 
        className="contact-email"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 1 }}
      >
        <a href="mailto:votre.email@example.com">votre.email@example.com</a>
      </motion.p>

      <motion.div 
        className="social-links-text"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.9, duration: 1 }}
      >
        <a href="https://github.com/ton-compte" target="_blank" rel="noopener noreferrer">GitHub</a>
        <span className="separator">•</span>
        <a href="https://t.me/ton_compte" target="_blank" rel="noopener noreferrer">Telegram</a>
        <span className="separator">•</span>
        <a href="https://facebook.com/ton.compte" target="_blank" rel="noopener noreferrer">Facebook</a>
        <span className="separator">•</span>
        <a href="https://instagram.com/ton_compte" target="_blank" rel="noopener noreferrer">Instagram</a>
      </motion.div>

      <motion.div 
        className="info-sections"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        <div className="info-section">
          <h2>TAHANOUT</h2>
          <p>Ihsene Khadidja</p>
        </div>
        <div className="info-section">
          <h2>DJEBBAR</h2>
          <p>Sahar aya</p>
        </div>
        <div className="info-section">
          <h2>Yessad</h2>
          <p>Aya</p>
        </div>
        <div className="info-section">
          <h2>Bensaha</h2>
          <p>Serine Aicha</p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Contact;
