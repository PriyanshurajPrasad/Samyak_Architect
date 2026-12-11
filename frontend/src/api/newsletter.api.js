import axiosInstance from './axiosInstance';

export const newsletterApi = {
  subscribe: async (email, source = 'journal') => {
    const { data } = await axiosInstance.post('/newsletter/subscribe', { email, source });
    return data;
  },
  getSubscribers: async (params = {}) => {
    const { data } = await axiosInstance.get('/newsletter', { params });
    return data;
  },
};
