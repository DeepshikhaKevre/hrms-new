import api from './client';

export const employeeApi = {
  getAll: () => api.get('/employees/'),
  getById: (id) => api.get(`/employees/${id}/`),
  create: (data) => api.post('/employees/', data),

  delete: (id) => api.delete(`/employees/${id}/`),
};
export const attendanceApi = {

  getAll: (params) => api.get('/attendance/', { params }),

  create: (data) => api.post('/attendance/', data),

  update: (id, data) => api.put(`/attendance/${id}/`, data),

  delete: (id) => api.delete(`/attendance/${id}/`),
};
export const dashboardApi = {
  get: () => api.get('/dashboard/'),
};
