import axiosInstance from './axiosInstance';

export const testimonialsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/testimonials', { params });
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/testimonials', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/testimonials/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosInstance.delete(`/testimonials/${id}`);
    return data;
  },
};
