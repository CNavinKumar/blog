import { apiRequest } from './api';

export const authService = {
  // Login administrator
  async login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (data.token) {
      localStorage.setItem('techpulse_token', data.token);
      localStorage.setItem('techpulse_user', JSON.stringify(data.user));
    }

    return data;
  },

  // Logout
  logout() {
    localStorage.removeItem('techpulse_token');
    localStorage.removeItem('techpulse_user');
  },

  // Get stored user from localStorage
  getUser() {
    const userStr = localStorage.getItem('techpulse_user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  },

  // Check if token exists
  isAuthenticated() {
    return !!localStorage.getItem('techpulse_token');
  },

  // Verify token with backend
  async verifyMe() {
    return await apiRequest('/auth/me');
  },
};
