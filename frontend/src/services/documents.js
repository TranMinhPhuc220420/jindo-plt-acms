import api from './api';

/**
 * Document Service
 * Handles all document-related API operations
 */
const documentService = {
  /**
   * Get paginated list of documents with filters
   * @param {Object} params - Query parameters
   */
  async getDocuments(params = {}) {
    const response = await api.get('/documents', { params });
    return response.data;
  },

  /**
   * Get a single document by ID with full metadata for editing
   * @param {number} id - Document ID
   */
  async getDocument(id) {
    const response = await api.get(`/documents/${id}`);
    return response.data;
  },

  /**
   * Upload a new document
   * @param {FormData} formData - Form data with file and metadata
   * @param {Function} onProgress - Progress callback (optional)
   */
  async uploadDocument(formData, onProgress = null) {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    
    if (onProgress) {
      config.onUploadProgress = onProgress;
    }
    
    const response = await api.post('/documents', formData, config);
    return response.data;
  },

  /**
   * Update an existing document
   * @param {number} id - Document ID
   * @param {FormData} formData - Form data with updates
   * @param {Function} onProgress - Progress callback (optional)
   */
  async updateDocument(id, formData, onProgress = null) {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };

    if (onProgress) {
      config.onUploadProgress = onProgress;
    }

    // Ensure _method is set to PUT for Laravel to handle multipart/form-data correctly
    if (formData instanceof FormData) {
        formData.set('_method', 'PUT');
    }

    // Use POST with _method=PUT to support file uploads in updates
    const response = await api.post(`/documents/${id}`, formData, config);
    return response.data;
  },

  /**
   * Delete a document (soft delete)
   * @param {number} id - Document ID
   */
  async deleteDocument(id) {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  /**
   * Permanently delete a document
   * @param {number} id - Document ID
   */
  async forceDeleteDocument(id) {
    const response = await api.delete(`/documents/${id}/force`);
    return response.data;
  },

  /**
   * Restore a soft-deleted document
   * @param {number} id - Document ID
   */
  async restoreDocument(id) {
    const response = await api.post(`/documents/${id}/restore`);
    return response.data;
  },

  /**
   * Get download URL for a document
   * @param {number} id - Document ID
   */
  getDownloadUrl(id) {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    return `${baseUrl}/documents/${id}/download`;
  },

  /**
   * Download a document
   * @param {number} id - Document ID
   * @param {string} filename - Original filename
   */
  async downloadDocument(id, filename) {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  /**
   * Get document statistics
   */
  async getStatistics() {
    const response = await api.get('/documents/statistics');
    return response.data.data;
  },

  /**
   * Get preview info for a document (check if previewable)
   * @param {number} id - Document ID
   */
  async getPreviewInfo(id) {
    const response = await api.get(`/documents/${id}/preview-info`);
    return response.data;
  },

  /**
   * Get preview URL for a document
   * @param {number} id - Document ID
   */
  getPreviewUrl(id) {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
    return `${baseUrl}/documents/${id}/preview`;
  },

  /**
   * Fetch preview blob for a document
   * @param {number} id - Document ID
   */
  async getPreviewBlob(id) {
    const response = await api.get(`/documents/${id}/preview`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default documentService;
