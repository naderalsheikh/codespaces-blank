import axios from 'axios';
import { ApiResponse, User, Organization } from '../types';

// Create axios instance
const api = axios.create({
  baseURL: '/api/auth',
  withCredentials: true,
});

// Request interceptor to add auth token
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

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await api.post('/refresh');
        const { token } = response.data.data;
        
        localStorage.setItem('token', token);
        originalRequest.headers.Authorization = `Bearer ${token}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export interface LoginResponse {
  user: User;
  organization: Organization;
  token: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationName: string;
}

export const authAPI = {
  // Set auth token for requests
  setAuthToken: (token: string) => {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  },

  // Remove auth token
  removeAuthToken: () => {
    delete api.defaults.headers.common.Authorization;
  },

  // Login
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post<ApiResponse<LoginResponse>>('/login', {
      email,
      password,
    });
    return response.data.data!;
  },

  // Register
  register: async (data: RegisterData): Promise<LoginResponse> => {
    const response = await api.post<ApiResponse<LoginResponse>>('/register', data);
    return response.data.data!;
  },

  // Get current user
  getCurrentUser: async (): Promise<{ user: User; organization: Organization }> => {
    const response = await api.get<ApiResponse<{ user: User; organization: Organization }>>('/me');
    return response.data.data!;
  },

  // Refresh token
  refreshToken: async (): Promise<LoginResponse> => {
    const response = await api.post<ApiResponse<LoginResponse>>('/refresh');
    return response.data.data!;
  },

  // Logout
  logout: async (): Promise<void> => {
    await api.post('/logout');
  },

  // Update password
  updatePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.patch('/password', {
      currentPassword,
      newPassword,
    });
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/forgot-password', { email });
  },

  // Reset password
  resetPassword: async (token: string, password: string): Promise<void> => {
    await api.post('/reset-password', { token, password });
  },

  // Verify email
  verifyEmail: async (token: string): Promise<void> => {
    await api.post('/verify-email', { token });
  },

  // Resend verification email
  resendVerification: async (): Promise<void> => {
    await api.post('/resend-verification');
  },
};

export default authAPI;