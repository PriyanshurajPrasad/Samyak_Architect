import axios from 'axios';

const resolveDefaultApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:5000/api/v1`;
  }
  return 'http://localhost:5000/api/v1';
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || resolveDefaultApiBaseUrl();

let userAccessToken = null;
let userRefreshToken = null;

export const userTokenStorage = {
  getAccessToken: () => userAccessToken,
  getRefreshToken: () => userRefreshToken,
  setTokens: (access, refresh) => {
    userAccessToken = access || null;
    if (refresh !== undefined) userRefreshToken = refresh || null;
  },
  clear: () => {
    userAccessToken = null;
    userRefreshToken = null;
  },
};

const userAxios = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

userAxios.interceptors.request.use((config) => {
  if (userAccessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${userAccessToken}`;
  }
  return config;
});

userAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const isUserAuthEndpoint =
      url.includes('/users/login') ||
      url.includes('/users/register') ||
      url.includes('/users/refresh') ||
      url.includes('/users/logout');

    if (status === 401 && !originalRequest?._retry && !isUserAuthEndpoint) {
      originalRequest._retry = true;
      try {
        const refreshRes = await axios.post(
          `${API_BASE_URL}/users/refresh`,
          userRefreshToken ? { refreshToken: userRefreshToken } : {},
          { withCredentials: true }
        );
        const { accessToken, refreshToken, user } = refreshRes.data?.data || {};
        if (!accessToken && !user) {
          throw new Error('User session refresh failed.');
        }
        if (accessToken) {
          userTokenStorage.setTokens(accessToken, refreshToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return userAxios(originalRequest);
      } catch (refreshError) {
        userTokenStorage.clear();
        window.dispatchEvent(new CustomEvent('user:session-expired'));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const usersApi = {
  register: async (payload) => {
    const { data } = await userAxios.post('/users/register', payload);
    return data;
  },
  login: async (credentials) => {
    const { data } = await userAxios.post('/users/login', credentials);
    return data;
  },
  logout: async (refreshToken) => {
    const { data } = await userAxios.post('/users/logout', refreshToken ? { refreshToken } : {});
    return data;
  },
  getMe: async () => {
    const { data } = await userAxios.get('/users/me');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await userAxios.patch('/users/me', payload);
    return data;
  },
  getMyBookings: async (params = {}) => {
    const { data } = await userAxios.get('/users/me/bookings', { params });
    return data;
  },
  getMyEnquiries: async (params = {}) => {
    const { data } = await userAxios.get('/users/me/enquiries', { params });
    return data;
  },
};
