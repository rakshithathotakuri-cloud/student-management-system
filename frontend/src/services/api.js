import axios from 'axios';

const BASE = '/api';

// Axios interceptor for error handling
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sms_token');
      localStorage.removeItem('sms_user');
      delete axios.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const studentApi = {
  getAll: (params) => axios.get(`${BASE}/students`, { params }),
  getById: (id) => axios.get(`${BASE}/students/${id}`),
  create: (data) => axios.post(`${BASE}/students`, data),
  update: (id, data) => axios.put(`${BASE}/students/${id}`, data),
  delete: (id) => axios.delete(`${BASE}/students/${id}`),
  getDepartments: () => axios.get(`${BASE}/students/departments`),
  exportExcel: () => axios.get(`${BASE}/students/export/excel`, { responseType: 'blob' }),
  exportPdf: () => axios.get(`${BASE}/students/export/pdf`, { responseType: 'blob' }),
};

export const dashboardApi = {
  getStats: () => axios.get(`${BASE}/dashboard/stats`),
};

export const authApi = {
  login: (data) => axios.post(`${BASE}/auth/login`, data),
  register: (data) => axios.post(`${BASE}/auth/register`, data),
};

export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};
