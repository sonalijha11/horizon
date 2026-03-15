import axios from 'axios';

// In dev, use relative /api so Vite proxy forwards to backend (no CORS)
const baseURL = import.meta.env.DEV ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api');

const API = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('pn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
