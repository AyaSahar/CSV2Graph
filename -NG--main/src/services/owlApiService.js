import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/owlkg';

const owlApiService = {
  // Get visualization
  getVisualization: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/visualize`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to load visualization: ${error.message}`);
    }
  },

  // Handle file upload
  handleFileUpload: async (file) => {
    if (!file || !file.name.endsWith('.owl')) {
      throw new Error('Please select an OWL file.');
    }
    // For now, just log the file name as per current implementation
    console.log("Fichier OWL sélectionné :", file.name);
    return file.name;
  },

  // Handle download format selection
  handleDownloadFormat: async (format) => {
    // For now, just return the format as per current implementation
    return `Vous avez choisi le format : ${format}`;
  }
};

export default owlApiService; 