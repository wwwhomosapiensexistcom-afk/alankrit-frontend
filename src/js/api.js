export const BASE_URL = (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
  ? 'https://alankrit-backend-production.up.railway.app/api'
  : 'http://localhost:3001/api';

function getToken() {
  return localStorage.getItem('rak_customer_token');
}

function setToken(token) {
  localStorage.setItem('rak_customer_token', token);
}

function clearToken() {
  localStorage.removeItem('rak_customer_token');
  localStorage.removeItem('rak_customer');
}

async function request(method, path, body = null, auth = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(BASE_URL + path, options);
  const data = await res.json();

  if (!res.ok) throw new Error(data.error || data.message || 'Request failed');
  return data;
}

// ── AUTH ──────────────────────────────────────────────────
export async function registerCustomer({ name, phone, email, password }) {
  const data = await request('POST', '/auth/register', {
    name,
    phone,
    email,
    password,
    role: 'customer'
  });
  if (data.token) {
    setToken(data.token);
    localStorage.setItem('rak_customer', JSON.stringify(data.data.user));
  }
  return data;
}

export async function loginCustomer({ identifier, password }) {
  // identifier = phone number or email
  const isEmail = identifier.includes('@');
  const data = await request('POST', '/auth/login', {
    email: isEmail ? identifier : undefined,
    phone: !isEmail ? identifier : undefined,
    password
  });
  if (data.token) {
    setToken(data.token);
    localStorage.setItem('rak_customer', JSON.stringify(data.data.user));
  }
  return data;
}

export async function logoutCustomer() {
  clearToken();
}

export async function getCurrentCustomer() {
  try {
    const data = await request('GET', '/auth/me', null, true);
    if (data.success && data.data) {
      localStorage.setItem('rak_customer', JSON.stringify(data.data));
      return data.data;
    }
    return null;
  } catch {
    clearToken();
    return null;
  }
}

export function getStoredCustomer() {
  const raw = localStorage.getItem('rak_customer');
  return raw ? JSON.parse(raw) : null;
}

export function isCustomerLoggedIn() {
  return !!getToken() && !!getStoredCustomer();
}

export async function updateCustomer(id, data) {
  const result = await request('PATCH', `/customers/${id}`, data, true);
  if (result && result.data) {
    localStorage.setItem('rak_customer', JSON.stringify(result.data));
  }
  return result;
}

// ── ORDERS ────────────────────────────────────────────────
export async function createRazorpayOrder(amount) {
  return request('POST', '/payment/create-order', { amount }, true);
}

export async function verifyRazorpayPayment(payload) {
  return request('POST', '/payment/verify', payload, true);
}

export async function saveOrder(orderData) {
  return request('POST', '/orders', orderData, true);
}

export async function getCustomerOrders(customerId) {
  return request('GET', `/orders?customerId=${customerId}`, null, true);
}
