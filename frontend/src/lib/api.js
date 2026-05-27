import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8001/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

let csrfToken = null;

export async function ensureCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  const response = await api.get('/csrf-token');
  csrfToken = response.data.csrf_token;
  return csrfToken;
}

export function resetCsrfToken() {
  csrfToken = null;
}

api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();

  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    config.headers['X-CSRF-TOKEN'] = await ensureCsrfToken();
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 419 && originalRequest && !originalRequest._csrfRetry) {
      originalRequest._csrfRetry = true;
      resetCsrfToken();
      originalRequest.headers['X-CSRF-TOKEN'] = await ensureCsrfToken();
      return api(originalRequest);
    }

    return Promise.reject(error);
  },
);
