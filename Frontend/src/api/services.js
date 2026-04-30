import api from './axios';

// ─── USER ────────────────────────────────────
export const userApi = {
  getAll: () => api.get('/user'),
  getById: (id) => api.get(`/user/${id}`),
  suspend: (id, data) => api.patch(`/user/suspend/${id}`, data),
  assignAdmin: (id) => api.patch(`/user/assign-admin/${id}`),
  update: (id, data) => api.patch(`/user/${id}`, data),
  reviewIdentity: (id, data) => api.patch(`/user/review-identity/${id}`, data),
};

// ─── CATEGORIES ──────────────────────────────
export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  getWorkers: (id) => api.get(`/categories/${id}/workers`),
  create: (data) => api.post('/categories', data),
};

// ─── TASKS ───────────────────────────────────
export const taskApi = {
  getAll: () => api.get('/tasks/open'),
  getOffers: (taskId) => api.get(`/tasks/${taskId}/offers`),
  update: (taskId, data) => api.patch(`/tasks/${taskId}`, data),
  remove: (taskId) => api.delete(`/tasks/${taskId}`),
};

// ─── OFFERS ──────────────────────────────────
export const offerApi = {
  accept: (offerId) => api.patch(`/offers/${offerId}/accept`),
  counter: (offerId, data) => api.patch(`/offers/${offerId}/counter`, data),
  respond: (offerId, data) => api.patch(`/offers/${offerId}/respond`, data),
};

// ─── MESSAGES ────────────────────────────────
export const messageApi = {
  send: (data) => api.post('/messages', data),
  getHistory: (otherUserId) => api.get(`/messages/${otherUserId}`),
};

// ─── TRANSACTIONS ────────────────────────────
export const transactionApi = {
  getAll: () => api.get('/transactions'),
  refund: (id) => api.post(`/transactions/${id}/refund`),
};

// ─── TICKETS ─────────────────────────────────
export const ticketApi = {
  getAll: () => api.get('/tickets'),
  update: (id, data) => api.patch(`/tickets/${id}`, data),
};

// ─── SETTINGS ────────────────────────────────
export const settingsApi = {
  update: (data) => api.patch('/settings', data),
};

// ─── REPORTS ─────────────────────────────────
export const reportApi = {
  getAll: (params) => api.get('/reports', { params }),
  getById: (id) => api.get(`/reports/${id}`),
  updateStatus: (id, data) => api.patch(`/reports/${id}/status`, data),
};
