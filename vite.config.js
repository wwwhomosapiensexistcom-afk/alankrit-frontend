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
        makeToOrder: resolve(__dirname, 'make-to-order.html'),
        sizeGuide: resolve(__dirname, 'size-guide.html'),
        careGuide: resolve(__dirname, 'care-guide.html'),
        adminIndex: resolve(__dirname, 'admin/index.html'),
        adminLogin: resolve(__dirname, 'admin/login.html'),
        adminDashboard: resolve(__dirname, 'admin/dashboard.html'),
        adminGoldRates: resolve(__dirname, 'admin/gold-rates.html'),
        adminProducts: resolve(__dirname, 'admin/products.html'),
        adminCategories: resolve(__dirname, 'admin/categories.html'),
        adminDiscounts: resolve(__dirname, 'admin/discounts.html'),
        adminOrders: resolve(__dirname, 'admin/orders.html'),
        adminContent: resolve(__dirname, 'admin/content.html'),
        adminSettings: resolve(__dirname, 'admin/settings.html'),
        adminHeroes: resolve(__dirname, 'admin/heroes.html'),
        adminCustomOrders: resolve(__dirname, 'admin/custom-orders.html'),
      },
    },
  },
});
