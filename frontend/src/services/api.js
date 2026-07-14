// src/services/api.js
// Central Axios instance with JWT injection and error handling

import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: attach JWT ──────────────────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('trustscan_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 ────────────────────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('trustscan_token');
      localStorage.removeItem('trustscan_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;

// ─── Service Factories ────────────────────────────────────────────────────

export const AuthService = {
  register:       (data)   => API.post('/auth/register', data),
  login:          (data)   => API.post('/auth/login', data),
  me:             ()       => API.get('/auth/me'),
  updateProfile:  (data)   => API.put('/auth/profile', data),
  changePassword: (data)   => API.put('/auth/change-password', data),
  registerProvider: (data) => API.post('/auth/register/provider', data),
};

export const AppointmentService = {
  book:       (data)    => API.post('/appointments/', data),
  myList:     (params)  => API.get('/appointments/my', { params }),
  getOne:     (id)      => API.get(`/appointments/${id}`),
  cancel:     (id, data)=> API.put(`/appointments/${id}/cancel`, data),
  reschedule: (id, data)=> API.put(`/appointments/${id}/reschedule`, data),
  approve:    (id)      => API.put(`/appointments/${id}/approve`),
  reject:     (id, data)=> API.put(`/appointments/${id}/reject`, data),
  complete:   (id, data)=> API.put(`/appointments/${id}/complete`, data),
  recommend:  (data)    => API.post('/appointments/recommend', data),
  getSlots:   (pid,date)=> API.get(`/appointments/slots/${pid}/${date}`),
  schedule:   (params)  => API.get('/appointments/provider/schedule', { params }),
  waitTime:   (id)      => API.get(`/appointments/${id}/wait-time`),
  history:    (params)  => API.get('/appointments/history', { params }),
};

export const ProviderService = {
  list:            (params)   => API.get('/providers/', { params }),
  getOne:          (id)       => API.get(`/providers/${id}`),
  myProfile:       ()         => API.get('/providers/me/profile'),
  updateProfile:   (data)     => API.put('/providers/me/profile', data),
  setWorkingHours: (data)     => API.put('/providers/me/working-hours', data),
  setBreakTime:    (data)     => API.put('/providers/me/break-time', data),
  analytics:       ()         => API.get('/providers/me/analytics'),
  addLeave:        (data)     => API.post('/providers/me/leave', data),
  getLeaves:       ()         => API.get('/providers/me/leave'),
  getSchedule:     (params)   => API.get('/providers/me/schedule', { params }),
  providerApts:    (id,params)=> API.get(`/providers/${id}/appointments`, { params }),
};

export const AdminService = {
  dashboard:         ()        => API.get('/admin/dashboard'),
  listUsers:         (params)  => API.get('/admin/users', { params }),
  getUser:           (id)      => API.get(`/admin/users/${id}`),
  toggleUserStatus:  (id)      => API.put(`/admin/users/${id}/status`),
  deleteUser:        (id)      => API.delete(`/admin/users/${id}`),
  listProviders:     (params)  => API.get('/admin/providers', { params }),
  approveProvider:   (id)      => API.put(`/admin/providers/${id}/approve`),
  rejectProvider:    (id,data) => API.put(`/admin/providers/${id}/reject`, data),
  deleteProvider:    (id)      => API.delete(`/admin/providers/${id}`),
  listCategories:    ()        => API.get('/admin/categories'),
  createCategory:    (data)    => API.post('/admin/categories', data),
  updateCategory:    (id,data) => API.put(`/admin/categories/${id}`, data),
  deleteCategory:    (id)      => API.delete(`/admin/categories/${id}`),
  allAppointments:   (params)  => API.get('/admin/appointments', { params }),
  getSettings:       ()        => API.get('/admin/settings'),
  updateSettings:    (data)    => API.put('/admin/settings', data),
  updateAIInstructions: (data) => API.put('/admin/settings/ai-instructions', data),
  seedData:          ()        => API.post('/admin/seed'),
};

export const AIService = {
  recommendSlot:  (data) => API.post('/ai/recommend-slot', data),
  predictWait:    (data) => API.post('/ai/predict-wait-time', data),
  checkConflict:  (data) => API.post('/ai/check-conflict', data),
  getInstructions: ()    => API.get('/ai/instructions'),
  updateInstructions:(d) => API.put('/ai/instructions', d),
};

export const NotificationService = {
  list:       (params) => API.get('/notifications/', { params }),
  markRead:   (id)     => API.put(`/notifications/${id}/read`),
  markAllRead: ()      => API.put('/notifications/read-all'),
};

export const CategoryService = {
  list:  () => API.get('/categories/'),
  getOne:(id)=> API.get(`/categories/${id}`),
  getOptions: (name) => API.get(`/categories_data/${name}/options`),
};

export const FeedbackService = {
  submit:         (data) => API.post('/feedback/', data),
  providerReviews:(id)   => API.get(`/feedback/provider/${id}`),
};
