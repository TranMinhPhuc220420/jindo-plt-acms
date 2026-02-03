import api from './api';

/**
 * School Classes Service
 * CRUD operations for class management
 */
const classService = {
  /**
   * Get paginated list of classes
   */
  getClasses: async (params = {}) => {
    const response = await api.get('/classes', { params });
    return response.data;
  },

  /**
   * Get all classes (no pagination, for dropdowns)
   * @param {number|null} schoolId - Optional school ID to filter classes
   */
  getAllClasses: async (schoolId = null) => {
    const params = schoolId ? { school_id: schoolId } : {};
    const response = await api.get('/classes/all', { params });
    return response.data;
  },

  /**
   * Get a single class by ID
   */
  getClass: async (id) => {
    const response = await api.get(`/classes/${id}`);
    return response.data;
  },

  /**
   * Create a new class
   */
  createClass: async (data) => {
    const response = await api.post('/classes', data);
    return response.data;
  },

  /**
   * Update an existing class
   */
  updateClass: async (id, data) => {
    const response = await api.put(`/classes/${id}`, data);
    return response.data;
  },

  /**
   * Delete a class
   */
  deleteClass: async (id) => {
    const response = await api.delete(`/classes/${id}`);
    return response.data;
  },
};

export default classService;
