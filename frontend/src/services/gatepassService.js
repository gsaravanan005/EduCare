import api from './api';

export const gatepassService = {
  getRequests: async () => {
    const response = await api.get('/gatepass');
    return response.data;
  },

  requestPass: async (data) => {
    const response = await api.post('/gatepass/request', data);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.put(`/gatepass/status/${id}`, { status });
    return response.data;
  },

  verifyQR: async (pass_id, is_manual = false) => {
    const response = await api.post('/security/verify-qr', { pass_id, is_manual });
    return response.data;
  },
  
  getScanHistory: async () => {
    const response = await api.get('/security/history');
    return response.data;
  }
};
