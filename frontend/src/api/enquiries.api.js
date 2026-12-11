import axiosInstance from './axiosInstance';

export const enquiriesApi = {
  submit: async (payload) => {
    const { data } = await axiosInstance.post('/enquiries', payload);
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/enquiries', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await axiosInstance.get(`/enquiries/${id}`);
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await axiosInstance.patch(`/enquiries/${id}/status`, payload);
    return data;
  },
  addNote: async (id, note) => {
    const { data } = await axiosInstance.post(`/enquiries/${id}/notes`, { note });
    return data;
  },
};
