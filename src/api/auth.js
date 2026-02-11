import { post } from './client.js';

export function register({ name, email, password }) {
  return post('/auth/register', { name, email, password }, null);
}

export function login({ email, password }) {
  return post('/auth/login', { email, password }, null);
}
