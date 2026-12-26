import { api } from './api.js';

export const register = (body) => api('/api/auth/register', { method: 'POST', body });
export const login = (body) => api('/api/auth/login', { method: 'POST', body });
