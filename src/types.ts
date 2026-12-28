export type ProductCategory =
  | 'Women Unstitched'
  | 'Formal & Festive'
  | 'Shawls & Dupattas'
  | 'Men Unstitched';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type CouponType = 'percent' | 'fixed';

export type ActiveView = 'home' | 'product' | 'account' | 'admin';

export type AccountTab = 'orders' | 'wishlist' | 'profile';

export interface Product {
  id: string;
  title: string;
  category: ProductCategory;
  fabric: string;
  pieceCount: string;
  yardage: string;
  colorway: string;
  priceUsd: number;
  compareAtPriceUsd?: number;
  stock: number;
  featured: boolean;
  description: string;
  careNote: string;
  imageUrl?: string;
  swatchPattern?: 'obsidian' | 'champagne' | 'emerald' | 'oxblood' | 'charcoal' | 'indigo';
  createdAt: string;
}

export interface Coupon {
  code: string;
  type: CouponType;
  value: number;
  minOrderUsd: number;
  active: boolean;
  description: string;
  createdAt: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  fabric: string;
  pieceCount: string;
  priceUsd: number;
  quantity: number;
  imageUrl?: string;
  swatchPattern?: Product['swatchPattern'];
}

export interface Order {
  id: string;
  orderNumber: string;
  userEmail: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotalUsd: number;
  discountUsd: number;
  couponCode?: string;
  shippingUsd: number;
  totalUsd: number;
  paymentMethod: 'cod';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: 'customer' | 'admin';
  defaultAddress?: ShippingAddress;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

export const FREE_SHIPPING_THRESHOLD_USD = 150;
export const FLAT_SHIPPING_USD = 12;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending Confirmation',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};
