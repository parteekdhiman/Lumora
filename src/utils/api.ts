import axios from 'axios';
import { toast } from 'sonner';

const api = axios.create({
  baseURL: '/api', // Backend URL is now hidden via proxy
  withCredentials: true,
});

// Inject Authorization header
api.interceptors.request.use((config) => {
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (authStorage) {
      const parsed = JSON.parse(authStorage);
      const token = parsed?.state?.token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (error) {
    // Ignore parsing errors
  }
  return config;
});

// Intercept responses to handle auth and server errors globally securely
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Determine friendly error message
    let friendlyMessage = 'Server temporarily unavailable';
    
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      // Extract specific error message if provided by backend securely
      if (data && data.message && typeof data.message === 'string') {
        friendlyMessage = data.message;
      } 
      
      if (status === 401) {
        if (friendlyMessage === 'Server temporarily unavailable') {
            friendlyMessage = 'Your session has expired. Please log in again.';
        }
        localStorage.removeItem('auth-storage'); // Clears zustand auth store
        window.location.href = '/auth'; // Auto logout
      } else if (status === 403) {
        if (friendlyMessage === 'Server temporarily unavailable') {
            friendlyMessage = 'You do not have permission to perform this action.';
        }
      } else if (status >= 500 && friendlyMessage === 'Server temporarily unavailable') {
        friendlyMessage = 'Unable to load data';
      }
    } else if (error.request) {
      friendlyMessage = 'Server temporarily unavailable';
    }

    // Do NOT throw the raw error obj that might expose endpoints or stack traces
    // Construct a UI-safe error object instead
    interface ApiError extends Error {
      status?: number;
    }
    const safeError = new Error(friendlyMessage) as ApiError;
    safeError.name = 'ApiError';
    safeError.status = error.response?.status;
    
    // Optionally trigger a toast immediately for critical failures
    if (error.response?.status >= 500) {
      toast.error(friendlyMessage);
    }

    return Promise.reject(safeError);
  }
);

export default api;
