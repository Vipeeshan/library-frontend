import { http } from './http';

export const Members = {
  list: () => http.get('/members'),
  get: (id) => http.get(`/members/${id}`),
  create: (payload) => http.post('/members', payload),
  update: (id, payload) => http.put(`/members/${id}`, payload),
  remove: (id) => http.del(`/members/${id}`),
};
