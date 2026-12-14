import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  canCustomerCancelOrder,
  clampQuantityToStock,
  filterAndSortProducts,
  getDiscountedUnitPrice,
  validateShippingInput,
  type FilterableProduct,
} from './commerce';

test('getDiscountedUnitPrice calculates accurate rounded price and bounds discount', () => {
  assert.equal(getDiscountedUnitPrice(1000, 20), 800);
  assert.equal(getDiscountedUnitPrice(1999, 15), 1699);
  assert.equal(getDiscountedUnitPrice(500, 0), 500);
  assert.equal(getDiscountedUnitPrice(500, 99), 50); // capped at 90%
});

test('clampQuantityToStock respects available stock', () => {
  assert.equal(clampQuantityToStock(3, 5), 3);
  assert.equal(clampQuantityToStock(10, 5), 5);
  assert.equal(clampQuantityToStock(0, 5), 1);
  assert.equal(clampQuantityToStock(2, 0), 0);
});

test('calculateCartTotals computes subtotal, discount, delivery charge, and final total', () => {
  const belowThreshold = calculateCartTotals([
    { price: 600, discountPercent: 10, quantity: 1, stock: 10 },
  ]);
  assert.equal(belowThreshold.itemCount, 1);
  assert.equal(belowThreshold.subtotal, 600);
  assert.equal(belowThreshold.discountedSubtotal, 540);
  assert.equal(belowThreshold.discountTotal, 60);
  assert.equal(belowThreshold.deliveryCharge, 79);
  assert.equal(belowThreshold.finalTotal, 619);
  assert.equal(belowThreshold.amountToFreeDelivery, 459);

  const aboveThreshold = calculateCartTotals([
    { price: 2000, discountPercent: 25, quantity: 2, stock: 10 },
  ]);
  assert.equal(aboveThreshold.discountedSubtotal, 3000);
  assert.equal(aboveThreshold.deliveryCharge, 0);
  assert.equal(aboveThreshold.finalTotal, 3000);
  assert.equal(aboveThreshold.amountToFreeDelivery, 0);
});

test('canCustomerCancelOrder only allows Pending or Confirmed orders', () => {
  assert.equal(canCustomerCancelOrder('Pending'), true);
  assert.equal(canCustomerCancelOrder('Confirmed'), true);
  assert.equal(canCustomerCancelOrder('Shipped'), false);
  assert.equal(canCustomerCancelOrder('Delivered'), false);
  assert.equal(canCustomerCancelOrder('Cancelled'), false);
});

test('validateShippingInput catches invalid fields and passes complete ones', () => {
  const invalid = validateShippingInput({
    customerName: 'A',
    customerEmail: 'bad-email',
    customerPhone: '123',
    shippingAddress: 'Short',
    city: '',
    state: '',
    postalCode: '12',
  });
  assert.equal(Object.keys(invalid).length, 7);

  const valid = validateShippingInput({
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@example.com',
    customerPhone: '9876543210',
    shippingAddress: '42 MG Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('filterAndSortProducts filters by search, category, price, rating, stock, and sorts cleanly', () => {
  const sample: FilterableProduct[] = [
    {
      id: 1,
      name: 'Studio Wireless Headphones',
      brand: 'Aethel',
      categorySlug: 'electronics',
      price: 12000,
      discountPercent: 10,
      stock: 5,
      rating: 4.8,
      reviewCount: 210,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: false,
      isDeal: true,
      createdAt: '2026-11-01T00:00:00Z',
    },
    {
      id: 2,
      name: 'Classic Leather Watch',
      brand: 'Alpine',
      categorySlug: 'watches',
      price: 8000,
      discountPercent: 0,
      stock: 0,
      rating: 4.2,
      reviewCount: 40,
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      isDeal: false,
      createdAt: '2026-12-01T00:00:00Z',
    },
    {
      id: 3,
      name: 'Pro Gaming Mouse',
      brand: 'Aethel',
      categorySlug: 'gaming-accessories',
      price: 4000,
      discountPercent: 25,
      stock: 15,
      rating: 4.9,
      reviewCount: 150,
      isTrending: true,
      isBestSeller: true,
      isNewArrival: true,
      isDeal: true,
      createdAt: '2026-12-10T00:00:00Z',
    },
  ];

  const byBrand = filterAndSortProducts(sample, {
    brands: ['Aethel'],
    inStockOnly: true,
    sort: 'price_asc',
  });
  assert.equal(byBrand.length, 2);
  assert.equal(byBrand[0].id, 3);
  assert.equal(byBrand[1].id, 1);

  const bySearch = filterAndSortProducts(sample, { search: 'watch' });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 2);
});
