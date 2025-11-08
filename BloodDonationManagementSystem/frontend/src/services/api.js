import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

export const chatAPI = {
  sendMessage: (message, token) => api.post('/chat/message', { message }, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  getChatHistory: (token) => api.get('/chat/history', {
    headers: { Authorization: `Bearer ${token}` }
  }),
};

export default api;
