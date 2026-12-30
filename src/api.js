const API_BASE = '/api';

export function getAdminToken() {
  return localStorage.getItem('ekvin_admin_token') || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem('ekvin_admin_token', token);
  else localStorage.removeItem('ekvin_admin_token');
}

async function request(endpoint, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Public
  getProjects: () => request('/projects'),
  getMachinery: () => request('/machinery'),
  getSettings: () => request('/settings'),
  createInquiry: (payload) => request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth (Password)
  loginWithPassword: (password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ password }) }),

  // Admin Uploads
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return request('/upload', { method: 'POST', body: fd });
  },
  uploadPdf: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/upload-pdf', { method: 'POST', body: fd });
  },

  // Admin Projects CRUD
  createProject: (payload) => request('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id, payload) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),

  // Admin Machinery CRUD
  createMachinery: (payload) => request('/machinery', { method: 'POST', body: JSON.stringify(payload) }),
  updateMachinery: (id, payload) => request(`/machinery/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMachinery: (id) => request(`/machinery/${id}`, { method: 'DELETE' }),

  // Admin Inquiries & Site Details
  getInquiries: () => request('/inquiries'),
  updateInquiryStatus: (id, status) =>
    request(`/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteInquiry: (id) => request(`/inquiries/${id}`, { method: 'DELETE' }),
  updateSettings: (payload) => request('/settings', { method: 'PUT', body: JSON.stringify(payload) })
};
