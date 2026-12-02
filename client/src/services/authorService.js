import { apiRequest } from './api';

export const authorService = {
  async getAuthors() {
    return await apiRequest('/authors');
  },

  async getAuthorByUsername(username) {
    return await apiRequest(`/authors/username/${encodeURIComponent(username)}`);
  },

  async createAuthor(authorData) {
    return await apiRequest('/authors', {
      method: 'POST',
      body: JSON.stringify(authorData),
    });
  },

  async updateAuthor(id, authorData) {
    return await apiRequest(`/authors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(authorData),
    });
  },

  async deleteAuthor(id) {
    return await apiRequest(`/authors/${id}`, {
      method: 'DELETE',
    });
  },
};
