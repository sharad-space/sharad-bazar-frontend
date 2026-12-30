import api from './api.js';

export async function getProducts(params = {}) {
  const response = await api.get('/api/v1/products', { params });
  return response.data.data;
}

export async function searchProducts(params = {}) {
  const response = await api.get('/api/v1/products/search', { params });
  return response.data.data;
}

export async function getProduct(productId) {
  const response = await api.get(`/api/v1/products/${productId}`);
  return response.data.data;
}

export async function getCategories() {
  const response = await api.get('/api/v1/categories');
  return response.data.data;
}

export async function getAdminProducts(params = {}) {
  const response = await api.get('/api/v1/admin/products', { params });
  return response.data.data;
}

export async function updateAdminProduct(productId, productRequest) {
  const response = await api.put(`/api/v1/admin/products/${productId}`, productRequest);
  return response.data.data;
}

export function getProductErrorMessage(error, fallback) {
  const status = error.response?.status;
  if (status === 401) return 'Please log in with a customer account to add this product to your cart.';
  if (status === 403) return 'Your account does not have permission to add items to the cart.';
  if (status === 404) return 'This product is no longer available.';
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response) return 'Cannot reach Sharad Bazar. Check the server connection and try again.';
  return fallback;
}
