import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const friendlyMessage =
      error.response?.data?.message ||
      error.response?.data?.detail ||
      'Network error. Please check your connection.';
    return Promise.reject({ ...error, friendlyMessage });
  }
);

export default api;
