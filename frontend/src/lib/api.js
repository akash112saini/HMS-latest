import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
const API_BASE = `${BACKEND_URL}/api`;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hms_token');
      localStorage.removeItem('hms_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

// Students API
export const studentsAPI = {
  getAll: () => api.get('/students'),
  getOne: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// Buildings API
export const buildingsAPI = {
  getAll: () => api.get('/buildings'),
  create: (data) => api.post('/buildings', data),
  update: (id, data) => api.put(`/buildings/${id}`, data),
  delete: (id) => api.delete(`/buildings/${id}`),
};

// Floors API
export const floorsAPI = {
  getAll: (buildingId) => api.get('/floors', { params: { building_id: buildingId } }),
  create: (data) => api.post('/floors', data),
};

// Rooms API
export const roomsAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  allocate: (roomId, studentId) => api.post(`/rooms/${roomId}/allocate?student_id=${studentId}`),
  deallocate: (roomId, studentId) => api.post(`/rooms/${roomId}/deallocate?student_id=${studentId}`),
};

// Fees API
export const feesAPI = {
  getAll: (params) => api.get('/fees', { params }),
  create: (data) => api.post('/fees', data),
  createElectricity: (studentId, units, dueDate) => 
    api.post(`/fees/electricity?student_id=${studentId}&units=${units}&due_date=${dueDate}`),
  pay: (feeId, paymentMethod) => api.post(`/fees/${feeId}/pay`, { fee_id: feeId, payment_method: paymentMethod }),
  getDues: () => api.get('/fees/dues'),
};

// Attendance API
export const attendanceAPI = {
  getAll: (params) => api.get('/attendance', { params }),
  create: (data) => api.post('/attendance', data),
  biometric: (data) => api.post('/attendance/biometric', data),
  getReport: (date) => api.get('/attendance/report', { params: { date } }),
  // Enhanced attendance endpoints
  getDaily: (date) => api.get(`/attendance/daily/${date}`),
  toggle: (data) => api.post('/attendance/toggle', data),
  bulkUpdate: (data) => api.post('/attendance/bulk', data),
  getStudentMonthly: (studentId, year, month) => 
    api.get(`/attendance/student/${studentId}/monthly`, { params: { year, month } }),
};

// Mess Menu API
export const messMenuAPI = {
  getAll: () => api.get('/mess-menu'),
  createOrUpdate: (data) => api.post('/mess-menu', data),
  delete: (day) => api.delete(`/mess-menu/${day}`),
};

// Leaves API
export const leavesAPI = {
  getAll: (params) => api.get('/leaves', { params }),
  create: (data) => api.post('/leaves', data),
  approve: (id) => api.put(`/leaves/${id}/approve`),
  reject: (id) => api.put(`/leaves/${id}/reject`),
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivities: () => api.get('/dashboard/recent-activities'),
};

// Seed API
export const seedAPI = {
  seed: () => api.post('/seed'),
};

// Student Dashboard API
export const studentDashboardAPI = {
  getProfile: () => api.get('/student/profile'),
  getMessMenu: () => api.get('/student/mess-menu'),
  getAttendance: () => api.get('/student/attendance'),
  markAttendance: (data) => api.post('/student/attendance/mark', data),
  getLeaves: () => api.get('/student/leaves'),
  createLeave: (data) => api.post('/student/leaves', data),
  getPayments: () => api.get('/student/payments'),
};

// Payment Management API (Admin)
export const paymentsAPI = {
  getDashboard: () => api.get('/payments/dashboard'),
  getStudentHistory: (studentId) => api.get(`/payments/student/${studentId}/history`),
  getArchive: (params) => api.get('/payments/archive', { params }),
  recordPayment: (data) => api.post('/payments/record', data),
};

// Users / Staff Management API (Admin)
export const usersAPI = {
  getUsers: () => api.get('/users'),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// Roles Management API (Admin)
export const rolesAPI = {
  getRoles: () => api.get('/roles'),
  createRole: (data) => api.post('/roles', data),
  updateRole: (id, data) => api.put(`/roles/${id}`, data),
  deleteRole: (id) => api.delete(`/roles/${id}`),
};

// Terms & Conditions API
export const termsAPI = {
  get: () => api.get('/terms'),
  update: (data) => api.put('/terms', data),
};

export default api;
