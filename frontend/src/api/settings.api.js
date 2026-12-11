import axiosInstance from './axiosInstance';

export const settingsApi = {
  getPublic: async () => {
    const { data } = await axiosInstance.get('/settings/public');
    return data;
  },
  getAdmin: async () => {
    const { data } = await axiosInstance.get('/settings/admin');
    return data;
  },
  update: async (payload) => {
    const { data } = await axiosInstance.put('/settings', payload);
    return data;
  },
};
