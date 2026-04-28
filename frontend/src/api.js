import axios from 'axios';

const BASE = 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const auth = {
  register: d => api.post('/auth/register/', d),
  login: d => api.post('/auth/login/', d),
  profile: () => api.get('/auth/profile/'),
};

export const documents = {
  list: () => api.get('/documents/'),
  upload: formData => api.post('/documents/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: id => api.delete(`/documents/${id}/`),
};

export const sessions = {
  list: () => api.get('/sessions/'),
  create: d => api.post('/sessions/', d),
  get: id => api.get(`/sessions/${id}/`),
  delete: id => api.delete(`/sessions/${id}/`),
  query: (id, q) => api.post(`/sessions/${id}/query/`, { question: q }),
};

export const stats = {
  get: () => api.get('/stats/'),
};

export default api;
