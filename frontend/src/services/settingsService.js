import api from './api';

export const settingsService = {
  getSettings: async () => {
    const response = await api.get('/system/settings');
    return response.data;
  },

  updateSettings: async (settingsData) => {
    const response = await api.post('/system/settings', settingsData);
    return response.data;
  }
};
