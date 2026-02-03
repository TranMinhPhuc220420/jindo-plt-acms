import api from './api';

/**
 * Schools Service
 * CRUD operations for school management
 */
const schoolService = {
  /**
   * Get paginated list of schools
   */
  getSchools: async (params = {}) => {
    const response = await api.get('/schools', { params });
    return response.data;
  },

  /**
   * Get all schools (no pagination, for dropdowns)
   */
  getAllSchools: async () => {
    const response = await api.get('/schools/all');
    return response.data;
  },

  /**
   * Get a single school by ID
   */
  getSchool: async (id) => {
    const response = await api.get(`/schools/${id}`);
    return response.data;
  },

  /**
   * Create a new school
   */
  createSchool: async (data) => {
    const response = await api.post('/schools', data);
    return response.data;
  },

  /**
   * Update an existing school
   */
  updateSchool: async (id, data) => {
    const response = await api.put(`/schools/${id}`, data);
    return response.data;
  },

  /**
   * Delete a school
   */
  deleteSchool: async (id) => {
    const response = await api.delete(`/schools/${id}`);
    return response.data;
  },
};

export default schoolService;
