import axiosInstance from './axiosInstance';

export const blogsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/blogs', { params });
    return data;
  },
  getBySlug: async (slug) => {
    const { data } = await axiosInstance.get(`/blogs/${slug}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await axiosInstance.post('/blogs', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await axiosInstance.put(`/blogs/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await axiosInstance.delete(`/blogs/${id}`);
    return data;
  },
};
