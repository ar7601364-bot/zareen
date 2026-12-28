import { useCallback, useEffect, useMemo, useState } from 'react';
import { SEED_COUPONS, SEED_ORDERS, SEED_PRODUCTS } from '../data/seedData';
import {
  FLAT_SHIPPING_USD,
  FREE_SHIPPING_THRESHOLD_USD,
  type CartItem,
  type Coupon,
  type Order,
  type OrderItem,
  type OrderStatus,
  type Product,
  type ShippingAddress,
  type ToastMessage,
  type UserProfile,
} from '../types';

const STORAGE_KEYS = {
  products: 'zareen_products_v1',
  coupons: 'zareen_coupons_v1',
  orders: 'zareen_orders_v1',
  cart: 'zareen_cart_v1',
  wishlist: 'zareen_wishlist_v1',
  user: 'zareen_user_v1',
  appliedCoupon: 'zareen_coupon_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export interface AppliedCouponResult {
  coupon: Coupon | null;
  discountUsd: number;
  error: string | null;
}

export function useStore() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    readStorage<Coupon[]>(STORAGE_KEYS.coupons, SEED_COUPONS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [user, setUser] = useState<UserProfile | null>(() =>
    readStorage<UserProfile | null>(STORAGE_KEYS.user, {
      name: 'Ayesha Rehman',
      email: 'ar7601364@gmail.com',
      role: 'admin',
      defaultAddress: {
        fullName: 'Ayesha Rehman',
        phone: '+1 555 214 8830',
        street: '418 Mercer Avenue, Apt 4B',
        city: 'New York',
        postalCode: '10013',
      },
    })
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.appliedCoupon, null)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.coupons, coupons), [coupons]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.user, user), [user]);
  useEffect(() => writeStorage(STORAGE_KEYS.appliedCoupon, appliedCouponCode), [appliedCouponCode]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Cart actions
  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        showToast('This ensemble is currently out of stock.', 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        const nextQty = Math.min((existing?.quantity ?? 0) + quantity, product.stock);
        if (existing) {
          return prev.map((item) =>
            item.productId === productId ? { ...item, quantity: nextQty } : item
          );
        }
        return [...prev, { productId, quantity: nextQty }];
      });
      showToast(`Added ${product.title} to your bag.`, 'success');
    },
    [products, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number) => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      if (quantity <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const clamped = Math.min(quantity, Math.max(1, product.stock));
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, quantity: clamped } : item
        )
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  // Wishlist actions
  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(product ? `Removed ${product.title} from wishlist.` : 'Removed from wishlist.', 'info');
          return prev.filter((id) => id !== productId);
        }
        showToast(product ? `Saved ${product.title} to wishlist.` : 'Saved to wishlist.', 'success');
        return [productId, ...prev];
      });
    },
    [products, showToast]
  );

  // Derived cart totals
  const cartEntries = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { item, product, lineTotal: product.priceUsd * item.quantity };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, products]);

  const bagCount = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.item.quantity, 0),
    [cartEntries]
  );

  const subtotalUsd = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [cartEntries]
  );

  const evaluateCoupon = useCallback(
    (rawCode: string, subtotal: number): AppliedCouponResult => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { coupon: null, discountUsd: 0, error: 'Enter a coupon code.' };
      }
      const match = coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!match) {
        return { coupon: null, discountUsd: 0, error: `Code "${normalized}" was not found.` };
      }
      if (!match.active) {
        return { coupon: null, discountUsd: 0, error: `Code "${normalized}" is currently inactive.` };
      }
      if (subtotal < match.minOrderUsd) {
        return {
          coupon: null,
          discountUsd: 0,
          error: `Add $${(match.minOrderUsd - subtotal).toFixed(0)} more to use ${normalized}.`,
        };
      }
      const rawDiscount =
        match.type === 'percent' ? (subtotal * match.value) / 100 : match.value;
      const discountUsd = Math.round(Math.min(rawDiscount, subtotal) * 100) / 100;
      return { coupon: match, discountUsd, error: null };
    },
    [coupons]
  );

  const appliedCouponState = useMemo<AppliedCouponResult>(() => {
    if (!appliedCouponCode || subtotalUsd === 0) {
      return { coupon: null, discountUsd: 0, error: null };
    }
    return evaluateCoupon(appliedCouponCode, subtotalUsd);
  }, [appliedCouponCode, subtotalUsd, evaluateCoupon]);

  const discountUsd = appliedCouponState.coupon ? appliedCouponState.discountUsd : 0;
  const discountedSubtotal = Math.max(0, subtotalUsd - discountUsd);
  const shippingUsd =
    subtotalUsd === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD_USD
      ? 0
      : FLAT_SHIPPING_USD;
  const totalUsd = Math.round((discountedSubtotal + shippingUsd) * 100) / 100;

  const applyCoupon = useCallback(
    (code: string): string | null => {
      const result = evaluateCoupon(code, subtotalUsd);
      if (result.error || !result.coupon) {
        return result.error ?? 'Unable to apply coupon.';
      }
      setAppliedCouponCode(result.coupon.code);
      showToast(`Coupon ${result.coupon.code} applied.`, 'success');
      return null;
    },
    [evaluateCoupon, subtotalUsd, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  // Checkout / Order placement
  const placeCodOrder = useCallback(
    (address: ShippingAddress, customerEmail: string): Order | null => {
      if (cartEntries.length === 0) {
        showToast('Your shopping bag is empty.', 'error');
        return null;
      }

      const now = new Date().toISOString();
      const orderSeq = 1001 + orders.length;
      const items: OrderItem[] = cartEntries.map(({ product, item }) => ({
        productId: product.id,
        title: product.title,
        fabric: product.fabric,
        pieceCount: product.pieceCount,
        priceUsd: product.priceUsd,
        quantity: item.quantity,
        imageUrl: product.imageUrl,
        swatchPattern: product.swatchPattern,
      }));

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `ZR-${orderSeq}`,
        userEmail: customerEmail.trim().toLowerCase() || 'guest@zareen.store',
        shippingAddress: { ...address },
        items,
        subtotalUsd,
        discountUsd,
        couponCode: appliedCouponState.coupon?.code,
        shippingUsd,
        totalUsd,
        paymentMethod: 'cod',
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };

      // Deduct inventory atomically
      setProducts((prev) =>
        prev.map((product) => {
          const purchased = items.find((i) => i.productId === product.id);
          if (!purchased) return product;
          return {
            ...product,
            stock: Math.max(0, product.stock - purchased.quantity),
          };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);

      // Save address to profile when signed in
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: address.fullName || prev.name,
              defaultAddress: { ...address },
            }
          : prev
      );

      clearCart();
      showToast(`Order ${newOrder.orderNumber} confirmed.`, 'success');
      return newOrder;
    },
    [
      cartEntries,
      orders.length,
      subtotalUsd,
      discountUsd,
      appliedCouponState.coupon,
      shippingUsd,
      totalUsd,
      clearCart,
      showToast,
    ]
  );

  // Order status update
  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status, updatedAt: new Date().toISOString() }
            : order
        )
      );
      showToast(`Order status updated to ${status}.`, 'success');
    },
    [showToast]
  );

  // Admin Product CRUD
  const saveProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => {
      if (input.id) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === input.id
              ? {
                  ...p,
                  ...input,
                  id: p.id,
                  createdAt: p.createdAt,
                }
              : p
          )
        );
        showToast(`Updated ${input.title}.`, 'success');
      } else {
        const newProduct: Product = {
          ...input,
          id: `zar-${Date.now().toString(36)}`,
          swatchPattern: input.swatchPattern ?? 'obsidian',
          createdAt: new Date().toISOString(),
        };
        setProducts((prev) => [newProduct, ...prev]);
        showToast(`Added ${newProduct.title} to catalog.`, 'success');
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const target = products.find((p) => p.id === productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast(target ? `Removed ${target.title}.` : 'Product removed.', 'info');
    },
    [products, showToast]
  );

  // Admin Coupon CRUD
  const saveCoupon = useCallback(
    (coupon: Omit<Coupon, 'createdAt'>) => {
      const normalizedCode = coupon.code.trim().toUpperCase();
      setCoupons((prev) => {
        const exists = prev.some((c) => c.code.toUpperCase() === normalizedCode);
        if (exists) {
          return prev.map((c) =>
            c.code.toUpperCase() === normalizedCode
              ? { ...c, ...coupon, code: normalizedCode }
              : c
          );
        }
        return [
          { ...coupon, code: normalizedCode, createdAt: new Date().toISOString() },
          ...prev,
        ];
      });
      showToast(`Coupon ${normalizedCode} saved.`, 'success');
    },
    [showToast]
  );

  const toggleCouponActive = useCallback((code: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
    );
  }, []);

  const deleteCoupon = useCallback(
    (code: string) => {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      if (appliedCouponCode === code) {
        setAppliedCouponCode(null);
      }
      showToast(`Coupon ${code} deleted.`, 'info');
    },
    [appliedCouponCode, showToast]
  );

  // Account management
  const signInAccount = useCallback(
    (name: string, email: string, role: UserProfile['role'] = 'customer') => {
      setUser((prev) => ({
        name: name.trim() || 'Guest Customer',
        email: email.trim().toLowerCase(),
        role,
        defaultAddress: prev?.email === email.trim().toLowerCase() ? prev.defaultAddress : undefined,
      }));
      showToast(`Signed in as ${name.trim() || email}.`, 'success');
    },
    [showToast]
  );

  const signOutAccount = useCallback(() => {
    setUser(null);
    showToast('Signed out.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (name: string, defaultAddress: ShippingAddress) => {
      setUser((prev) =>
        prev
          ? { ...prev, name: name.trim() || prev.name, defaultAddress: { ...defaultAddress } }
          : null
      );
      showToast('Profile details saved.', 'success');
    },
    [showToast]
  );

  return {
    products,
    coupons,
    orders,
    cart,
    cartEntries,
    bagCount,
    subtotalUsd,
    discountUsd,
    shippingUsd,
    totalUsd,
    appliedCouponState,
    wishlist,
    user,
    toasts,
    showToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    placeCodOrder,
    updateOrderStatus,
    saveProduct,
    deleteProduct,
    saveCoupon,
    toggleCouponActive,
    deleteCoupon,
    signInAccount,
    signOutAccount,
    updateProfile,
  };
}
