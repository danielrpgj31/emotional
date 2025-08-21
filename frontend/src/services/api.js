import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL - ajuste conforme necessário
const BASE_URL = 'http://172.30.48.33:3000/api';

// Storage keys
const STORAGE_KEYS = {
  ACCESS_TOKEN: '@emotional_app:access_token',
  REFRESH_TOKEN: '@emotional_app:refresh_token'
};

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Token refresh function
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }
        
        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken
        });
        
        const { accessToken, refreshToken: newRefreshToken } = response.data.tokens;
        
        // Store new tokens
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
          AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken)
        ]);
        
        // Update authorization header
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        processQueue(null, accessToken);
        
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        
        // Clear stored tokens
        await Promise.all([
          AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
          AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
          AsyncStorage.removeItem('@emotional_app:user')
        ]);
        
        // Redirect to login or emit logout event
        // This should be handled by your navigation/auth context
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  register: (name, email, password) => 
    api.post('/auth/register', { name, email, password }),
  
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  refreshToken: (refreshToken) => 
    api.post('/auth/refresh', { refreshToken }),
  
  logout: (refreshToken) => 
    api.post('/auth/logout', { refreshToken }),
  
  logoutAll: () => 
    api.post('/auth/logout-all'),
  
  getProfile: () => 
    api.get('/auth/profile'),
  
  updateProfile: (profileData) => 
    api.put('/auth/profile', profileData)
};

// Emotions API endpoints
export const emotionsAPI = {
  create: (emotionData) => 
    api.post('/emotions', emotionData),
  
  getAll: (params = {}) => 
    api.get('/emotions', { params }),
  
  getById: (id) => 
    api.get(`/emotions/${id}`),
  
  update: (id, emotionData) => 
    api.put(`/emotions/${id}`, emotionData),
  
  delete: (id) => 
    api.delete(`/emotions/${id}`),
  
  getStats: (period = '30d') => 
    api.get('/emotions/stats', { params: { period } }),
  
  getTags: () => 
    api.get('/emotions/tags'),
  
  search: (query, filters = {}) => 
    api.get('/emotions/search', { params: { q: query, ...filters } })
};

// Self Knowledge API endpoints
export const selfKnowledgeAPI = {
  create: (exerciseData) => 
    api.post('/self-knowledge', exerciseData),
  
  getAll: (params = {}) => 
    api.get('/self-knowledge', { params }),
  
  getById: (id) => 
    api.get(`/self-knowledge/${id}`),
  
  update: (id, exerciseData) => 
    api.put(`/self-knowledge/${id}`, exerciseData),
  
  delete: (id) => 
    api.delete(`/self-knowledge/${id}`),
  
  answerQuestion: (id, questionId, answer) => 
    api.post(`/self-knowledge/${id}/answer`, { questionId, answer }),
  
  addInsight: (id, insight) => 
    api.post(`/self-knowledge/${id}/insights`, { insight }),
  
  getStats: (period = '30d') => 
    api.get('/self-knowledge/stats', { params: { period } }),
  
  getTemplates: () => 
    api.get('/self-knowledge/templates')
};

// Generic API functions
export const apiUtils = {
  // Handle API errors
  handleError: (error) => {
    if (error.response) {
      // Server responded with error status
      return {
        message: error.response.data?.message || 'Erro do servidor',
        status: error.response.status,
        data: error.response.data
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        message: 'Erro de conexão. Verifique sua internet.',
        status: 0,
        data: null
      };
    } else {
      // Something else happened
      return {
        message: error.message || 'Erro desconhecido',
        status: -1,
        data: null
      };
    }
  },
  
  // Check if error is network related
  isNetworkError: (error) => {
    return !error.response && error.request;
  },
  
  // Check if error is authentication related
  isAuthError: (error) => {
    return error.response?.status === 401;
  },
  
  // Check if error is validation related
  isValidationError: (error) => {
    return error.response?.status === 400;
  }
};

export default api;