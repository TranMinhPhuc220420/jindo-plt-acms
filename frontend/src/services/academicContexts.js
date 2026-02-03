import api from './api';

/**
 * Academic Contexts Service
 * CRUD operations for academic context management
 */
const academicContextService = {
  /**
   * Get paginated list of academic contexts
   */
  getContexts: async (params = {}) => {
    const response = await api.get('/academic-contexts', { params });
    return response.data;
  },

  /**
   * Get all academic contexts (no pagination, for dropdowns)
   */
  getAllContexts: async () => {
    const response = await api.get('/academic-contexts/all');
    return response.data;
  },

  /**
   * Get a single academic context by ID
   */
  getContext: async (id) => {
    const response = await api.get(`/academic-contexts/${id}`);
    return response.data;
  },

  /**
   * Create a new academic context
   */
  createContext: async (data) => {
    const response = await api.post('/academic-contexts', data);
    return response.data;
  },

  /**
   * Update an existing academic context
   */
  updateContext: async (id, data) => {
    const response = await api.put(`/academic-contexts/${id}`, data);
    return response.data;
  },

  /**
   * Delete an academic context
   */
  deleteContext: async (id) => {
    const response = await api.delete(`/academic-contexts/${id}`);
    return response.data;
  },

  /**
   * Get available years
   */
  getYears: async () => {
    const response = await api.get('/academic-contexts/years');
    return response.data;
  },

  /**
   * Get available levels
   */
  getLevels: async () => {
    const response = await api.get('/academic-contexts/levels');
    return response.data;
  },
};

export default academicContextService;
