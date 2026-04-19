import api from './api';

export const complaintService = {
  getComplaints: async () => {
    const response = await api.get('/complaints');
    return response.data;
  },

  createComplaint: async (data) => {
    let headers = {};
    if (data instanceof FormData) {
      headers = { 'Content-Type': 'multipart/form-data' };
    }
    const response = await api.post('/complaints', data, { headers });
    return response.data;
  },

  updateComplaintStatus: async (id, status, assigned_to = null) => {
    const data = { status };
    if (assigned_to) data.assigned_to = assigned_to;
    
    const response = await api.put(`/complaints/${id}`, data);
    return response.data;
  }
};
