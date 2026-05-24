// api.js - Axios instance with base URL and auth token.
import axios from 'axios';

const API_ROOT = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const API_URL = API_ROOT.endsWith('/api') ? API_ROOT : `${API_ROOT}/api`;

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
