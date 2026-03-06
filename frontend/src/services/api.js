import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5500/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
};

// Quotation API
export const quotationAPI = {
  predict: (eventData) => api.post('/quotations/predict', eventData),
  submit: (quotationData) => api.post('/quotations/submit', quotationData),
  getAll: (params) => api.get('/quotations', { params }),
  getById: (id) => api.get(`/quotations/${id}`),
  update: (id, data) => api.put(`/quotations/${id}`, data),
  updateQuotation: (id, data) => api.put(`/quotations/${id}/edit`, data),
  updateStatus: (id, status) => api.patch(`/quotations/${id}/status`, { status }),
  delete: (id) => api.delete(`/quotations/${id}`),
  getStats: () => api.get('/quotations/stats'),
};

// Inventory API
export const inventoryAPI = {
  getAll: (params) => api.get('/inventory/items', { params }),
  getById: (id) => api.get(`/inventory/items/${id}`),
  create: (itemData) => api.post('/inventory/items', itemData),
  update: (id, itemData) => api.put(`/inventory/items/${id}`, itemData),
  delete: (id) => api.delete(`/inventory/items/${id}`),
  getCategories: () => api.get('/inventory/categories'),
  getLowStock: () => api.get('/inventory/low-stock'),
};

// Booking API
export const bookingAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (bookingData) => api.post('/bookings', bookingData),
  update: (id, bookingData) => api.put(`/bookings/${id}`, bookingData),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
  delete: (id) => api.delete(`/bookings/${id}`),
  checkAvailability: (data) => api.post('/bookings/check-availability', data),
};

// Invoice API
export const invoiceAPI = {
  getAll: (params) => api.get('/invoices', { params }),
  getById: (id) => api.get(`/invoices/${id}`),
  create: (invoiceData) => api.post('/invoices', invoiceData),
  update: (id, invoiceData) => api.put(`/invoices/${id}`, invoiceData),
  delete: (id) => api.delete(`/invoices/${id}`),
  downloadPDF: (id) => api.get(`/invoices/${id}/download`, { responseType: 'blob' }),
};

// Event API
export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getPublished: () => api.get('/events/published'),
  getById: (id) => api.get(`/events/${id}`),
  create: (eventData, config) => api.post('/events', eventData, config),
  update: (id, eventData, config) => api.put(`/events/${id}`, eventData, config),
  delete: (id) => api.delete(`/events/${id}`),
};

// Income API
export const incomeAPI = {
  getAll: (params) => api.get('/income', { params }),
  getById: (id) => api.get(`/income/${id}`),
  create: (incomeData) => api.post('/income', incomeData),
  update: (id, incomeData) => api.put(`/income/${id}`, incomeData),
  delete: (id) => api.delete(`/income/${id}`),
  getStats: (params) => api.get('/income/stats', { params }),
};

// Expense API
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (expenseData) => api.post('/expenses', expenseData),
  update: (id, expenseData) => api.put(`/expenses/${id}`, expenseData),
  delete: (id) => api.delete(`/expenses/${id}`),
  getStats: (params) => api.get('/expenses/stats', { params }),
};

// Employee API
export const employeeAPI = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (employeeData) => api.post('/employees', employeeData),
  update: (id, employeeData) => api.put(`/employees/${id}`, employeeData),
  delete: (id) => api.delete(`/employees/${id}`),
  getActive: () => api.get('/employees/active'),
};

// Salary Payment API
export const salaryAPI = {
  getAll: (params) => api.get('/salary-payments', { params }),
  getById: (id) => api.get(`/salary-payments/${id}`),
  create: (salaryData) => api.post('/salary-payments', salaryData),
  update: (id, salaryData) => api.put(`/salary-payments/${id}`, salaryData),
  delete: (id) => api.delete(`/salary-payments/${id}`),
  getByEmployee: (employeeId, params) => 
    api.get(`/salary-payments/employee/${employeeId}`, { params }),
};

// Notification API
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnread: () => api.get('/notifications/unread'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export default api;
