import { http } from './http';

export const Books = {
  list: () => http.get('/books'),
  get: (id) => http.get(`/books/${id}`),
  create: (payload) => http.post('/books', payload),
  update: (id, payload) => http.put(`/books/${id}`, payload),
  remove: (id) => http.del(`/books/${id}`),
};
