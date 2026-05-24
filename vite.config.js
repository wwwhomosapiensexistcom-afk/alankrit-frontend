import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        shop: resolve(__dirname, 'shop.html'),
        product: resolve(__dirname, 'product.html'),
        cart: resolve(__dirname, 'cart.html'),
        account: resolve(__dirname, 'account.html'),
        contact: resolve(__dirname, 'contact.html'),
        about: resolve(__dirname, 'about.html'),
        notFound: resolve(__dirname, '404.html'),
        orderSuccess: resolve(__dirname, 'order-success.html'),
        adminLogin: resolve(__dirname, 'admin/login.html'),
        adminDashboard: resolve(__dirname, 'admin/dashboard.html'),
        adminGoldRates: resolve(__dirname, 'admin/gold-rates.html'),
        adminProducts: resolve(__dirname, 'admin/products.html'),
        adminCategories: resolve(__dirname, 'admin/categories.html'),
        adminDiscounts: resolve(__dirname, 'admin/discounts.html'),
        adminOrders: resolve(__dirname, 'admin/orders.html'),
        adminContent: resolve(__dirname, 'admin/content.html'),
        adminSettings: resolve(__dirname, 'admin/settings.html'),
      },
    },
  },
});
