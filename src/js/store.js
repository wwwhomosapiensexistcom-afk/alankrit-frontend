// API URL (detect environment dynamically)
const API_URL = (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1')
  ? 'https://alankrit-backend-production.up.railway.app/api'
  : 'http://localhost:3001/api';

// LocalStorage keys (used as cache now)
const KEYS = {
  GOLD_RATES: 'alankrit_gold_rates',
  PRODUCTS: 'rak_products',
  CATEGORIES: 'alankrit_categories',
  DISCOUNTS: 'alankrit_discounts',
  CART: 'alankrit_cart',
  TIERS_9K: 'alankrit_9k_tiers',
  ADMIN_AUTH: 'alankrit_admin_auth',
  CUSTOMERS: 'rak_customers',
  ORDERS: 'rak_orders',
  SETTINGS: 'rak_settings'
};

import { defaultCatalog } from '../data/catalog.js';

function getAuthToken() {
  return localStorage.getItem(KEYS.ADMIN_AUTH);
}

export const Store = {
  /**
   * INSTANT init — reads from localStorage cache only. Zero network wait.
   * Call this first so pages render immediately.
   * Then call syncLive() in the background to refresh data.
   */
  init() {
    // Problem 2: No products showing on fresh load
    // Check if localStorage['rak_products'] exists, if not seed from catalog.js
    const existingProducts = localStorage.getItem(KEYS.PRODUCTS);
    if (!existingProducts || JSON.parse(existingProducts).length === 0) {
      console.log("Seeding default products into localStorage...");
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(defaultCatalog));
    }

    if (!localStorage.getItem(KEYS.CART)) {
      this.setCart([]);
    }

    // Update Header for Account
    const currentCustomer = this.getCurrentCustomer();
    const accountLink = document.getElementById('accountLink');
    const accountDropdown = document.getElementById('accountDropdown');
    const accountGreeting = document.getElementById('accountGreeting');

    if (accountLink && accountDropdown && accountGreeting) {
      if (currentCustomer) {
        accountLink.removeAttribute('href');
        accountLink.style.cursor = 'pointer';
        accountGreeting.textContent = `Hi, ${currentCustomer.name.split(' ')[0]}`;
        
        let timeout;
        accountLink.addEventListener('mouseenter', () => {
          clearTimeout(timeout);
          accountDropdown.style.display = 'block';
        });
        accountLink.parentElement.addEventListener('mouseleave', () => {
          timeout = setTimeout(() => {
            accountDropdown.style.display = 'none';
          }, 300);
        });
        accountDropdown.addEventListener('mouseenter', () => clearTimeout(timeout));
      }
    }

    // Kick off background sync without blocking the page render
    this.syncLive();
  },

  /**
   * Background sync — fetches fresh data from the cloud and updates the cache
   * silently, without blocking the UI. Components listening to DOM events
   * can optionally re-render after this resolves.
   */
  async syncLive(onUpdated) {
    try {
      const [resRates, resTiers, resProducts, resCategories, resDiscounts] = await Promise.all([
        fetch(`${API_URL}/gold/rates`),
        fetch(`${API_URL}/gold/tiers`),
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/categories`),
        fetch(`${API_URL}/discounts`)
      ]);

      const dataRates = await resRates.json();
      const dataTiers = await resTiers.json();
      const dataProducts = await resProducts.json();
      const dataCategories = await resCategories.json();
      const dataDiscounts = await resDiscounts.json();

      if (dataRates.success && dataTiers.success && dataProducts.success && dataCategories.success && dataDiscounts.success) {
        localStorage.setItem(KEYS.GOLD_RATES, JSON.stringify(dataRates.data));
        localStorage.setItem(KEYS.TIERS_9K, JSON.stringify(dataTiers.data));
        localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(dataProducts.data));
        localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(dataCategories.data));
        localStorage.setItem(KEYS.DISCOUNTS, JSON.stringify(dataDiscounts.data));
        if (typeof onUpdated === 'function') onUpdated();
      }
    } catch (e) {
      console.warn("Failed to reach Live API. Using offline cached data gracefully.", e);
    }
  },

  // Synchronous Getters (reading from live cache)
  getCategories() {
    return JSON.parse(localStorage.getItem(KEYS.CATEGORIES)) || [];
  },

  getDiscounts() {
    return JSON.parse(localStorage.getItem(KEYS.DISCOUNTS)) || [];
  },

  getGoldRates() {
    const rates = JSON.parse(localStorage.getItem(KEYS.GOLD_RATES)) || { rate24k: 7300, rate9k: 2737, rate14k: 4258, rate18k: 5475 };
    if (rates.rate14k === undefined) rates.rate14k = 4258;
    if (rates.rate18k === undefined) rates.rate18k = 5475;
    return rates;
  },

  getTiers9k() {
    return JSON.parse(localStorage.getItem(KEYS.TIERS_9K)) || { tier1: 500, tier2: 1000, tier3: 1500 };
  },

  getProducts() {
    return JSON.parse(localStorage.getItem(KEYS.PRODUCTS)) || [];
  },
  
  getProductById(id) {
    return this.getProducts().find(p => p.id === id);
  },

  getCart() {
    return JSON.parse(localStorage.getItem(KEYS.CART)) || [];
  },

  setCart(cart) {
    localStorage.setItem(KEYS.CART, JSON.stringify(cart));
  },

  // Cart operations (remain entirely local)
  addToCart(product, quantity = 1) {
    const cart = this.getCart();
    const existing = cart.find(i => i.id === product.id);
    if(existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }
    this.setCart(cart);
  },

  // --- CUSTOMER & ORDERS (Local Storage & Session) --- //

  getCustomers() {
    return JSON.parse(localStorage.getItem(KEYS.CUSTOMERS)) || [];
  },

  addCustomer(customerData) {
    const customers = this.getCustomers();
    if (customers.find(c => c.phone === customerData.phone)) {
      throw new Error("Phone number already registered.");
    }
    const newCustomer = {
      ...customerData,
      addresses: [],
      joinedDate: new Date().toISOString()
    };
    customers.push(newCustomer);
    localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
    return newCustomer;
  },

  loginCustomer(phone, password) {
    const customers = this.getCustomers();
    // Simulate login - we check password strictly if it's there
    const customer = customers.find(c => c.phone === phone && c.password === password);
    if (!customer) {
      throw new Error("Invalid phone number or password.");
    }
    
    // Omit password from session
    const { password: _, ...sessionCustomer } = customer;
    sessionStorage.setItem('rak_customer', JSON.stringify(sessionCustomer));
    return sessionCustomer;
  },
  
  otpLoginCustomer(phone) {
    // For OTP mock
    const customers = this.getCustomers();
    const customer = customers.find(c => c.phone === phone);
    if (!customer) {
      throw new Error("Phone number not registered.");
    }
    
    const { password: _, ...sessionCustomer } = customer;
    sessionStorage.setItem('rak_customer', JSON.stringify(sessionCustomer));
    return sessionCustomer;
  },

  getCurrentCustomer() {
    const data = sessionStorage.getItem('rak_customer');
    return data ? JSON.parse(data) : null;
  },

  logoutCustomer() {
    sessionStorage.removeItem('rak_customer');
  },

  updateCustomerDetails(details) {
    const current = this.getCurrentCustomer();
    if (!current) throw new Error("Not logged in");

    const updated = { ...current, ...details };
    sessionStorage.setItem('rak_customer', JSON.stringify(updated));

    // Update in localStorage
    const customers = this.getCustomers();
    const idx = customers.findIndex(c => c.phone === current.phone);
    if (idx !== -1) {
      customers[idx] = { ...customers[idx], ...details };
      localStorage.setItem(KEYS.CUSTOMERS, JSON.stringify(customers));
    }
    return updated;
  },

  getOrders() {
    return JSON.parse(localStorage.getItem(KEYS.ORDERS)) || [];
  },

  getCustomerOrders(phone) {
    const orders = this.getOrders();
    return orders.filter(o => o.customerPhone === phone);
  },

  addOrder(order) {
    const orders = this.getOrders();
    order.id = 'ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    order.date = new Date().toISOString();
    order.status = 'Processing';
    orders.push(order);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
    return order;
  },

  // --- SETTINGS --- //
  getSettings() {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS)) || {
      whatsapp: '9150873583'
    };
  },

  updateSettings(settings) {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  },

  // --- ASYNC ADMIN MUTATIONS --- //

  async setGoldRates(rates) {
    const res = await fetch(`${API_URL}/gold/rates`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(rates)
    });
    if(!res.ok) throw new Error("Failed to update rates");
    const data = await res.json();
    localStorage.setItem(KEYS.GOLD_RATES, JSON.stringify(data.data));
  },

  async setTiers9k(tiers) {
    const res = await fetch(`${API_URL}/gold/tiers`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(tiers)
    });
    if(!res.ok) throw new Error("Failed to update tiers");
    const data = await res.json();
    localStorage.setItem(KEYS.TIERS_9K, JSON.stringify(data.data));
  },

  async addProduct(product) {
    const res = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(product)
    });
    if(!res.ok) throw new Error("Failed to add product on backend");
    const created = await res.json();
    
    const products = this.getProducts();
    products.push(created.data);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  async updateProduct(product) {
    const res = await fetch(`${API_URL}/products/${product.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(product)
    });
    if(!res.ok) throw new Error("Failed to update product on backend");
    const updated = await res.json();

    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index !== -1) {
      products[index] = updated.data;
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
    }
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      }
    });
    if(!res.ok) throw new Error("Failed to delete product");

    let products = this.getProducts();
    products = products.filter(p => p.id !== id);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  /**
   * Upload an image file to the backend. Returns the hosted URL.
   * @param {File} file - A browser File object from an <input type="file">
   * @returns {string} The public URL of the uploaded image
   */
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const res = await fetch(`${API_URL}/upload/product-image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
        // NOTE: Do NOT set Content-Type! Browser sets it with the boundary automatically.
      },
      body: formData
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to upload image');
    }

    const data = await res.json();
    return data.data.url;
  },

  async addCategory(category) {
    const res = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(category)
    });
    if(!res.ok) throw new Error("Failed to add category on backend");
    const created = await res.json();
    
    const categories = this.getCategories();
    categories.push(created.data);
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  },

  async deleteCategory(id) {
    const res = await fetch(`${API_URL}/categories/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    if(!res.ok) throw new Error("Failed to delete category");
    let categories = this.getCategories();
    categories = categories.filter(c => c.id !== id);
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  },

  // --------------- DISCOUNT MUTATIONS ---------------

  async validateCoupon(code) {
    const res = await fetch(`${API_URL}/discounts/validate/${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid coupon');
    return data.data;
  },

  async addDiscount(discount) {
    const res = await fetch(`${API_URL}/discounts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(discount)
    });
    if(!res.ok) { const e = await res.json(); throw new Error(e.error || 'Failed to create discount'); }
    const created = await res.json();
    const discounts = this.getDiscounts();
    discounts.unshift(created.data);
    localStorage.setItem(KEYS.DISCOUNTS, JSON.stringify(discounts));
    return created.data;
  },

  async updateDiscount(id, data) {
    const res = await fetch(`${API_URL}/discounts/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(data)
    });
    if(!res.ok) { const e = await res.json(); throw new Error(e.error || 'Failed to update discount'); }
    const updated = await res.json();
    let discounts = this.getDiscounts();
    const idx = discounts.findIndex(d => d.id === id);
    if (idx !== -1) discounts[idx] = updated.data;
    localStorage.setItem(KEYS.DISCOUNTS, JSON.stringify(discounts));
    return updated.data;
  },

  async deleteDiscount(id) {
    const res = await fetch(`${API_URL}/discounts/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${getAuthToken()}` }
    });
    if(!res.ok) throw new Error('Failed to delete discount');
    let discounts = this.getDiscounts();
    discounts = discounts.filter(d => d.id !== id);
    localStorage.setItem(KEYS.DISCOUNTS, JSON.stringify(discounts));
  }
};
