import axios from 'axios';
import api from './api';

/**
 * Determine the base URL for non-API calls (CSRF cookie)
 * - Development: Uses VITE_BASE_URL or extracts from VITE_API_URL
 * - Production (same-origin): Uses empty string (relative to current origin)
 */
const getBaseUrl = () => {
  // If VITE_BASE_URL is set, use that
  if (import.meta.env.VITE_BASE_URL) {
    return import.meta.env.VITE_BASE_URL;
  }
  // If VITE_API_URL is set (development), extract base URL
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api$/, '');
  }
  // Production: same-origin, use empty string for relative paths
  return '';
};

const baseURL = getBaseUrl();

/**
 * Authentication Service
 * Handles all authentication-related API calls with Sanctum SPA authentication
 */
const authService = {
  /**
   * Initialize CSRF protection by fetching the CSRF cookie
   * This MUST be called before login/register requests
   */
  async getCsrfCookie() {
    // CSRF cookie endpoint is at the root, not under /api
    await axios.get(`${baseURL}/sanctum/csrf-cookie`, { withCredentials: true });
  },

  /**
   * Register a new user
   * @param {Object} userData - { name, email, password, password_confirmation }
   */
  async register(userData) {
    // Get CSRF cookie first
    await this.getCsrfCookie();
    
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Login user
   * @param {Object} credentials - { email, password, remember? }
   */
  async login(credentials) {
    // Get CSRF cookie first (CSRF Handshake)
    await this.getCsrfCookie();
    
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Logout user
   */
  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser() {
    const response = await api.get('/auth/user');
    return response.data;
  },

  /**
   * Check if user is authenticated
   * Returns user data if authenticated, null if not
   */
  async checkAuth() {
    try {
      const response = await api.get('/auth/user');
      return response.data.user;
    } catch (error) {
      if (error.response?.status === 401) {
        return null;
      }
      throw error;
    }
  },
};

export default authService;
