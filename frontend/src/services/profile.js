import api from './api';

/**
 * Profile Service
 * Handles all profile-related API calls
 */
const profileService = {
  /**
   * Get current user profile
   */
  async getProfile() {
    const response = await api.get('/profile');
    return response.data;
  },

  /**
   * Update user profile information (name, email)
   * @param {Object} data - { name, email }
   */
  async updateProfile(data) {
    const response = await api.put('/profile', data);
    return response.data;
  },

  /**
   * Update user password
   * @param {Object} data - { current_password, password, password_confirmation }
   */
  async updatePassword(data) {
    const response = await api.put('/profile/password', data);
    return response.data;
  },

  /**
   * Delete user account
   * @param {Object} data - { password }
   */
  async deleteAccount(data) {
    const response = await api.delete('/profile', { data });
    return response.data;
  },
};

export default profileService;
