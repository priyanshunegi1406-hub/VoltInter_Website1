import { formatErrorMessage } from '../utils/error';

export { formatErrorMessage };

const API_BASE = '/api';

export const getAuthToken = (): string | null => {
  return localStorage.getItem('voltinfer_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('voltinfer_token', token);
};

export const clearAuthToken = (): void => {
  localStorage.removeItem('voltinfer_token');
  localStorage.removeItem('voltinfer_user');
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (netErr: any) {
    const formatted = formatErrorMessage(netErr);
    const err = new Error(formatted);
    (err as any).originalError = netErr;
    throw err;
  }

  if (response.status === 401) {
    // If unauthorized, clear token
    clearAuthToken();
    if (window.location.pathname !== '/login' && window.location.pathname !== '/register' && window.location.pathname !== '/') {
      window.location.href = '/login';
    }
  }

  if (!response.ok) {
    let errorData: any = null;
    let formattedMessage: string;
    try {
      errorData = await response.json();
      formattedMessage = formatErrorMessage(errorData);
    } catch {
      try {
        const text = await response.text();
        formattedMessage = text ? formatErrorMessage(text) : `Request failed with status ${response.status}`;
        errorData = text;
      } catch {
        formattedMessage = `Request failed with status ${response.status}`;
      }
    }

    const err = new Error(formattedMessage);
    (err as any).response = { data: errorData, status: response.status };
    (err as any).data = errorData;
    (err as any).status = response.status;
    throw err;
  }

  // Handle CSV export or binary
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('text/csv')) {
    return (await response.text()) as unknown as T;
  }

  return response.json();
}

export const api = {
  // Auth
  register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request<any>('/auth/logout', { method: 'POST' }),

  // User
  getMe: () => request<any>('/users/me'),
  updateProfile: (data: any) => request<any>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
  changePassword: (data: any) => request<any>('/users/me/change-password', { method: 'POST', body: JSON.stringify(data) }),

  // Dashboard
  getDashboardSummary: () => request<any>('/dashboard/summary'),

  // Telemetry
  getTelemetry: () => request<any>('/telemetry/current'),

  // Integrations
  getIntegrations: () => request<any[]>('/integrations'),
  getIntegration: (id: string) => request<any>(`/integrations/${id}`),
  createIntegration: (data: any) => request<any>('/integrations', { method: 'POST', body: JSON.stringify(data) }),
  updateIntegration: (id: string, data: any) => request<any>(`/integrations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteIntegration: (id: string) => request<any>(`/integrations/${id}`, { method: 'DELETE' }),
  testIntegration: (id: string) => request<any>(`/integrations/${id}/test`, { method: 'POST' }),
  runTestInference: (id: string, data: any) => request<any>(`/integrations/${id}/infer`, { method: 'POST', body: JSON.stringify(data) }),

  // Devices & Activation
  getDevices: () => request<any[]>('/devices'),
  registerDevice: (data: any) => request<any>('/devices/register', { method: 'POST', body: JSON.stringify(data) }),
  updateDevice: (id: string, data: any) => request<any>(`/devices/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  revokeDevice: (id: string) => request<any>(`/devices/${id}/revoke`, { method: 'POST' }),
  recordEvent: (data: any) => request<any>('/devices/events', { method: 'POST', body: JSON.stringify(data) }),
  getEvents: () => request<any[]>('/devices/events'),

  // Benchmarks
  getBenchmarks: () => request<any[]>('/benchmarks'),
  getBenchmark: (id: string) => request<any>(`/benchmarks/${id}`),
  getBenchmarkResults: (id: string) => request<any[]>(`/benchmarks/${id}/results`),
  runBenchmark: (data: any) => request<any>('/benchmarks', { method: 'POST', body: JSON.stringify(data) }),
  exportBenchmarkCsvUrl: (id: string) => `${API_BASE}/benchmarks/${id}/export`,

  // Admin
  getAdminSummary: () => request<any>('/admin/summary'),
  getAdminUsers: () => request<any[]>('/admin/users'),
  toggleUserStatus: (userId: string) => request<any>(`/admin/users/${userId}/toggle-status`, { method: 'POST' }),
  getAdminLogs: () => request<any[]>('/admin/logs'),
};
