import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('lm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lm_token');
      localStorage.removeItem('lm_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ Auth ============
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
};

// ============ Employee ============
export const employeeAPI = {
  getProfile: () => API.get('/employee/profile'),
  updateProfile: (data) => API.put('/employee/profile', data),
  applyLeave: (data) => API.post('/employee/apply-leave', data),
  getLeaves: () => API.get('/employee/leaves'),
  cancelLeave: (id) => API.delete(`/employee/leave/${id}`),
  getBalance: () => API.get('/employee/balance'),
  getLeaveTypes: () => API.get('/employee/leave-types'),  // active leave types for dropdown
};

// ============ Manager ============
export const managerAPI = {
  getPendingLeaves: () => API.get('/manager/leaves/pending'),
  getAllLeaves: () => API.get('/manager/leaves'),
  reviewLeave: (id, data) => API.put(`/manager/approve/${id}`, data),
};

// ============ Admin ============
export const adminAPI = {
  // Employees
  getEmployees: () => API.get('/admin/employees'),
  getEmployee: (id) => API.get(`/admin/employees/${id}`),
  updateEmployee: (id, data) => API.put(`/admin/employees/${id}`, data),
  deactivateEmployee: (id) => API.delete(`/admin/employees/${id}`),
  assignManager: (empId, mgrId) => API.put(`/admin/employees/${empId}/assign-manager/${mgrId}`),
  // Departments
  getDepartments: () => API.get('/admin/departments'),
  createDepartment: (data) => API.post('/admin/departments', data),
  updateDepartment: (id, data) => API.put(`/admin/departments/${id}`, data),
  deleteDepartment: (id) => API.delete(`/admin/departments/${id}`),
  // Leave Types
  getLeaveTypes: () => API.get('/admin/leave-types'),
  createLeaveType: (data) => API.post('/admin/leave-types', data),
  updateLeaveType: (id, data) => API.put(`/admin/leave-types/${id}`, data),
  deleteLeaveType: (id) => API.delete(`/admin/leave-types/${id}`),
  // Holidays
  getHolidays: () => API.get('/admin/holidays'),
  createHoliday: (data) => API.post('/admin/holidays', data),
  updateHoliday: (id, data) => API.put(`/admin/holidays/${id}`, data),
  deleteHoliday: (id) => API.delete(`/admin/holidays/${id}`),
  // Reports
  getAllLeaves: () => API.get('/admin/reports/leaves'),
  getPendingLeaves: () => API.get('/admin/reports/leaves/pending'),
};

export default API;
