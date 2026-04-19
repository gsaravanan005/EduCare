import api from './api';

export const noticeService = {
  getActiveNotices: async () => {
    const response = await api.get('/notices');
    return response.data;
  },

  getAllNotices: async () => {
    const response = await api.get('/notices/all');
    return response.data;
  },

  createNotice: async (noticeData) => {
    const response = await api.post('/notices', noticeData);
    return response.data;
  },

  updateNotice: async (id, noticeData) => {
    const response = await api.put(`/notices/${id}`, noticeData);
    return response.data;
  },

  deleteNotice: async (id) => {
    const response = await api.delete(`/notices/${id}`);
    return response.data;
  }
};
