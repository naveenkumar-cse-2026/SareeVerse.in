import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { calculateCourierCharges, getPrimaryImage } from '../lib/format';
import type { CartItem, Product } from '../types/database';
import { useStore } from './StoreContext';

const CART_STORAGE_KEY = 'sareeverse_cart_v1';
const WISHLIST_STORAGE_KEY = 'sareeverse_wishlist_v1';

export interface FlyingAnimation {
  id: number;
  imageUrl: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export interface QuickOrderInfo {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  wishlistIds: string[];
  totalQuantity: number;
  subtotal: number;
  courierCharges: number;
  grandTotal: number;
  cartIconRef: React.RefObject<HTMLAnchorElement | null>;
  cartBump: boolean;
  flyingAnimations: FlyingAnimation[];
  toasts: ToastMessage[];
  quickOrder: QuickOrderInfo | null;
  dismissQuickOrder: () => void;
  addToCart: (product: Product, quantity?: number, sourceEl?: HTMLElement | null) => boolean;
  buyNow: (product: Product, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (text: string, type?: 'success' | 'error') => void;
  dismissToast: (id: number) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { settings, products } = useStore();
  const cartIconRef = useRef<HTMLAnchorElement | null>(null);
  const [cartBump, setCartBump] = useState(false);
  const [flyingAnimations, setFlyingAnimations] = useState<FlyingAnimation[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [quickOrder, setQuickOrder] = useState<QuickOrderInfo | null>(null);

  const dismissQuickOrder = useCallback(() => {
    setQuickOrder(null);
  }, []);

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Persist cart & wishlist
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  // Keep cart item prices & availability synced with live catalog
  useEffect(() => {
    if (products.length === 0) return;
    setItems((prev) =>
      prev
        .map((item) => {
          const fresh = products.find((p) => p.id === item.product.id);
          if (!fresh) return item;
          return {
            product: fresh,
            quantity: Math.min(item.quantity, Math.max(1, fresh.stock_quantity)),
          };
        })
        .filter((item) => item.product.is_available && item.product.stock_quantity > 0)
    );
  }, [products]);

  const showToast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerFlyAnimation = useCallback(
    (product: Product, sourceEl?: HTMLElement | null) => {
      const targetRect = cartIconRef.current?.getBoundingClientRect();
      const sourceRect = sourceEl?.getBoundingClientRect();

      if (sourceRect && targetRect) {
        const animId = Date.now() + Math.random();
        const anim: FlyingAnimation = {
          id: animId,
          imageUrl: getPrimaryImage(product),
          startX: sourceRect.left + sourceRect.width / 2,
          startY: sourceRect.top + sourceRect.height / 2,
          endX: targetRect.left + targetRect.width / 2,
          endY: targetRect.top + targetRect.height / 2,
        };
        setFlyingAnimations((prev) => [...prev, anim]);
        window.setTimeout(() => {
          setFlyingAnimations((prev) => prev.filter((a) => a.id !== animId));
        }, 780);
      }

      setCartBump(true);
      window.setTimeout(() => setCartBump(false), 680);
    },
    []
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, sourceEl?: HTMLElement | null): boolean => {
      if (!product.is_available || product.stock_quantity <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return false;
      }

      const existing = items.find((i) => i.product.id === product.id);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > product.stock_quantity) {
        showToast(
          `Only ${product.stock_quantity} piece(s) available for ${product.name}.`,
          'error'
        );
        return false;
      }

      setItems((prev) => {
        const found = prev.find((i) => i.product.id === product.id);
        if (found) {
          return prev.map((i) =>
            i.product.id === product.id ? { ...i, product, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { product, quantity }];
      });

      triggerFlyAnimation(product, sourceEl);
      setQuickOrder({ product, quantity });
      showToast(`Added "${product.name}" to your SareeVerse bag.`, 'success');
      return true;
    },
    [items, showToast, triggerFlyAnimation]
  );

  // Direct Buy Now: preserves existing cart items without duplicating the product
  const buyNow = useCallback(
    (product: Product, quantity = 1): boolean => {
      if (!product.is_available || product.stock_quantity <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return false;
      }

      const clampedQty = Math.min(Math.max(1, quantity), product.stock_quantity);
      setItems((prev) => {
        const found = prev.find((i) => i.product.id === product.id);
        if (found) {
          return prev.map((i) =>
            i.product.id === product.id
              ? { ...i, product, quantity: Math.max(i.quantity, clampedQty) }
              : i
          );
        }
        return [...prev, { product, quantity: clampedQty }];
      });
      setQuickOrder(null);
      return true;
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.product.id !== productId));
        return;
      }
      setItems((prev) =>
        prev.map((i) => {
          if (i.product.id !== productId) return i;
          const clamped = Math.min(quantity, i.product.stock_quantity);
          if (quantity > i.product.stock_quantity) {
            showToast(`Maximum available stock is ${i.product.stock_quantity}.`, 'error');
          }
          return { ...i, quantity: clamped };
        })
      );
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      showToast('Removed saree from your bag.', 'success');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists ? 'Removed from your wishlist.' : 'Saved to your SareeVerse wishlist.',
          'success'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const courierCharges = useMemo(
    () => calculateCourierCharges(subtotal, settings),
    [subtotal, settings]
  );

  const grandTotal = subtotal + courierCharges;

  return (
    <CartContext.Provider
      value={{
        items,
        wishlistIds,
        totalQuantity,
        subtotal,
        courierCharges,
        grandTotal,
        cartIconRef,
        cartBump,
        flyingAnimations,
        toasts,
        quickOrder,
        dismissQuickOrder,
        addToCart,
        buyNow,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
