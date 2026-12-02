import { apiRequest } from './api';

export const uploadService = {
  async uploadFeaturedImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    return await apiRequest('/upload/featured', {
      method: 'POST',
      body: formData,
    });
  },

  async uploadContentImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    return await apiRequest('/upload/content', {
      method: 'POST',
      body: formData,
    });
  },
};
