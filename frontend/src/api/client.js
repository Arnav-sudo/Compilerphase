import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

export const analyzeExpression = (expression, phase) =>
  API.post('/analyze', { expression, phase }).then((r) => r.data);

export const fetchHistory = () =>
  API.get('/history').then((r) => r.data);

export const fetchHistoryItem = (id) =>
  API.get(`/history/${id}`).then((r) => r.data);

export default API;
