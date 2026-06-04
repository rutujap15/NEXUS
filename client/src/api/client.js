import axios from 'axios';

const baseURL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`;

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const fallback = {
      success: false,
      data: null,
      message: error.message || 'Network error'
    };

    return Promise.reject(error.response?.data || fallback);
  }
);

export default api;
