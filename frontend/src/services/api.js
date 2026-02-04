import axios from 'axios';

/**
 * Determine the API base URL based on environment
 * - Development (Vite dev server): Uses VITE_API_URL (cross-origin to Laravel)
 * - Production (same-origin): Uses relative '/api' path
 */
const getApiBaseUrl = () => {
  // If explicitly set, use that (for development)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // Production: same-origin, use relative path
  return '/api';
};

// Create axios instance with base configuration
const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true, // Essential for Sanctum SPA authentication
});

// Request interceptor to add XSRF token
api.interceptors.request.use(
  (config) => {
    // Get XSRF token from cookie and add to headers
    const xsrfToken = getCookie('XSRF-TOKEN');
    if (xsrfToken) {
      config.headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfToken);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // Handle 419 CSRF token mismatch - refresh CSRF token
    if (error.response?.status === 419) {
      console.warn('CSRF token mismatch. Please refresh and try again.');
    }

    // Handle 422 Validation errors
    if (error.response?.status === 422) {
      // Return the error for form handling
      return Promise.reject(error);
    }

    // Handle 429 Too Many Requests
    if (error.response?.status === 429) {
      console.warn('Too many requests. Please slow down.');
    }

    return Promise.reject(error);
  }
);

/**
 * Helper function to get cookie value by name
 */
function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop().split(';').shift();
  }
  return null;
}

export default api;
