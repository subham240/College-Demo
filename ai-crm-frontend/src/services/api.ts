import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (userData: any) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/change-password', data),
};

// Clients API
export const clientsAPI = {
  getClients: (params?: any) => api.get('/clients', { params }),
  getClient: (id: string) => api.get(`/clients/${id}`),
  createClient: (data: any) => api.post('/clients', data),
  updateClient: (id: string, data: any) => api.put(`/clients/${id}`, data),
  deleteClient: (id: string) => api.delete(`/clients/${id}`),
  getClientInteractions: (id: string, params?: any) =>
    api.get(`/clients/${id}/interactions`, { params }),
  addInteraction: (id: string, data: any) =>
    api.post(`/clients/${id}/interactions`, data),
  getClientStats: (id: string) => api.get(`/clients/${id}/stats`),
  bulkOperation: (data: any) => api.post('/clients/bulk', data),
};

// Calls API
export const callsAPI = {
  makeAICall: (data: any) => api.post('/calls/ai-call', data),
  getCallHistory: (params?: any) => api.get('/calls/history', { params }),
  getCallAnalytics: (params?: any) => api.get('/calls/analytics', { params }),
  scheduleCalls: (data: any) => api.post('/calls/schedule', data),
  cancelCall: (callSid: string) => api.delete(`/calls/cancel/${callSid}`),
  processRecording: (interactionId: string, data: any) =>
    api.post(`/calls/process-recording/${interactionId}`, data),
};

// AI API
export const aiAPI = {
  getScripts: (params?: any) => api.get('/ai/scripts', { params }),
  getScript: (id: string) => api.get(`/ai/scripts/${id}`),
  createScript: (data: any) => api.post('/ai/scripts', data),
  updateScript: (id: string, data: any) => api.put(`/ai/scripts/${id}`, data),
  deleteScript: (id: string) => api.delete(`/ai/scripts/${id}`),
  testScript: (id: string, data?: any) => api.post(`/ai/scripts/${id}/test`, data),
  generateScript: (data: any) => api.post('/ai/generate-script', data),
  analyzeSentiment: (data: { text: string }) => api.post('/ai/analyze-sentiment', data),
  extractTopics: (data: { text: string }) => api.post('/ai/extract-topics', data),
  processConversation: (data: any) => api.post('/ai/process-conversation', data),
  textToSpeech: (data: any) => api.post('/ai/text-to-speech', data),
  speechToText: (data: any) => api.post('/ai/speech-to-text', data),
  getAIStatus: () => api.get('/ai/status'),
  getScriptAnalytics: (id: string) => api.get(`/ai/scripts/${id}/analytics`),
};

// Analytics API
export const analyticsAPI = {
  getDashboard: (params?: any) => api.get('/analytics/dashboard', { params }),
  getCallAnalytics: (params?: any) => api.get('/analytics/calls', { params }),
  getClientAnalytics: (params?: any) => api.get('/analytics/clients', { params }),
  getUserAnalytics: (params?: any) => api.get('/analytics/users', { params }),
  getSentimentAnalytics: (params?: any) => api.get('/analytics/sentiment', { params }),
  getConversionAnalytics: (params?: any) => api.get('/analytics/conversion', { params }),
  exportData: (params?: any) => api.get('/analytics/export', { params }),
};

export default api;
