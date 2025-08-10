import { http } from './http';

export const Categories = {
  list: () => http.get('/categories'),
  get: (id) => http.get(`/categories/${id}`),
  create: (payload) => http.post('/categories', payload),
  update: (id, payload) => http.put(`/categories/${id}`, payload),
  remove: (id) => http.del(`/categories/${id}`),
};
