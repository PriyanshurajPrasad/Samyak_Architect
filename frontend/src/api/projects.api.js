import axiosInstance from './axiosInstance';

export const projectsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/projects', { params });
    return data;
  },
  getFeatured: async (params = {}) => {
    const { data } = await axiosInstance.get('/projects/featured', { params });
    return data;
  },
  getBySlug: async (slug) => {
    const { data } = await axiosInstance.get(`/projects/${slug}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/projects', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/projects/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosInstance.delete(`/projects/${id}`);
    return data;
  },
};
