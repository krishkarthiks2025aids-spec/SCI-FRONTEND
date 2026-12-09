import api from './api';

const data = (r) => r.data;

export const complaintService = {
  create: (formData) => api.post('/complaints', formData).then(data),
  mine: (params) => api.get('/complaints/mine', { params }).then(data),
  all: (params) => api.get('/complaints', { params }).then(data),
  get: (id) => api.get(`/complaints/${id}`).then(data),
  track: (cid) => api.get(`/complaints/track/${encodeURIComponent(cid)}`).then(data),
  updateStatus: (id, body) => api.put(`/complaints/${id}/status`, body).then(data),
  update: (id, body) => api.put(`/complaints/${id}`, body).then(data),
  feedback: (id, body) => api.post(`/complaints/${id}/feedback`, body).then(data),
  remove: (id) => api.delete(`/complaints/${id}`).then(data),
  stats: () => api.get('/complaints/stats').then(data),
  comments: (id) => api.get(`/complaints/${id}/comments`).then(data),
  addComment: (id, message) => api.post(`/complaints/${id}/comments`, { message }).then(data),
  analyze: (body) => api.post('/ai/analyze', body).then(data),
  draftReply: (id) => api.post(`/ai/draft-reply/${id}`).then(data),
};

export const departmentService = {
  list: () => api.get('/departments').then(data),
  create: (body) => api.post('/departments', body).then(data),
  remove: (id) => api.delete(`/departments/${id}`).then(data),
};

export const notificationService = {
  list: () => api.get('/notifications').then(data),
  read: (id) => api.put(`/notifications/${id}/read`).then(data),
  readAll: () => api.put('/notifications/read-all').then(data),
};

export const userService = {
  list: (params) => api.get('/users', { params }).then(data),
  createStaff: (body) => api.post('/users/staff', body).then(data),
  update: (id, body) => api.put(`/users/${id}`, body).then(data),
  remove: (id) => api.delete(`/users/${id}`).then(data),
};
