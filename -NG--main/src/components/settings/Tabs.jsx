import { useState, useEffect } from 'react';

const Tabs = ({ tabs, activeTab, onChange }) => {
  // Animation pour les onglets lors du changement
  useEffect(() => {
    const tabsElement = document.querySelector('.tabs');
    if (tabsElement) {
      const activeTabElement = tabsElement.querySelector('.tab.active');
      if (activeTabElement) {
        
        activeTabElement.style.opacity = '0';
        activeTabElement.style.transform = 'translateY(5px)';
        
        setTimeout(() => {
          activeTabElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          activeTabElement.style.opacity = '1';
          activeTabElement.style.transform = 'translateY(0)';
        }, 50);
      }
    }
  }, [activeTab]);

  return (
    <div className="tabs">
      {tabs.map((tab, index) => (
        <div
          key={index}
          className={`tab ${activeTab === index ? 'active' : ''}`}
          onClick={() => onChange(index)}
        >
          {tab.label}
          {activeTab === index && (
            <div className="tab-indicator" />
          )}
        </div>
      ))}
    </div>
  );
};

export default Tabs;