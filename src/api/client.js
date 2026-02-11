const BASE_URL = 'http://localhost:3000';

let on401Callback = null;
export function setOn401(callback) {
  on401Callback = callback;
}

function handle401(status) {
  if (status === 401 && on401Callback) on401Callback();
}

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getHeaders(token = null) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export function request(path, options = {}, token = null) {
  const url = `${BASE_URL}${path}`;
  const headers = { ...getHeaders(token), ...(options.headers || {}) };
  return fetch(url, { ...options, headers });
}

export async function get(path, params = {}, token = null) {
  const search = new URLSearchParams(params).toString();
  const url = search ? `${path}?${search}` : path;
  const res = await request(url, { method: 'GET' }, token);
  if (res.status === 401) handle401(401);
  if (!res.ok) throw new ApiError(`GET ${path} failed: ${res.status}`, res.status);
  const totalCount = res.headers.get('x-total-count');
  const data = await res.json();
  return totalCount != null ? { data, totalCount: parseInt(totalCount, 10) } : { data };
}

export async function post(path, body, token = null) {
  const res = await request(path, { method: 'POST', body: JSON.stringify(body) }, token);
  if (res.status === 401) handle401(401);
  if (!res.ok) throw new ApiError(`POST ${path} failed: ${res.status}`, res.status);
  return res.json();
}

export async function put(path, body, token = null) {
  const res = await request(path, { method: 'PUT', body: JSON.stringify(body) }, token);
  if (res.status === 401) handle401(401);
  if (!res.ok) throw new ApiError(`PUT ${path} failed: ${res.status}`, res.status);
  return res.json();
}

export async function del(path, token = null) {
  const res = await request(path, { method: 'DELETE' }, token);
  if (res.status === 401) handle401(401);
  if (!res.ok) throw new ApiError(`DELETE ${path} failed: ${res.status}`, res.status);
}
