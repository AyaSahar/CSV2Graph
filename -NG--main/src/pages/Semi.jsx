import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './UploadCSV.css';
import { apiService } from '../services/apiService';

const Semi = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [isAnimated, setIsAnimated] = useState(false);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [relationsJson, setRelationsJson] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [buttonColor, setButtonColor] = useState('#fec195');
  const [jsonError, setJsonError] = useState('');
  const [parsedRelations, setParsedRelations] = useState([]);
  const [visualizationHTML, setVisualizationHTML] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [visualizationError, setVisualizationError] = useState('');

  useEffect(() => {
    setTimeout(() => {
      setIsAnimated(true);
    }, 100); 
  }, []);

  useEffect(() => {
    if (relationsJson.trim() !== '') {
      setButtonColor('#4CAF50');
    } else {
      setButtonColor('#fec195');
    }
  }, [relationsJson]);

  const goToAuto = () => {
    navigate('/Auto');
  };

  const handleSemiClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file && file.name.endsWith('.csv')) {
      try {
        console.log('File selected:', file.name);
        console.log('File type:', file.type);
        console.log('File size:', file.size);
        
        setSelectedFile(file);
        alert('CSV file selected successfully! Please add JSON relations and click upload.');
      } catch (error) {
        console.error('Error handling file:', error);
        alert('Error selecting file');
      }
    } else {
      alert('Please select a valid CSV file');
    }
  };

  const handleDownloadClick = async (format) => {
    try {
      await apiService.downloadGraph(format);
      setShowDownloadOptions(false);
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download: ' + error.message);
    }
  };

  const validateJson = () => {
    if (!relationsJson.trim()) {
      setJsonError('Relations JSON is required');
      return false;
    }

    try {
      const parsed = JSON.parse(relationsJson);
      
      if (!Array.isArray(parsed)) {
        setJsonError('Relations must be an array');
        return false;
      }

      // Check if each relation has the required fields
      const validRelations = parsed.every(relation => 
        relation.from && relation.to && relation.type
      );

      if (!validRelations) {
        setJsonError('Each relation must have "from", "to", and "type" fields');
        return false;
      }

      setParsedRelations(parsed);
      setJsonError('');
      return true;
    } catch (error) {
      setJsonError('Invalid JSON: ' + error.message);
      return false;
    }
  };

  const handleUpload = async () => {
    console.log("=== Starting Upload ===");
    if (!selectedFile) {
      alert('Please select a CSV file first');
      return;
    }
    
    if (!validateJson()) {
      alert('Please provide valid JSON relations');
      return;
    }

    try {
      console.log("File to upload:", selectedFile.name);
      console.log("Relations to upload:", parsedRelations);
      console.log("Relations stringified:", relationsJson);
      
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('relations', relationsJson);
      
      // Verify the formData contents
      console.log("FormData created, verifying contents:");
      // We can't directly log formData content here, but we'll check in apiService
      
      console.log("Sending to backend...");
      const response = await apiService.uploadCSV(formData);
      console.log("Backend response:", response);
      
      if (response.message === "Graph created successfully!") {
        alert('CSV file uploaded successfully with relations!');
        setSelectedFile(null);
        setRelationsJson('');
        setParsedRelations([]);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert('Error uploading: ' + (error.message || 'Unknown error'));
    }
  };

  const fetchVisualization = async () => {
    try {
      setIsLoading(true);
      setVisualizationError('');
      const data = await apiService.getCSVGraph();
      setVisualizationHTML(data);
    } catch (error) {
      console.error('Error fetching visualization:', error);
      setVisualizationError('Failed to load visualization. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="upload-container" style={{ overflow: 'hidden', height: '110vh' }}>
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
          marginTop: '-20px'
        }}
      >
        <button className="option-button" onClick={handleSemiClick}>
          Upload File
        </button>

        <div style={{ width: '300px' }}>
          <textarea
            placeholder="Paste JSON relations array here..."
            value={relationsJson}
            onChange={(e) => setRelationsJson(e.target.value)}
            style={{
              padding: '14px',
              fontSize: '12px',
              fontWeight: 'bold',
              color: '#fff',
              backgroundColor: 'rgba(0, 53, 102, 0.3)',
              border: '2px solid #003566',
              borderRadius: '6px',
              cursor: 'text',
              transition: 'all 0.3s ease',
              boxShadow: 'none',
              backdropFilter: 'blur(2px)',
              width: '100%',
              minHeight: '200px',
              fontFamily: 'monospace'
            }}
          />
          {jsonError && (
            <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
              {jsonError}
            </div>
          )}
          <div style={{ fontSize: '11px', color: '#bde0fe', marginTop: '5px' }}>
            Format: [{'{'}from: "Column1", to: "Column2", type: "RELATION_TYPE"{'}'}], ...
          </div>
        </div>

        <button 
          className="option-button" 
          onClick={handleUpload}
          style={{ 
            backgroundColor: buttonColor,
            padding: '13px 27px'
          }}
        >
          Upload with Relations
        </button>

        <button 
          className="option-button" 
          style={{ 
            padding: '13px 27px',
          }}
          onClick={fetchVisualization}
        >
          Visualize Data
        </button>

        <button className="option-button" onClick={goToAuto}>
          Automatique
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
                onClick={() => handleDownloadClick('html')}
                style={{ 
                  padding: '10px 35px', 
                  fontSize: '14px',
                  borderRadius: '8px 8px 0 0',
                  borderTop: 'none'
                }}
              >
                HTML
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('dump')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderRadius: '0',
                  borderTop: 'none'
                }}
              >
                DUMP
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('cypher')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderRadius: '0',
                  borderTop: 'none'
                }}
              >
                Cypher
              </button>
              <button 
                className="animated-button option-button" 
                onClick={() => handleDownloadClick('json')}
                style={{ 
                  padding: '10px 15px', 
                  fontSize: '14px',
                  borderRadius: '0 0 8px 8px',
                  borderTop: 'none'
                }}
              >
                JSON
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
          border: '0.5px solid rgb(0, 54, 216)',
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
        <h3>Visualisation des données</h3>
        
        {/* Loading indicator */}
        {isLoading && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            height: '80%',
            width: '100%'
          }}>
            <div style={{ color: '#fec195', fontSize: '16px' }}>Loading visualization...</div>
          </div>
        )}

        {/* Error message */}
        {visualizationError && (
          <div style={{ color: 'red', marginTop: '20px' }}>
            {visualizationError}
          </div>
        )}

        {/* Visualization content */}
        {visualizationHTML && !isLoading && (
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
                ${visualizationHTML}
              `}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                backgroundColor: 'transparent',
                overflow: 'hidden'
              }}
              title="Graph Visualization"
            />
          </div>
        )}

        {/* Display parsed relations when no visualization is loaded */}
        {!visualizationHTML && !isLoading && parsedRelations.length > 0 && (
          <div style={{ 
            marginTop: '20px',
            width: '100%',
            padding: '15px',
            maxHeight: '80%',
            overflowY: 'auto'
          }}>
            <h4>Current Relations:</h4>
            {parsedRelations.map((relation, index) => (
              <div key={index} style={{
                padding: '8px',
                margin: '4px 0',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '4px',
                fontSize: '14px'
              }}>
                {relation.from} --[{relation.type}]--{'>'}  {relation.to}
              </div>
            ))}
          </div>
        )}
        
        {/* Show example when no visualization or relations are present */}
        {!visualizationHTML && !isLoading && parsedRelations.length === 0 && (
          <div style={{ 
            marginTop: '20px',
            width: '100%',
            padding: '15px',
            opacity: 0.7
          }}>
            <h4>Example Relations Format:</h4>
            <p style={{
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              padding: '15px',
              borderRadius: '5px',
              fontSize: '12px'
            }}>
              JSON array with objects containing "from", "to", and "type" fields.
            </p>
            <p style={{fontSize: '12px', marginTop: '10px'}}>
              Example: Use column names from your CSV like "First Name", "Company", "Email", etc.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Semi;
