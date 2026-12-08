/**
 * Centralized API Client for ZINMATT Foundation
 * Automatically includes credentials for cookies and handles API Base URL.
 */
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  getAuthToken() {
    try {
      return (
        localStorage.getItem('adminToken') ||
        localStorage.getItem('zinmatt_admin_token') ||
        localStorage.getItem('token') ||
        ''
      );
    } catch {
      return '';
    }
  }

  clearAuthStorage() {
    try {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('zinmatt_admin_token');
      localStorage.removeItem('token');
      localStorage.removeItem('zinmatt_admin_user');
    } catch {}
  }

  async request(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    const token = this.getAuthToken();

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const config = {
      ...options,
      headers,
      credentials: options.credentials || 'include',
    };

    if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);

      let data = null;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json().catch(() => null);
      } else {
        data = await response.text().catch(() => null);
      }

      if (!response.ok) {
        if (response.status === 401 && endpoint.includes('/api/admin/') && !endpoint.includes('/api/admin/login')) {
          this.clearAuthStorage();
        }
        const error = new Error(
          (data && data.message) || `Request failed with status ${response.status}`
        );
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      console.warn(`[API] Error on ${options.method || 'GET'} ${url}:`, err.message);
      throw err;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'POST', body });
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PATCH', body });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, { ...options, method: 'PUT', body });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient(BASE_URL);
export default api;
