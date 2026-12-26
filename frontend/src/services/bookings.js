import { api } from './api.js';

export const listBookings = (query) => api('/api/bookings', { query });
export const getBooking = (id) => api(`/api/bookings/${id}`);
export const createBooking = (body) => api('/api/bookings', { method: 'POST', body });
export const updateBooking = (id, body) => api(`/api/bookings/${id}`, { method: 'PUT', body });
export const setBookingStatus = (id, status) => api(`/api/bookings/${id}/status`, { method: 'PATCH', body: { status } });
export const deleteBooking = (id) => api(`/api/bookings/${id}`, { method: 'DELETE' });
