import axios from 'axios';
import { getApiBaseUrl } from '../config';

const api = axios.create({
  baseURL: getApiBaseUrl().replace(/\/v1$/, ''),
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  // Skip auth header for public endpoints
  const isPublicEndpoint = config.url && config.url.includes('validate-session');
  if (!isPublicEndpoint) {
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
