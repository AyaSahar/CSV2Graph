import React, { useState, useRef } from 'react';
import './UploadCSV.css';
import { motion } from 'framer-motion';
import owlApiService from '../services/owlApiService';

const Stars = () => {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div className={`star star-${n}`} key={n}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 784.11 815.53">
            <path
              className="fil0"
              d="M392.05 0c-20.9,210.08 -184.06,378.41 -392.05,407.78 
              207.96,29.37 371.12,197.68 392.05,407.74 
              20.93,-210.06 184.09,-378.37 392.05,-407.74 
              -207.98,-29.38 -371.16,-197.69 -392.06,-407.78z"
            />
          </svg>
        </div>
      ))}
    </>
  );
};

const UploadOWL = () => {
  const [clickCount, setClickCount] = useState(0);
  const [showDownload, setShowDownload] = useState(false);
  const [animateLeft, setAnimateLeft] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [showDataVisualization, setShowDataVisualization] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [visualizationHtml, setVisualizationHtml] = useState('');
  
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);

  const handleVisualize = async () => {
    setIsLoading(true);
    try {
      const data = await owlApiService.getVisualization();
      setVisualizationHtml(data);
      setShowDataVisualization(true);
    } catch (error) {
      alert(`Failed to load visualization: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = () => {
    if (clickCount === 0) {
      setShowDownload(true);
      setAnimateLeft(true);
      setClickCount(1);
      setTimeout(() => {
        setShowDataVisualization(true);
      }, 700);
    } else {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }
  };
  
  const handleSearch = (e) => {
    e.preventDefault();
    console.log("Recherche effectuée pour :", searchQuery);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    try {
      await owlApiService.handleFileUpload(file);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDownloadClick = async (type) => {
    try {
      const message = await owlApiService.handleDownloadFormat(type);
      alert(message);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="upload-container">
      <motion.div
        className="upload-csv-page"
        initial={{ x: 0 }}
        animate={{ x: animateLeft ? -410 : 0 }}
        transition={{ duration: 0.7 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}
      >
        {/* Upload File */}
        <motion.button
          className="animated-button"
          onClick={handleClick}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          whileHover={{ scale: 1.05 }}
        >
          Upload File
          {(isHovered || clickCount === 0) && <Stars />}
        </motion.button>

        {/* Download + Options */}
        {showDownload && (
          <>
            <button 
              className="option-button"
              style={{ padding: '13px 25px' }}
              onClick={handleVisualize}
            >
              Visualize Data
            </button>
            <button className="option-button" onClick={() => setShowDownloadOptions(prev => !prev)}>
              Download
            </button>

            {showDownloadOptions && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  position: 'absolute',
                  left: 'calc(100% + 10px)',
                  top: 130,
                  backgroundColor: 'rgba(3, 4, 94, 0.2)',
                  backdropFilter: 'blur(8px)',
                  WebkitBackdropFilter: 'blur(8px)',
                  borderRadius: '12px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  zIndex: 10,
                  border: '1px solid rgba(0, 191, 255, 0.4)',
                }}
              >
                {['HTML', 'DUMP', 'Cypher', 'JSON'].map((format, index) => (
                  <button
                    key={format}
                    onClick={() => handleDownloadClick(format)}
                    className="animated-button option-button"
                    style={{
                      background: 'none',
                      color: 'white',
                      padding: '10px 25px',
                      fontSize: '14px',
                      border: 'none',
                      borderBottom: index !== 3 ? '1px solid #1e1e6a' : 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {format}
                  </button>
                ))}
              </motion.div>
            )}
          </>
        )}

        {/* Hidden file input */}
        <input
          type="file"
          accept=".owl"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </motion.div>

      {/* Visualisation des données */}
      {showDataVisualization && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'absolute',
            left: '450px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '60%',
            height: '70%',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            borderRadius: '20px',
            border: '1px solid #00b4d8',
            overflow: 'hidden',
            padding: '20px'
          }}
        >
          {isLoading ? (
            <div style={{ color: 'white', textAlign: 'center', paddingTop: '50%' }}>
              Loading visualization...
            </div>
          ) : (
            <div 
              style={{ 
                width: '100%', 
                height: '100%', 
                overflow: 'hidden',
                background: 'rgba(255, 255, 255, 0.05)'
              }}
            >
              <iframe 
                srcDoc={`
                  <style>
                    body, html { margin: 0; padding: 0; overflow: hidden; }
                    #mynetwork { width: 100%; height: 100vh; overflow: hidden; }
                  </style>
                  ${visualizationHtml}
                `}
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  border: 'none',
                  backgroundColor: 'transparent',
                  overflow: 'hidden'
                }}
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default UploadOWL;
