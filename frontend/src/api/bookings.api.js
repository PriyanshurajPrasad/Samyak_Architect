import axiosInstance from './axiosInstance';

export const bookingsApi = {
  submit: async (payload, files = []) => {
    if (files && files.length > 0) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          formData.append(key, val);
        }
      });
      files.forEach((file) => formData.append('attachments', file));
      const { data } = await axiosInstance.post('/bookings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }

    const { data } = await axiosInstance.post('/bookings', payload);
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/bookings', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await axiosInstance.get(`/bookings/${id}`);
    return data;
  },
  updateStatus: async (id, payload) => {
    const { data } = await axiosInstance.patch(`/bookings/${id}/status`, payload);
    return data;
  },
  reschedule: async (id, payload) => {
    const { data } = await axiosInstance.patch(`/bookings/${id}/reschedule`, payload);
    return data;
  },
};
