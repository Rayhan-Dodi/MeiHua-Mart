import api from './api';

export const productService = {
  getProducts:   (params) => api.get('/products', { params }).then(r => r.data),
  getProduct:    (id)     => api.get(`/products/${id}`).then(r => r.data.data.product),
  getFeatured:   ()       => api.get('/products/featured').then(r => r.data.data.products),
  getBySupplier: (id, p)  => api.get(`/products/supplier/${id}`, { params: p }).then(r => r.data),
  create:        (data)   => api.post('/products', data).then(r => r.data.data.product),
  update:        (id, d)  => api.put(`/products/${id}`, d).then(r => r.data.data.product),
  delete:        (id)     => api.delete(`/products/${id}`).then(r => r.data),
};

export const searchService = {
  search:      (params) => api.get('/search', { params }).then(r => r.data),
  suggestions: (q)      => api.get('/search/suggestions', { params: { q } }).then(r => r.data.data.suggestions),
};

export const categoryService = {
  getAll:  ()     => api.get('/categories').then(r => r.data.data.categories),
  getOne:  (slug) => api.get(`/categories/${slug}`).then(r => r.data.data.category),
};
