const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'securclinic_auth_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const err = new Error(data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  health: () => apiRequest('/health'),
  bootstrap: () => apiRequest('/bootstrap'),
  dashboardSummary: () => apiRequest('/dashboard/summary'),

  login: (adminId, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ adminId, password }),
    }),
  registerHospital: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  forgotPassword: (identifier) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  createPatient: (payload) =>
    apiRequest('/patients', { method: 'POST', body: JSON.stringify(payload) }),
  updatePatient: (id, payload) =>
    apiRequest(`/patients/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  addPatientRecord: (patientId, recordType, recordData) =>
    apiRequest(`/patient-records/${encodeURIComponent(patientId)}`, {
      method: 'POST',
      body: JSON.stringify({ recordType, recordData }),
    }),

  createDoctor: (payload) =>
    apiRequest('/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDoctor: (id, payload) =>
    apiRequest(`/doctors/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDoctor: (id) =>
    apiRequest(`/doctors/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateDoctorSchedule: (id, schedule) =>
    apiRequest(`/doctors/${encodeURIComponent(id)}/schedule`, {
      method: 'PUT',
      body: JSON.stringify({ schedule }),
    }),

  createDepartment: (payload) =>
    apiRequest('/departments', { method: 'POST', body: JSON.stringify(payload) }),
  updateDepartment: (id, payload) =>
    apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDepartment: (id) =>
    apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  createAppointment: (payload) =>
    apiRequest('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointmentStatus: (id, status) =>
    apiRequest(`/appointments/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  createUser: (payload) =>
    apiRequest('/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id, payload) =>
    apiRequest(`/users/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateUserPassword: (id, currentPassword, newPassword) =>
    apiRequest(`/users/${encodeURIComponent(id)}/password`, {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  updateHospitalInfo: (payload) =>
    apiRequest('/hospital', { method: 'PUT', body: JSON.stringify(payload) }),
  createBackup: (type = 'Manual') =>
    apiRequest('/backups', { method: 'POST', body: JSON.stringify({ type }) }),
};
