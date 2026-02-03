import api from './api';

/**
 * Metadata Service
 * Provides data for dropdown filters (schools, classes, subjects, etc.)
 */
const metadataService = {
  /**
   * Get all metadata in one request
   */
  async getAll() {
    const response = await api.get('/metadata/all');
    return response.data.data;
  },

  /**
   * Get all schools
   */
  async getSchools() {
    const response = await api.get('/metadata/schools');
    return response.data.data;
  },

  /**
   * Get classes, optionally filtered by school
   */
  async getClasses(schoolId = null) {
    const params = schoolId ? { school_id: schoolId } : {};
    const response = await api.get('/metadata/classes', { params });
    return response.data.data;
  },

  /**
   * Get all subjects
   */
  async getSubjects() {
    const response = await api.get('/metadata/subjects');
    return response.data.data;
  },

  /**
   * Get all academic contexts
   */
  async getAcademicContexts() {
    const response = await api.get('/metadata/academic-contexts');
    return response.data.data;
  },

  /**
   * Get document types
   */
  async getDocumentTypes() {
    const response = await api.get('/metadata/document-types');
    return response.data.data;
  },
};

export default metadataService;
