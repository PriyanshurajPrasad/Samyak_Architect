import axiosInstance from './axiosInstance';

export const uploadsApi = {
  getAll: async (params = {}) => {
    const { data } = await axiosInstance.get('/uploads', { params });
    return data;
  },
  updateMetadata: async (id, payload) => {
    const { data } = await axiosInstance.patch(`/uploads/${id}`, payload);
    return data;
  },
  uploadImage: async (file, folder = 'other', onUploadProgress) => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('image', file);
    const { data } = await axiosInstance.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },
  uploadVideo: async (file, folder = 'other', onUploadProgress) => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('video', file);
    const { data } = await axiosInstance.post('/uploads/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
      onUploadProgress,
    });
    return data;
  },
  uploadMultipleImages: async (files, folder = 'projects', onUploadProgress) => {
    const formData = new FormData();
    formData.append('folder', folder);
    files.forEach((file) => formData.append('images', file));
    const { data } = await axiosInstance.post('/uploads/multiple-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },
  deleteMedia: async (publicId, resourceType = 'image') => {
    const encodedId = encodeURIComponent(publicId);
    const { data } = await axiosInstance.delete(`/uploads/${encodedId}`, {
      params: { resourceType },
    });
    return data;
  },
};
