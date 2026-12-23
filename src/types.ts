export type CategoryId = string;

export type ImageKey =
  | 'hero'
  | 'fruits'
  | 'vegetables'
  | 'dairy_bakery'
  | 'grains_snacks'
  | 'beverages_home';

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  imageKey: ImageKey;
  focus?: string;
  zoom?: number;
  accentBg: string;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  brand: string;
  price: number;
  mrp: number;
  unit: string;
  rating: number;
  reviews: number;
  stock: number;
  imageKey: ImageKey;
  imageUrl?: string;
  focus?: string;
  zoom?: number;
  tint?: string;
  tag?: string;
  origin: string;
  shelfLife: string;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'customer' | 'admin';
  joinedAt: string;
  addresses: Address[];
}

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Packed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'UPI';

export interface OrderItem {
  productId: string;
  name: string;
  unit: string;
  price: number;
  mrp: number;
  quantity: number;
  imageKey: ImageKey;
  focus?: string;
  zoom?: number;
  imageUrl?: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  items: OrderItem[];
  address: Address;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending on Delivery' | 'Simulated Paid' | 'Refunded';
  upiId?: string;
  couponCode?: string;
  subtotal: number;
  mrpTotal: number;
  productDiscount: number;
  couponDiscount: number;
  deliveryFee: number;
  gst: number;
  total: number;
  status: OrderStatus;
  timeline: { status: OrderStatus; timestamp: string; note: string }[];
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'flat' | 'free_delivery';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'warning';
}
