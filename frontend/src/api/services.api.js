import axiosInstance from './axiosInstance';

export const servicesApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/services', { params });
    return data;
  },
  getBySlug: async (slug) => {
    const { data } = await axiosInstance.get(`/services/${slug}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/services', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/services/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosInstance.delete(`/services/${id}`);
    return data;
  },
};
