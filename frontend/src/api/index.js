import axios from 'axios';

// All requests go through /api which Vite dev-server proxies to localhost:5000
const api = axios.create({
  baseURL: '/api',
  timeout: 15000, // 15s timeout to handle slow DB queries gracefully
});

// ─── Users ────────────────────────────────────────────────────────────────────

export const fetchUsers = (params) => api.get('/users/getUserList', { params });

// ─── Hotels ───────────────────────────────────────────────────────────────────

export const fetchHotels = (params) => api.get('/hotels/getHotelList', { params });

// ─── Bookings ─────────────────────────────────────────────────────────────────

export const fetchBookings = (params) => api.get('/bookings/getBookings', { params });

/**
 * Download bookings as Excel — sets download=true so the server responds with
 * a binary xlsx stream instead of JSON.
 */
export const downloadBookings = async (params) => {
  const response = await api.get('/bookings/getBookings', {
    params: { ...params, download: 'true' },
    responseType: 'blob', // tell axios to treat response as binary
  });
  // Trigger browser download
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'bookings.xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const createBooking = (data) => api.post('/bookings/createBooking', data);
export const cancelBooking = (bookingId) => api.post(`/bookings/${bookingId}/cancel`);
export const fetchBookedUsers = () => api.get('/bookings/getBookedUsers');

// ─── Reference Data ───────────────────────────────────────────────────────────

export const fetchStates = () => api.get('/state');
export const fetchCities = (state) => api.get('/city', { params: state ? { state } : {} });
