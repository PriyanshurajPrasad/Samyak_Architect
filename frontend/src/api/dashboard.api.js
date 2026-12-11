import axiosInstance from './axiosInstance';

export const dashboardApi = {
  getOverview: async () => {
    const { data } = await axiosInstance.get('/dashboard/overview');
    return data;
  },
  getAnalytics: async (months = 12) => {
    const { data } = await axiosInstance.get('/dashboard/analytics', { params: { months } });
    return data;
  },
  getRecentActivity: async (limit = 10) => {
    const { data } = await axiosInstance.get('/dashboard/recent-activity', { params: { limit } });
    return data;
  },
};
