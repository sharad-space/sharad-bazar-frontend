import api from './api.js';

function notifyCartChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('cart:updated'));
}

export async function getCart() {
  const response = await api.get('/api/v1/cart');
  return response.data.data;
}

export async function getCartCount() {
  const response = await api.get('/api/v1/cart/count');
  return response.data.data;
}

export async function addCartItem(productId, quantity = 1) {
  const response = await api.post(`/api/v1/cart/items/${productId}`, { quantity });
  notifyCartChanged();
  return response.data.data;
}

export async function updateCartItemQuantity(productId, quantity) {
  const response = await api.put(`/api/v1/cart/items/${productId}`, { quantity });
  notifyCartChanged();
  return response.data.data;
}

export async function removeCartItem(productId) {
  const response = await api.delete(`/api/v1/cart/items/${productId}`);
  notifyCartChanged();
  return response.data;
}

export async function clearCart() {
  const response = await api.delete('/api/v1/cart');
  notifyCartChanged();
  return response.data;
}
