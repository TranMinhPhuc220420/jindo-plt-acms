import api from './api';

/**
 * Subjects Service
 * CRUD operations for subject management
 */
const subjectService = {
  /**
   * Get paginated list of subjects
   */
  getSubjects: async (params = {}) => {
    const response = await api.get('/subjects', { params });
    return response.data;
  },

  /**
   * Get all subjects (no pagination, for dropdowns)
   */
  getAllSubjects: async () => {
    const response = await api.get('/subjects/all');
    return response.data;
  },

  /**
   * Get a single subject by ID
   */
  getSubject: async (id) => {
    const response = await api.get(`/subjects/${id}`);
    return response.data;
  },

  /**
   * Create a new subject
   */
  createSubject: async (data) => {
    const response = await api.post('/subjects', data);
    return response.data;
  },

  /**
   * Update an existing subject
   */
  updateSubject: async (id, data) => {
    const response = await api.put(`/subjects/${id}`, data);
    return response.data;
  },

  /**
   * Delete a subject
   */
  deleteSubject: async (id) => {
    const response = await api.delete(`/subjects/${id}`);
    return response.data;
  },
};

export default subjectService;
