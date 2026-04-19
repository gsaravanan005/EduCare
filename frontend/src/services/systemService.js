import api from './api';

export const systemService = {
  clearHistory: async () => {
    const response = await api.delete('/system/clear-history');
    return response.data;
  },

  resetSystem: async () => {
    const response = await api.delete('/system/reset-system');
    return response.data;
  }
};
