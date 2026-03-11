import axios from 'axios';
import { cleanStorage, getWebModuleRoute } from './helper_fun';

// Load API base URL from environment variables
const apiBaseUrl = process.env.API_URL as string;

// 🧩 Auth API instance (no token by default)
export const authApi = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 🧩 Main API instance (with token support)
export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 🔐 Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const module = getWebModuleRoute(window.location.pathname);
    const token = localStorage.getItem(`${module}_token`);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🚨 Add a response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      cleanStorage();
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

// 🧠 Function: handle API error messages in a user-friendly way
export function handleApiErrorMsg(error: unknown): { status: number; message: string } {
  const response: { status: number; message: string } = {
    status: 400,
    message: ''
  };

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message = (error.response?.data as { message?: string })?.message || error.message;

    response.status = status ?? 400;

    switch (status) {
      case 400:
        response.message = message || 'Invalid request. Please check your data.';
        break;
      case 401:
        response.message = message || 'Unauthorized. Please login again.';
        break;
      case 403:
        response.message = message || 'You do not have permission to perform this action.';
        break;
      case 404:
        response.message = message || 'Requested resource was not found.';
        break;
      case 500:
        response.message = message || 'Something went wrong on the server. Please try again later.';
        break;
      default:
        response.message = message || 'An unexpected error occurred.';
        break;
    }
  } else {
    response.message = 'Network error. Please check your internet connection.';
  }

  return response;
}

// 🧩 Type guard for Axios errors
export function isAxiosError(error: unknown): boolean {
  return axios.isAxiosError(error);
}
