import api from './api';

export const orderService = {
  create:          (data)          => api.post('/orders', data).then(r => r.data.data.order),
  getAll:          (params)        => api.get('/orders', { params }).then(r => r.data),
  getOne:          (id)            => api.get(`/orders/${id}`).then(r => r.data.data.order),
  updateStatus:    (id, data)      => api.patch(`/orders/${id}/status`, data).then(r => r.data.data.order),
  openDispute:     (id, data)      => api.post(`/orders/${id}/dispute`, data).then(r => r.data.data.order),
  confirmDelivery: (id)            => api.post(`/orders/${id}/confirm-delivery`).then(r => r.data.data.order),
  getTracking:     (id)            => api.get(`/tracking/${id}`).then(r => r.data.data),
};

export const rfqService = {
  create:      (data)     => api.post('/rfqs', data).then(r => r.data.data.rfq),
  getAll:      (params)   => api.get('/rfqs', { params }).then(r => r.data),
  getOne:      (id)       => api.get(`/rfqs/${id}`).then(r => r.data.data.rfq),
  submitQuote: (id, data) => api.post(`/rfqs/${id}/quotes`, data).then(r => r.data.data.rfq),
  acceptQuote: (id, qid)  => api.patch(`/rfqs/${id}/accept-quote`, { quoteId: qid }).then(r => r.data.data.rfq),
};

export const paymentService = {
  initiate:   (data)  => api.post('/payments/initiate', data).then(r => r.data.data),
  getRates:   ()      => api.get('/fx/rates').then(r => r.data.data.rates),
  convert:    (p)     => api.get('/fx/convert', { params: p }).then(r => r.data.data),
};

export const supplierService = {
  getAll:        (params) => api.get('/suppliers', { params }).then(r => r.data),
  getOne:        (id)     => api.get(`/suppliers/${id}`).then(r => r.data.data.supplier),
  getMyProfile:  ()       => api.get('/suppliers/me/profile').then(r => r.data.data.supplier),
  updateProfile: (data)   => api.patch('/suppliers/me', data).then(r => r.data.data.supplier),
  uploadDoc:     (data)   => api.post('/suppliers/me/documents', data).then(r => r.data.data),
};

export const tradeService = {
  hsLookup:   (code)  => api.get(`/trade/hs-lookup/${code}`).then(r => r.data.data),
  dutyCalc:   (data)  => api.post('/trade/duty-calc', data).then(r => r.data.data),
  importCost: (data)  => api.post('/trade/import-cost', data).then(r => r.data.data),
  incoterms:  ()      => api.get('/trade/incoterms').then(r => r.data.data.incoterms),
};

export const messageService = {
  getConversations: (p)     => api.get('/messages/conversations', { params: p }).then(r => r.data),
  startConversation:(data)  => api.post('/messages/conversations', data).then(r => r.data.data.conversation),
  getMessages:      (cid,p) => api.get(`/messages/conversations/${cid}`, { params: p }).then(r => r.data),
  sendMessage:      (cid,d) => api.post(`/messages/conversations/${cid}`, d).then(r => r.data.data.message),
};

export const uploadService = {
  productImage: (file) => {
    const fd = new FormData(); fd.append('image', file);
    return api.post('/upload/product-image', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
  document: (file) => {
    const fd = new FormData(); fd.append('document', file);
    return api.post('/upload/document', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
  avatar: (file) => {
    const fd = new FormData(); fd.append('avatar', file);
    return api.post('/upload/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data.data);
  },
};
