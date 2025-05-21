import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './UploadCSV.css';
import { apiService } from '../services/apiService';

const Auto = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const [isAnimated, setIsAnimated] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [visualizationHTML, setVisualizationHTML] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setTimeout(() => {
      setIsAnimated(true);
    }, 100); 
  }, []);

  const goToAuto = () => {
    fileInputRef.current.click();
  };

  const goToSemi = () => {
    navigate('/Semi');
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file && file.name.endsWith('.csv')) {
      try {
        setSelectedFile(file);
        setIsLoading(true);
        setError('');
        
        // Call the predict endpoint
        const response = await apiService.predictRelations(file);
        
        if (response.status === 'success') {
          alert('File processed successfully! Click "Visualize Data" to see the results.');
        } else {
          setError(response.message || 'Error processing file');
        }
      } catch (error) {
        console.error('Error processing file:', error);
        setError(error.message || 'Error processing file');
      } finally {
        setIsLoading(false);
      }
    } else {
      alert('Please select a valid CSV file');
    }
  };

  const handleDownloadClick = async (format) => {
    try {
      setIsLoading(true);
      setError('');
      await apiService.downloadGraph(format);
      setShowDownloadOptions(false);
    } catch (error) {
      console.error('Error downloading file:', error);
      setError(error.message || 'Error downloading file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    console.log("Recherche effectuée pour :", searchQuery);
  };

  const fetchVisualization = async () => {
    try {
      setIsLoading(true);
      setError('');
      const data = await apiService.getCSVGraph();
      setVisualizationHTML(data);
    } catch (error) {
      console.error('Error fetching visualization:', error);
      setError('Failed to load visualization. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="upload-container" style={{ overflow: 'hidden', height: '90vh' }}>
      {/* Barre de recherche fixe en haut */}
      <motion.div
        initial={{ opacity: 0, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        style={{
          position: 'fixed',
          top: '20px',
          left: '-30%',
          transform: 'translateX(-50%)',
          zIndex: 100,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          padding: '0 20px'
        }}
      >
        <div className="InputContainer">
          <input
            type="text"
            className="input"
            placeholder="Search.."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
            ref={searchInputRef}
          />
        </div>
      </motion.div>

      {/* Conteneur principal avec marge pour la barre de recherche */}
      <motion.div
        initial={{ x: 0, alignItems: 'center' }}
        animate={{ x: isAnimated ? -300 : 0 }}
        transition={{ duration: 1 }}
        className="upload-csv-page option-buttons"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '1.5rem',
          marginLeft: '-200px',
          marginTop: '60px'
        }}
      >
        <button className="option-button" onClick={goToAuto}>
          Upload File
        </button>

        <button 
          className="option-button"
          onClick={fetchVisualization}
          disabled={isLoading}
        >
          Visualize Data
        </button>

        <button 
          className="option-button" 
          onClick={goToSemi}
          style={{ padding: '13px 15px' }}
        >
          Semi-Automatique
        </button>

        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <button 
            className="option-button" 
            onClick={() => setShowDownloadOptions(!showDownloadOptions)}
            style={{ width: '100%' }}
          >
            Download
          </button>
          
          {showDownloadOptions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 50 }}
              transition={{ duration: 0.2 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%'
              }}
            >
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('DUMP')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderRadius: '8px 8px 0 0',
                  borderBottom: 'none'
                }}
              >
                DUMP
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('CYPHER')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderTop: 'none',
                  borderBottom: 'none'
                }}
              >
                CYPHER
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('JSON')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderTop: 'none',
                  borderBottom: 'none'
                }}
              >
                JSON
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('HTML')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderRadius: '0 0 8px 8px',
                  borderTop: 'none'
                }}
              >
                HTML
              </button>
            </motion.div>
          )}
        </div>

        <input
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </motion.div>

      {/* Zone de visualisation à droite */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        style={{
          position: 'absolute',
          left: '450px',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '60%',
          height: '70%',
          backgroundColor: 'rgba(255, 255, 255, 0)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderRadius: '20px',
          border: '0.5px solid #00b4d8',
          boxShadow: '0 0 15px rgba(0, 180, 216, 0.2)',
          padding: '20px',
          color: '#fec195',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          overflow: 'hidden'
        }}
      >
        <h3 style={{ 
          margin: '0 0 20px 0',
          color: '#fec195',
          fontSize: '1.5rem',
          textAlign: 'center'
        }}>
          Visualisation des données
        </h3>
        {isLoading ? (
          <div style={{ color: 'white', textAlign: 'center' }}>
            Loading...
          </div>
        ) : error ? (
          <div style={{ color: 'red', textAlign: 'center' }}>
            {error}
          </div>
        ) : visualizationHTML ? (
          <div style={{ width: '100%', height: 'calc(100% - 40px)', overflow: 'hidden' }}>
            <iframe
              srcDoc={`
                <style>
                  body, html { 
                    margin: 0; 
                    padding: 0; 
                    overflow: hidden;
                    background-color: transparent;
                  }
                  #mynetwork { 
                    width: 100%; 
                    height: 100vh; 
                    overflow: hidden;
                    background-color: transparent;
                  }
                  .vis-network {
                    background-color: transparent !important;
                  }
                  .vis-manipulation {
                    background-color: transparent !important;
                  }
                  .vis-edit-mode {
                    background-color: transparent !important;
                  }
                  .vis-button {
                    background-color: transparent !important;
                  }
                  .vis-navigation {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-up {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-down {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-left {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-right {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-zoomIn {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-zoomOut {
                    background-color: transparent !important;
                  }
                  .vis-button.vis-zoomExtends {
                    background-color: transparent !important;
                  }
                </style>
                ${visualizationHTML}
              `}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                backgroundColor: 'transparent',
                margin: 0,
                padding: 0
              }}
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        ) : (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            height: 'calc(100% - 40px)',
            width: '100%'
          }}>
            <h3>Upload a CSV file to visualize the data</h3>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Auto;
