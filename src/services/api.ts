import axios from 'axios';

const API_BASE = 'http://localhost:8080/api'; 

export const api = {
  getRooms: () => axios.get(`${API_BASE}/rooms`),
  getRoom: (id: string) => axios.get(`${API_BASE}/rooms/${id}`),
  createBooking: (data: any) => axios.post(`${API_BASE}/bookings`, data),
  login: (email: string, password: string) => axios.post(`${API_BASE}/auth/login`, { email, password }),
};