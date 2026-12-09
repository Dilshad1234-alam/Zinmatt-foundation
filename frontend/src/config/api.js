const envApiUrl = import.meta.env.VITE_API_URL;
const fallbackApiUrl = import.meta.env.DEV ? 'http://localhost:5000' : '';

export const API_BASE_URL = (
  typeof envApiUrl === 'string' && envApiUrl.trim() ? envApiUrl.trim() : fallbackApiUrl
).replace(/\/+$/, '');
