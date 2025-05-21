import React, { useState } from 'react';
import './UploadCSV.css';
import { useNavigate } from 'react-router-dom'; 


const UploadCSV = () => {
  const [showOptions, setShowOptions] = useState(false);
  const navigate = useNavigate(); 
  const goToSemi = () => {
    navigate('/Semi');
  };
  
  const goToAuto = () => {
    navigate('/Auto');
  };
  
  const handleClick = () => {
    setShowOptions(!showOptions);
  };

  return (
    <div className="upload-container ">
        <div className="upload-csv-page">
      <button className="animated-button " onClick={handleClick}>
        Upload File
        <div className="star star-1">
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
        <div className="star star-2">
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
        <div className="star star-3">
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
        <div className="star star-4">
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
        <div className="star star-5">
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
        <div className="star star-6">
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
      </button>
      </div>
      {showOptions && (
  <div className="option-buttons">
    <button className="option-button" onClick={goToSemi}>
      Semi-Automatique
    </button>
    <button className="option-button" onClick={goToAuto}>
      Automatique
    </button>
  </div>
)}

    </div>
  );
};

export default UploadCSV;
