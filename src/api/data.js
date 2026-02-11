import { get, post, put, del } from './client.js';

export function getCities(token = null) {
  return get('/City', {}, token).then((r) => r.data);
}

export function createCity(body, token = null) {
  return post('/City', body, token);
}

export function updateCity(id, body, token = null) {
  return put(`/City/${id}`, body, token);
}

export function deleteCity(id, token = null) {
  return del(`/City/${id}`, token);
}

export function getCustomers({ page = 1, limit = 10, sort = 'name', order = 'asc', q = '', cityId = '' }, token = null) {
  const params = { _page: String(page), _limit: String(limit), _sort: sort, _order: order };
  if (q) params.q = q;
  if (cityId) params.cityId = String(cityId);
  return get('/Customer', params, token);
}

export function getCustomer(id, token = null) {
  return get(`/Customer/${id}`, {}, token).then((r) => r.data);
}

export function createCustomer(body, token = null) {
  return post('/Customer', body, token);
}

export function updateCustomer(id, body, token = null) {
  return put(`/Customer/${id}`, body, token);
}

export function deleteCustomer(id, token = null) {
  return del(`/Customer/${id}`, token);
}

export function getBills(customerId, token) {
  const params = customerId ? { customerId: String(customerId) } : {};
  return get('/Bill', params, token).then((r) => r.data);
}

export function getBill(id, token) {
  return get(`/Bill/${id}`, {}, token).then((r) => r.data);
}

export function createBill(body, token) {
  return post('/Bill', body, token);
}

export function updateBill(id, body, token) {
  return put(`/Bill/${id}`, body, token);
}

export function deleteBill(id, token) {
  return del(`/Bill/${id}`, token);
}

export function getItems(billId, token) {
  const params = billId ? { billId: String(billId) } : {};
  return get('/Item', params, token).then((r) => r.data);
}

export function getItem(id, token) {
  return get(`/Item/${id}`, {}, token).then((r) => r.data);
}

export function createItem(body, token) {
  return post('/Item', body, token);
}

export function updateItem(id, body, token) {
  return put(`/Item/${id}`, body, token);
}

export function deleteItem(id, token) {
  return del(`/Item/${id}`, token);
}

export function getProducts(token) {
  return get('/Product', {}, token).then((r) => r.data);
}

export function getCategories(token) {
  return get('/Category', {}, token).then((r) => r.data);
}

export function getSubCategories(categoryId, token) {
  const params = categoryId ? { categoryId: String(categoryId) } : {};
  return get('/SubCategory', params, token).then((r) => r.data);
}

export function getSellers(token) {
  return get('/Seller', {}, token).then((r) => r.data);
}

export function getCreditCards(token) {
  return get('/CreditCard', {}, token).then((r) => r.data);
}
