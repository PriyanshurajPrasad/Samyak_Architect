import axiosInstance from './axiosInstance';

export const authApi = {
  login: async (credentials) => {
    const { data } = await axiosInstance.post('/auth/login', credentials);
    return data;
  },
  refresh: async (refreshToken) => {
    const { data } = await axiosInstance.post('/auth/refresh', refreshToken ? { refreshToken } : {});
    return data;
  },
  logout: async (refreshToken) => {
    const { data } = await axiosInstance.post('/auth/logout', refreshToken ? { refreshToken } : {});
    return data;
  },
  getMe: async () => {
    const { data } = await axiosInstance.get('/auth/me');
    return data;
  },
};
