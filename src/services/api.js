import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost/laravel-projects/society-services/public/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add Auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sams_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  const societyId = localStorage.getItem('sams_society_id');
  if (societyId) {
    config.headers['X-Society-Id'] = societyId;
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor to handle errors
api.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response?.status === 401) {
    localStorage.removeItem('sams_token');
    // Optional: redirect to login or handle session expiry
  }
  return Promise.reject(error);
});

export default api;
