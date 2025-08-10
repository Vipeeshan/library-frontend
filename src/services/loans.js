import { http } from './http';

export const Loans = {
  list: () => http.get('/loans'),
  get: (id) => http.get(`/loans/${id}`),
  create: (payload) => http.post('/loans', payload),
  update: (id, payload) => http.put(`/loans/${id}`, payload),
  remove: (id) => http.del(`/loans/${id}`),
};
