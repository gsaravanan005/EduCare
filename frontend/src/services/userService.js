import api from './api';

export const userService = {
  // Get all users (Admin only)
  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  // Create a new user (Admin only)
  createUser: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update a user (Admin only)
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete a single user (Admin only)
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Delete multiple students by admission year (Admin only)
  deleteUsersByYear: async (year) => {
    const response = await api.delete(`/users/year/${year}`);
    return response.data;
  },

  // Bulk Add Users from JSON/CSV Array
  bulkAddUsers: async (usersData) => {
    const response = await api.post('/users/bulk', { users: usersData });
    return response.data;
  }
};
