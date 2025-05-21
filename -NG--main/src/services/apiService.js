import axios from 'axios';

// Base URL for your backend API
const API_BASE_URL = 'http://localhost:8000';

export const apiService = {
    // Function to upload CSV file and get predictions
    uploadCSV: async (formData) => {
        try {
            console.log('Sending request to:', `${API_BASE_URL}/upload_csv/`);
            
            // Debug formData contents
            console.log('FormData contents:');
            for (let pair of formData.entries()) {
                console.log(pair[0], ':', 
                    pair[0] === 'relations' ? 
                        JSON.parse(pair[1]) : 
                        (pair[0] === 'file' ? 
                            `File: ${pair[1].name}, type: ${pair[1].type}, size: ${pair[1].size}` : 
                            pair[1])
                );
            }
            
            // Log the request configuration
            console.log('Request headers:', {
                'Content-Type': 'multipart/form-data'
            });
            
            const response = await axios.post(`${API_BASE_URL}/upload_csv/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            console.log('Response status:', response.status);
            console.log('Response data:', response.data);
            return response.data;
        } catch (error) {
            console.error('API Error:', error);
            console.error('Error response:', error.response?.data);
            throw error.response?.data || error.message;
        }
    },

    // Function to get CSV graph visualization
    getCSVGraph: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/csvkg/visualize`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Function to download graph in different formats
    downloadGraph: async (format) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/download/`, {
                params: {
                    db_name: 'csvkg',
                    format: format.toLowerCase()
                },
                responseType: 'blob'
            });
            
            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `csvkg_graph.${format.toLowerCase()}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            
            return 'Download started';
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Function to upload OWL file
    uploadOWL: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await axios.post(`${API_BASE_URL}/upload_ontology/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Function to get OWL graph visualization
    getOWLGraph: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/owlkg/visualize`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    // Function to predict relationships
    predictRelations: async (file) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    }
};