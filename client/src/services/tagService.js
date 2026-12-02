import { apiRequest } from './api';

export const tagService = {
  async getTags() {
    return await apiRequest('/tags');
  },

  async createTag(name) {
    return await apiRequest('/tags', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  async deleteTag(id) {
    return await apiRequest(`/tags/${id}`, {
      method: 'DELETE',
    });
  },
};
