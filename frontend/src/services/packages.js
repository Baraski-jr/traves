import { api } from './api.js';

export const listPackages = (query) => api('/api/packages', { query });
export const getPackage = (id) => api(`/api/packages/${id}`);
export const createPackage = (body) => api('/api/packages', { method: 'POST', body });
export const updatePackage = (id, body) => api(`/api/packages/${id}`, { method: 'PUT', body });
export const deletePackage = (id) => api(`/api/packages/${id}`, { method: 'DELETE' });
