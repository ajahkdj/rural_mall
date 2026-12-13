import { get, post, put, del } from './request';

export const getProducts = (params) => get('/products', params);
export const getProduct = (id) => get(`/products/${id}`);
export const getCategories = () => get('/categories');
export const addToCart = (data) => post('/cart', data);
export const getCart = () => get('/cart');
export const updateCart = (id, data) => put(`/cart/${id}`, data);
export const removeCart = (id) => del(`/cart/${id}`);
export const createOrder = (data) => post('/orders', data);
export const getOrders = (params) => get('/orders', params);
export const cancelOrder = (id) => put(`/orders/${id}/cancel`);
export const login = (data) => post('/auth/login', data);
