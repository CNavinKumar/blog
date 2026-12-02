import { apiRequest } from './api';

export const categoryService = {
  // Public: Get all categories with article counts
  async getCategories() {
    return await apiRequest('/categories');
  },

  // Public: Get single category by slug
  async getCategoryBySlug(slug) {
    return await apiRequest(`/categories/${encodeURIComponent(slug)}`);
  },

  // Admin: Create category
  async createCategory(categoryData) {
    return await apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  },

  // Admin: Update category
  async updateCategory(id, categoryData) {
    return await apiRequest(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoryData),
    });
  },

  // Admin: Delete category
  async deleteCategory(id) {
    return await apiRequest(`/categories/${id}`, {
      method: 'DELETE',
    });
  },
};
