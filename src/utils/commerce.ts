export interface PricedItem {
  price: number;
  discountPercent: number;
  quantity: number;
  stock: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  discountedSubtotal: number;
  deliveryCharge: number;
  finalTotal: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_CHARGE = 79;

export function getDiscountedUnitPrice(price: number, discountPercent: number): number {
  const safePrice = Math.max(0, Math.round(price));
  const safeDiscount = Math.min(90, Math.max(0, Math.round(discountPercent)));
  return Math.round(safePrice * (1 - safeDiscount / 100));
}

export function clampQuantityToStock(requestedQty: number, stock: number): number {
  if (!Number.isFinite(requestedQty) || stock <= 0) return 0;
  return Math.max(1, Math.min(Math.floor(requestedQty), Math.floor(stock)));
}

export function calculateCartTotals(items: PricedItem[]): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  let discountedSubtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty === 0) continue;
    const unitBase = Math.max(0, Math.round(item.price));
    const unitFinal = getDiscountedUnitPrice(unitBase, item.discountPercent);
    itemCount += qty;
    subtotal += unitBase * qty;
    discountedSubtotal += unitFinal * qty;
  }

  const discountTotal = Math.max(0, subtotal - discountedSubtotal);
  const deliveryCharge =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_CHARGE;
  const finalTotal = discountedSubtotal + deliveryCharge;
  const amountToFreeDelivery =
    discountedSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : Math.max(0, FREE_DELIVERY_THRESHOLD - discountedSubtotal);

  return {
    itemCount,
    subtotal,
    discountTotal,
    discountedSubtotal,
    deliveryCharge,
    finalTotal,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function canCustomerCancelOrder(status: string): boolean {
  return status === 'Pending' || status === 'Confirmed';
}

export interface ShippingInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
}

export function validateShippingInput(input: ShippingInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Full name must be at least 2 characters.';
  }
  if (!input.customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())) {
    errors.customerEmail = 'Enter a valid email address.';
  }
  const digits = (input.customerPhone || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.customerPhone = 'Enter a valid 10-digit phone number.';
  }
  if (!input.shippingAddress || input.shippingAddress.trim().length < 8) {
    errors.shippingAddress = 'Enter a complete street address.';
  }
  if (!input.city || input.city.trim().length < 2) {
    errors.city = 'Enter a valid city.';
  }
  if (!input.state || input.state.trim().length < 2) {
    errors.state = 'Enter a valid state.';
  }
  if (!input.postalCode || !/^[A-Za-z0-9\-\s]{5,10}$/.test(input.postalCode.trim())) {
    errors.postalCode = 'Enter a valid 5–10 character postal code.';
  }
  return errors;
}

export interface FilterableProduct {
  id: number;
  name: string;
  brand: string;
  categorySlug: string;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
  createdAt: string | Date;
}

export interface ProductFilterOptions {
  search?: string;
  category?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  dealsOnly?: boolean;
  newArrivalsOnly?: boolean;
  bestSellersOnly?: boolean;
  sort?: 'popularity' | 'price_asc' | 'price_desc' | 'newest' | 'rating';
}

export function filterAndSortProducts<T extends FilterableProduct>(
  items: T[],
  options: ProductFilterOptions,
): T[] {
  const q = (options.search || '').trim().toLowerCase();
  const filtered = items.filter((p) => {
    const effectivePrice = getDiscountedUnitPrice(p.price, p.discountPercent);
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.categorySlug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (options.category && options.category !== 'all' && p.categorySlug !== options.category) {
      return false;
    }
    if (options.brands && options.brands.length > 0 && !options.brands.includes(p.brand)) {
      return false;
    }
    if (typeof options.minPrice === 'number' && effectivePrice < options.minPrice) {
      return false;
    }
    if (typeof options.maxPrice === 'number' && effectivePrice > options.maxPrice) {
      return false;
    }
    if (typeof options.minRating === 'number' && p.rating < options.minRating) {
      return false;
    }
    if (options.inStockOnly && p.stock <= 0) {
      return false;
    }
    if (options.dealsOnly && !p.isDeal && p.discountPercent <= 0) {
      return false;
    }
    if (options.newArrivalsOnly && !p.isNewArrival) {
      return false;
    }
    if (options.bestSellersOnly && !p.isBestSeller) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sort) {
    case 'price_asc':
      sorted.sort(
        (a, b) =>
          getDiscountedUnitPrice(a.price, a.discountPercent) -
          getDiscountedUnitPrice(b.price, b.discountPercent),
      );
      break;
    case 'price_desc':
      sorted.sort(
        (a, b) =>
          getDiscountedUnitPrice(b.price, b.discountPercent) -
          getDiscountedUnitPrice(a.price, a.discountPercent),
      );
      break;
    case 'newest':
      sorted.sort((a, b) => {
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'popularity':
    default:
      sorted.sort(
        (a, b) =>
          (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) ||
          b.reviewCount - a.reviewCount ||
          b.rating - a.rating,
      );
      break;
  }

  return sorted;
}

export function generateOrderNumber(idHint?: number): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SH-${datePart}-${idHint ? String(idHint).padStart(4, '0') : randomPart}`;
}
