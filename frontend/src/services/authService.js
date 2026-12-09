import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data.user),
  login: (data) => api.post('/auth/login', data).then((r) => r.data.user),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me').then((r) => r.data.user),
  updateProfile: (data) => api.put('/users/profile', data).then((r) => r.data),
};
