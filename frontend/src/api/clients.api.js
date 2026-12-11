import axiosInstance from './axiosInstance';

export const clientsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/clients', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await axiosInstance.get(`/clients/${id}`);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.patch(`/clients/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosInstance.delete(`/clients/${id}`);
    return data;
  },
};
