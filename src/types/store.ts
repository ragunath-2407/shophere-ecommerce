export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  iconName: string;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  description: string;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  brand: string;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  specs: Record<string, string>;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
  createdAt: string;
}

export interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

export interface ProductReview {
  id: number;
  productId: number;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface CartItemData {
  productId: number;
  name: string;
  slug: string;
  brand: string;
  price: number;
  discountPercent: number;
  stock: number;
  imageUrl: string;
  quantity: number;
}

export interface WishlistItemData {
  productId: number;
  name: string;
  slug: string;
  brand: string;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  imageUrl: string;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  role: 'customer' | 'admin' | string;
  isActive: boolean;
}

export interface OrderItemData {
  id?: number;
  productId: number;
  productName: string;
  productImage: string;
  unitPrice: number;
  discountPercent: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderData {
  id: number;
  orderNumber: string;
  profileId: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: string;
  paymentStatus: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  subtotal: number;
  discountTotal: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItemData[];
}

export interface AdminStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  pendingOrders: number;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: string;
    paymentMethod: string;
    createdAt: string;
  }>;
}
