import request from './request';

/** 商品列表：{ page, size, keyword, categoryId } */
export function getProducts(params) {
  return request.get('/products', { params });
}

/** 商品详情 */
export function getProduct(id) {
  return request.get(`/products/${id}`);
}

/** 新增商品 */
export function addProduct(data) {
  return request.post('/products', data);
}

/** 编辑商品 */
export function updateProduct(id, data) {
  return request.put(`/products/${id}`, data);
}

/** 删除商品 */
export function deleteProduct(id) {
  return request.delete(`/products/${id}`);
}
