import { Store } from './store.js';

export const GoldEngine = {
  /**
   * Auto-discovers applicable sitewide/category discounts for a product.
   * Returns the best single discount to apply (largest saving wins).
   * Coupon discounts are handled separately in the cart.
   */
  getBestAutoDiscount(product) {
    const discounts = Store.getDiscounts();
    const now = new Date();

    const applicable = discounts.filter(d => {
      if (!d.isActive) return false;
      if (d.expiresAt && new Date(d.expiresAt) < now) return false;
      if (d.type === 'SITEWIDE') return true;
      if (d.type === 'CATEGORY' && d.categoryId && d.categoryId === product.categoryId) return true;
      return false;
    });

    if (applicable.length === 0) return null;

    // Pick the most valuable discount
    return applicable.reduce((best, d) => {
      const dVal = d.discountKind === 'PERCENT' ? d.value : d.value;
      const bVal = best.discountKind === 'PERCENT' ? best.value : best.value;
      return dVal > bVal ? d : best;
    }, applicable[0]);
  },

  calculatePrice(product, extraDiscount = 0) {
    const rates = Store.getGoldRates();
    let currentRate = 0;
    // Determine which rate to use dynamically based on product gold purity
    const type = (product.goldType || '9k').toLowerCase();
    if (type === '9k') {
      currentRate = parseFloat(rates.rate9k) || 2737;
    } else if (type === '14k') {
      currentRate = parseFloat(rates.rate14k) || 4258;
    } else if (type === '18k') {
      currentRate = parseFloat(rates.rate18k) || 5475;
    } else if (type === '24k') {
      currentRate = parseFloat(rates.rate24k) || 7300;
    } else {
      currentRate = parseFloat(rates.rate9k) || 2737;
    }

    const weight = parseFloat(product.weightGrams);
    let makingCharge = parseFloat(product.makingCharge) || 0;

    // Dynamic 9K Tier check
    if (product.goldType === '9k' && product.tier9k) {
      const tiers = Store.getTiers9k();
      if (tiers[product.tier9k] !== undefined) {
        makingCharge = parseFloat(tiers[product.tier9k]);
      }
    }
    
    const baseGoldCost = currentRate * weight;
    const totalMakingCharge = makingCharge * weight;
    const subtotal = baseGoldCost + totalMakingCharge;

    // Auto discount (sitewide or category)
    const autoDiscount = this.getBestAutoDiscount(product);
    let autoDiscountAmount = 0;
    if (autoDiscount) {
      if (autoDiscount.discountKind === 'PERCENT') {
        autoDiscountAmount = subtotal * (autoDiscount.value / 100);
      } else {
        autoDiscountAmount = autoDiscount.value;
      }
    }

    const totalDiscount = autoDiscountAmount + extraDiscount;
    const preGstTotal = Math.max(0, subtotal - totalDiscount);
    const gstAmount = preGstTotal * 0.03;
    let finalPrice = preGstTotal + gstAmount;

    // Charm pricing: always round up to next hundred and end in 99
    finalPrice = Math.ceil(finalPrice / 100) * 100 - 1;

    return {
      rateUsed: currentRate,
      goldCost: baseGoldCost,
      makingCharge: totalMakingCharge,
      autoDiscount: autoDiscount,
      autoDiscountAmount: autoDiscountAmount,
      extraDiscount: extraDiscount,
      gst: gstAmount,
      finalPrice: finalPrice
    };
  },

  formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }
};
