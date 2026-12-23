import React, {createContext, useContext, useEffect, useMemo, useState, useCallback} from 'react';
import {
  Address,
  CartItem,
  Category,
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ToastMessage,
  User,
} from '../types';
import {SEED_CATEGORIES} from '../data/categories';
import {SEED_PRODUCTS} from '../data/products';
import {SEED_USERS} from '../data/seedUsers';
import {SEED_ORDERS} from '../data/seedOrders';
import {AVAILABLE_COUPONS} from '../data/coupons';
import {generateId} from '../utils/format';

const STORAGE_KEYS = {
  products: 'fb_products_v1',
  categories: 'fb_categories_v1',
  users: 'fb_users_v1',
  currentUserId: 'fb_current_user_v1',
  cart: 'fb_cart_v1',
  wishlist: 'fb_wishlist_v1',
  orders: 'fb_orders_v1',
  appliedCoupon: 'fb_coupon_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) {
      return fallback;
    }
    if (parsed === null && fallback !== null) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore quota or private-mode errors
  }
}

export interface CartTotals {
  itemCount: number;
  mrpTotal: number;
  subtotal: number;
  productDiscount: number;
  couponDiscount: number;
  deliveryFee: number;
  gst: number;
  total: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  users: User[];
  currentUser: User | null;
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  appliedCoupon: Coupon | null;
  coupons: Coupon[];
  cartTotals: CartTotals;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Cart actions
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Wishlist actions
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  moveWishlistToCart: (productId: string) => void;

  // Auth & profile actions (simulated via LocalStorage)
  login: (email: string, password: string) => { ok: boolean; message: string; user?: User };
  signup: (name: string, email: string, phone: string, password: string) => { ok: boolean; message: string; user?: User };
  quickDemoLogin: (role: 'customer' | 'admin') => User;
  logout: () => void;
  updateProfile: (updates: { name: string; phone: string }) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (address: Address) => void;
  deleteAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;

  // Order actions
  placeOrder: (params: {
    address: Address;
    deliverySlot: string;
    paymentMethod: PaymentMethod;
    upiId?: string;
  }) => Order | null;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  cancelOrder: (orderId: string) => void;
  reorder: (orderId: string) => void;

  // Admin CRUD
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  adjustStock: (productId: string, delta: number) => void;
  addCategory: (category: Omit<Category, 'id'> & { id?: string }) => { ok: boolean; message: string };
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => { ok: boolean; message: string };
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;
export const GST_RATE = 0.05;

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage<Category[]>(STORAGE_KEYS.categories, SEED_CATEGORIES)
  );
  const [users, setUsers] = useState<User[]>(() =>
    readStorage<User[]>(STORAGE_KEYS.users, SEED_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.currentUserId, null)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, ['fr-01', 'dr-01', 'bk-01'])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.appliedCoupon, null)
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.categories, categories), [categories]);
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users]);
  useEffect(() => writeStorage(STORAGE_KEYS.currentUserId, currentUserId), [currentUserId]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.appliedCoupon, appliedCouponCode), [appliedCouponCode]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('tst');
    setToasts((prev) => [...prev.slice(-3), {id, message, type}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) ?? null,
    [users, currentUserId]
  );

  const appliedCoupon = useMemo(
    () => AVAILABLE_COUPONS.find((c) => c.code === appliedCouponCode) ?? null,
    [appliedCouponCode]
  );

  const cartTotals = useMemo<CartTotals>(() => {
    let itemCount = 0;
    let mrpTotal = 0;
    let subtotal = 0;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      itemCount += item.quantity;
      mrpTotal += product.mrp * item.quantity;
      subtotal += product.price * item.quantity;
    }

    const productDiscount = Math.max(0, mrpTotal - subtotal);

    let couponDiscount = 0;
    let baseDelivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;

    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      if (appliedCoupon.type === 'percent') {
        const raw = Math.round((subtotal * appliedCoupon.value) / 100);
        couponDiscount = appliedCoupon.maxDiscount ? Math.min(raw, appliedCoupon.maxDiscount) : raw;
      } else if (appliedCoupon.type === 'flat') {
        couponDiscount = Math.min(appliedCoupon.value, subtotal);
      } else if (appliedCoupon.type === 'free_delivery') {
        baseDelivery = 0;
      }
    }

    const taxableAmount = Math.max(0, subtotal - couponDiscount);
    const gst = subtotal > 0 ? Math.round(taxableAmount * GST_RATE) : 0;
    const total = Math.max(0, taxableAmount + baseDelivery + gst);
    const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

    return {
      itemCount,
      mrpTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      deliveryFee: baseDelivery,
      gst,
      total,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      amountToFreeDelivery,
    };
  }, [cart, products, appliedCoupon]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, openDrawer = false) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }

      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        const currentQty = existing?.quantity ?? 0;
        const nextQty = Math.min(product.stock, currentQty + quantity);
        if (nextQty === currentQty) {
          showToast(`Maximum available stock (${product.stock}) reached for ${product.name}.`, 'warning');
          return prev;
        }
        if (existing) {
          return prev.map((i) => (i.productId === productId ? {...i, quantity: nextQty} : i));
        }
        return [...prev, {productId, quantity: nextQty}];
      });

      showToast(`Added ${product.name} to cart`, 'success');
      if (openDrawer) setIsCartOpen(true);
    },
    [products, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      if (product && quantity > product.stock) {
        showToast(`Only ${product.stock} left in stock for ${product.name}.`, 'warning');
        setCart((prev) =>
          prev.map((i) => (i.productId === productId ? {...i, quantity: product.stock} : i))
        );
        return;
      }
      setCart((prev) => prev.map((i) => (i.productId === productId ? {...i, quantity} : i)));
    },
    [products, showToast]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      if (product) showToast(`Removed ${product.name} from cart`, 'info');
    },
    [products, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const applyCoupon = useCallback(
    (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return {ok: false, message: 'Please enter a coupon code.'};
      const found = AVAILABLE_COUPONS.find((c) => c.code === code);
      if (!found) return {ok: false, message: `Coupon "${code}" is invalid or expired.`};
      if (cartTotals.subtotal < found.minOrder) {
        return {
          ok: false,
          message: `Add ₹${found.minOrder - cartTotals.subtotal} more to use ${found.code}.`,
        };
      }
      setAppliedCouponCode(found.code);
      showToast(`Coupon ${found.code} applied!`, 'success');
      return {ok: true, message: `${found.code} applied successfully.`};
    },
    [cartTotals.subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    showToast('Coupon removed', 'info');
  }, [showToast]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (product) showToast(`Removed ${product.name} from wishlist`, 'info');
          return prev.filter((id) => id !== productId);
        }
        if (product) showToast(`Saved ${product.name} to wishlist`, 'success');
        return [productId, ...prev];
      });
    },
    [products, showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const moveWishlistToCart = useCallback(
    (productId: string) => {
      addToCart(productId, 1, false);
      setWishlist((prev) => prev.filter((id) => id !== productId));
    },
    [addToCart]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return {ok: false, message: 'No account found for that email. Try demo login or sign up.'};
      }
      if (found.password !== password) {
        return {ok: false, message: 'Incorrect password. Please try again.'};
      }
      setCurrentUserId(found.id);
      showToast(`Welcome back, ${found.name.split(' ')[0]}!`, 'success');
      return {ok: true, message: 'Signed in successfully.', user: found};
    },
    [users, showToast]
  );

  const signup = useCallback(
    (name: string, email: string, phone: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return {ok: false, message: 'An account with this email already exists.'};
      }
      const newUser: User = {
        id: generateId('usr'),
        name: name.trim(),
        email: normalized,
        phone: phone.trim(),
        password,
        role: 'customer',
        joinedAt: new Date().toISOString(),
        addresses: [],
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      showToast(`Account created! Welcome, ${newUser.name.split(' ')[0]}.`, 'success');
      return {ok: true, message: 'Account created.', user: newUser};
    },
    [users, showToast]
  );

  const quickDemoLogin = useCallback(
    (role: 'customer' | 'admin') => {
      const target = users.find((u) => u.role === role) ?? SEED_USERS[role === 'admin' ? 1 : 0];
      setCurrentUserId(target.id);
      showToast(`Signed in as demo ${role}: ${target.name}`, 'success');
      return target;
    },
    [users, showToast]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    showToast('Signed out of FreshBasket', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates: { name: string; phone: string }) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUserId ? {...u, name: updates.name, phone: updates.phone} : u))
      );
      showToast('Profile updated successfully', 'success');
    },
    [currentUserId, showToast]
  );

  const addAddress = useCallback(
    (address: Omit<Address, 'id'>) => {
      if (!currentUserId) return;
      const newAddr: Address = {...address, id: generateId('addr')};
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          const makeDefault = newAddr.isDefault || u.addresses.length === 0;
          const existing = makeDefault ? u.addresses.map((a) => ({...a, isDefault: false})) : u.addresses;
          return {...u, addresses: [...existing, {...newAddr, isDefault: makeDefault}]};
        })
      );
      showToast('Delivery address saved', 'success');
    },
    [currentUserId, showToast]
  );

  const updateAddress = useCallback(
    (address: Address) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          return {
            ...u,
            addresses: u.addresses.map((a) => {
              if (a.id === address.id) return address;
              return address.isDefault ? {...a, isDefault: false} : a;
            }),
          };
        })
      );
      showToast('Address updated', 'success');
    },
    [currentUserId, showToast]
  );

  const deleteAddress = useCallback(
    (addressId: string) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          const remaining = u.addresses.filter((a) => a.id !== addressId);
          if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
            remaining[0] = {...remaining[0], isDefault: true};
          }
          return {...u, addresses: remaining};
        })
      );
      showToast('Address removed', 'info');
    },
    [currentUserId, showToast]
  );

  const setDefaultAddress = useCallback(
    (addressId: string) => {
      if (!currentUserId) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== currentUserId) return u;
          return {
            ...u,
            addresses: u.addresses.map((a) => ({...a, isDefault: a.id === addressId})),
          };
        })
      );
      showToast('Default delivery address updated', 'success');
    },
    [currentUserId, showToast]
  );

  const placeOrder = useCallback(
    ({
      address,
      deliverySlot,
      paymentMethod,
      upiId,
    }: {
      address: Address;
      deliverySlot: string;
      paymentMethod: PaymentMethod;
      upiId?: string;
    }) => {
      if (cart.length === 0) return null;

      const orderItems = cart
        .map((item) => {
          const p = products.find((prod) => prod.id === item.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            unit: p.unit,
            price: p.price,
            mrp: p.mrp,
            quantity: item.quantity,
            imageKey: p.imageKey,
            focus: p.focus,
            zoom: p.zoom,
            imageUrl: p.imageUrl,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (orderItems.length === 0) return null;

      const timestamp = new Date().toISOString();
      const orderNumber = 1047 + orders.length;
      const newOrder: Order = {
        id: `FB-2026-${orderNumber}`,
        userId: currentUser?.id ?? 'guest',
        customerName: address.fullName || currentUser?.name || 'Guest Customer',
        customerEmail: currentUser?.email ?? 'guest@freshbasket.in',
        createdAt: timestamp,
        items: orderItems,
        address,
        deliverySlot,
        paymentMethod,
        paymentStatus: paymentMethod === 'UPI' ? 'Simulated Paid' : 'Pending on Delivery',
        upiId: paymentMethod === 'UPI' ? upiId : undefined,
        couponCode: appliedCoupon && cartTotals.subtotal >= appliedCoupon.minOrder ? appliedCoupon.code : undefined,
        subtotal: cartTotals.subtotal,
        mrpTotal: cartTotals.mrpTotal,
        productDiscount: cartTotals.productDiscount,
        couponDiscount: cartTotals.couponDiscount,
        deliveryFee: cartTotals.deliveryFee,
        gst: cartTotals.gst,
        total: cartTotals.total,
        status: 'Order Placed',
        timeline: [
          {
            status: 'Order Placed',
            timestamp,
            note:
              paymentMethod === 'UPI'
                ? `Simulated UPI payment confirmed (${upiId || 'demo@upi'}).`
                : 'Order confirmed with Cash on Delivery.',
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Decrement stock automatically
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = orderItems.find((item) => item.productId === p.id);
          if (!ordered) return p;
          return {...p, stock: Math.max(0, p.stock - ordered.quantity)};
        })
      );

      setCart([]);
      setAppliedCouponCode(null);
      showToast(`Order ${newOrder.id} placed successfully!`, 'success');
      return newOrder;
    },
    [cart, products, orders.length, currentUser, appliedCoupon, cartTotals, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;
          const timestamp = new Date().toISOString();
          const defaultNotes: Record<OrderStatus, string> = {
            'Order Placed': 'Order placed and awaiting store confirmation.',
            Confirmed: 'Order accepted by FreshBasket fulfillment store.',
            Packed: 'Hand-picked items packed cleanly in insulated crates.',
            'Out for Delivery': 'Delivery partner is en route to your doorstep.',
            Delivered: 'Order delivered safely to customer.',
            Cancelled: 'Order cancelled.',
          };
          return {
            ...order,
            status,
            paymentStatus:
              status === 'Cancelled' && order.paymentStatus === 'Simulated Paid'
                ? 'Refunded'
                : order.paymentStatus,
            timeline: [
              ...order.timeline,
              {status, timestamp, note: note ?? defaultNotes[status]},
            ],
          };
        })
      );
      showToast(`Order ${orderId} updated to ${status}`, 'success');
    },
    [showToast]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      updateOrderStatus(orderId, 'Cancelled', 'Cancelled by customer before dispatch.');
    },
    [updateOrderStatus]
  );

  const reorder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;
      let addedCount = 0;
      setCart((prev) => {
        const next = [...prev];
        for (const item of order.items) {
          const prod = products.find((p) => p.id === item.productId);
          if (!prod || prod.stock <= 0) continue;
          const existingIdx = next.findIndex((i) => i.productId === prod.id);
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: Math.min(prod.stock, next[existingIdx].quantity + item.quantity),
            };
          } else {
            next.push({productId: prod.id, quantity: Math.min(prod.stock, item.quantity)});
          }
          addedCount += 1;
        }
        return next;
      });
      if (addedCount > 0) {
        showToast(`Added ${addedCount} item${addedCount > 1 ? 's' : ''} back to cart`, 'success');
        setIsCartOpen(true);
      } else {
        showToast('Items from this order are currently unavailable.', 'warning');
      }
    },
    [orders, products, showToast]
  );

  // Admin CRUD
  const addProduct = useCallback(
    (data: Omit<Product, 'id'>) => {
      const newProduct: Product = {...data, id: generateId('prd')};
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Added "${newProduct.name}" to catalog`, 'success');
      return newProduct;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (updated: Product) => {
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      showToast(`Updated "${updated.name}"`, 'success');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const prod = products.find((p) => p.id === productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      if (prod) showToast(`Deleted "${prod.name}"`, 'info');
    },
    [products, showToast]
  );

  const adjustStock = useCallback(
    (productId: string, delta: number) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? {...p, stock: Math.max(0, p.stock + delta)} : p))
      );
      showToast(delta > 0 ? `Restocked +${delta} units` : `Updated stock by ${delta}`, 'success');
    },
    [showToast]
  );

  const addCategory = useCallback(
    (cat: Omit<Category, 'id'> & { id?: string }) => {
      const slug = (cat.id || cat.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      if (!slug) return {ok: false, message: 'Category name is required.'};
      if (categories.some((c) => c.id === slug)) {
        return {ok: false, message: 'A category with this name already exists.'};
      }
      setCategories((prev) => [...prev, {...cat, id: slug}]);
      showToast(`Category "${cat.name}" created`, 'success');
      return {ok: true, message: 'Category created.'};
    },
    [categories, showToast]
  );

  const updateCategory = useCallback(
    (updated: Category) => {
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      showToast(`Updated category "${updated.name}"`, 'success');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      const count = products.filter((p) => p.category === categoryId).length;
      if (count > 0) {
        return {
          ok: false,
          message: `Cannot delete: ${count} product${count > 1 ? 's' : ''} belong to this category.`,
        };
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      showToast('Category deleted', 'info');
      return {ok: true, message: 'Category deleted.'};
    },
    [products, showToast]
  );

  const resetDemoData = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setCategories(SEED_CATEGORIES);
    setUsers(SEED_USERS);
    setOrders(SEED_ORDERS);
    setCart([]);
    setWishlist(['fr-01', 'dr-01', 'bk-01']);
    setAppliedCouponCode(null);
    showToast('FreshBasket demo data restored to defaults', 'info');
  }, [showToast]);

  const value: StoreContextValue = {
    products,
    categories,
    users,
    currentUser,
    cart,
    wishlist,
    orders,
    appliedCoupon,
    coupons: AVAILABLE_COUPONS,
    cartTotals,
    isCartOpen,
    setIsCartOpen,
    toasts,
    showToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    toggleWishlist,
    isWishlisted,
    moveWishlistToCart,
    login,
    signup,
    quickDemoLogin,
    logout,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    placeOrder,
    updateOrderStatus,
    cancelOrder,
    reorder,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    addCategory,
    updateCategory,
    deleteCategory,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
