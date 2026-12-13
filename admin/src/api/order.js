import request from './request';

export function getOrders(params) {
  return request.get('/orders', { params });
}

export function getOrder(id) {
  return request.get(`/orders/${id}`);
}

export function cancelOrder(id) {
  return request.put(`/orders/${id}/cancel`);
}
