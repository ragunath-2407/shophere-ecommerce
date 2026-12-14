import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import {
  calculateCartTotals,
  clampQuantityToStock,
  type CartTotals,
} from '../utils/commerce';
import type {
  CartItemData,
  Category,
  Product,
  UserProfile,
  WishlistItemData,
} from '../types/store';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  categories: Category[];
  products: Product[];
  catalogLoading: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;
  cartItems: CartItemData[];
  cartTotals: CartTotals;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateCartQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearLocalCart: () => void;
  wishlistItems: WishlistItemData[];
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  recentlyViewed: Product[];
  recordProductView: (product: Product) => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'shophere_cart_v1';
const WISHLIST_STORAGE_KEY = 'shophere_wishlist_v1';
const RECENT_STORAGE_KEY = 'shophere_recent_v1';
const THEME_STORAGE_KEY = 'shophere_theme_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = readStorage<'light' | 'dark' | null>(THEME_STORAGE_KEY, null);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItemData[]>(() =>
    readStorage<CartItemData[]>(CART_STORAGE_KEY, []),
  );
  const [wishlistItems, setWishlistItems] = useState<WishlistItemData[]>(() =>
    readStorage<WishlistItemData[]>(WISHLIST_STORAGE_KEY, []),
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() =>
    readStorage<number[]>(RECENT_STORAGE_KEY, []),
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast],
  );

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to load catalog.');
      }
      const data = (await res.json()) as { categories: Category[]; products: Product[] };
      setCategories(data.categories);
      setProducts(data.products);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to load store catalog.');
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      return;
    }
    try {
      const res = await authFetch('/api/profile');
      if (res.ok) {
        const data = (await res.json()) as { profile: UserProfile };
        setProfile(data.profile);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const [profRes, wlRes] = await Promise.all([
            authFetch('/api/profile'),
            authFetch('/api/wishlist'),
          ]);
          if (profRes.ok) {
            const pData = (await profRes.json()) as { profile: UserProfile };
            setProfile(pData.profile);
          }
          if (wlRes.ok) {
            const wData = (await wlRes.json()) as { items: WishlistItemData[] };
            setWishlistItems(wData.items);
            writeStorage(WISHLIST_STORAGE_KEY, wData.items);
          }
          // Merge local guest cart items into database cart
          const guestCart = readStorage<CartItemData[]>(CART_STORAGE_KEY, []);
          const cartRes =
            guestCart.length > 0
              ? await authFetch('/api/cart/sync', {
                  method: 'POST',
                  body: JSON.stringify({
                    items: guestCart.map((c) => ({
                      productId: c.productId,
                      quantity: c.quantity,
                    })),
                  }),
                })
              : await authFetch('/api/cart');

          if (cartRes.ok) {
            const cData = (await cartRes.json()) as { items: CartItemData[] };
            setCartItems(cData.items);
            writeStorage(CART_STORAGE_KEY, cData.items);
          }
        } catch (err) {
          console.error('Session sync failed:', err);
        }
      } else {
        setProfile(null);
      }
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Signed in to SHOPHERE', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled.';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    await logOut();
    setProfile(null);
    showToast('Signed out', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (product.stock <= 0) {
        showToast('This product is currently out of stock.', 'error');
        return;
      }

      if (user) {
        try {
          const res = await authFetch('/api/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id, quantity, mode: 'add' }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Could not update cart');
          setCartItems(data.items);
          writeStorage(CART_STORAGE_KEY, data.items);
          showToast(`Added "${product.name}" to cart`, 'success');
          return;
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Failed to add item', 'error');
          return;
        }
      }

      setCartItems((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        const nextQty = clampQuantityToStock(
          (existing?.quantity ?? 0) + quantity,
          product.stock,
        );
        const next = existing
          ? prev.map((i) =>
              i.productId === product.id ? { ...i, quantity: nextQty, stock: product.stock } : i,
            )
          : [
              ...prev,
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                brand: product.brand,
                price: product.price,
                discountPercent: product.discountPercent,
                stock: product.stock,
                imageUrl: product.imageUrl,
                quantity: nextQty,
              },
            ];
        writeStorage(CART_STORAGE_KEY, next);
        return next;
      });
      showToast(`Added "${product.name}" to cart`, 'success');
    },
    [user, showToast],
  );

  const updateCartQuantity = useCallback(
    async (productId: number, quantity: number) => {
      if (quantity <= 0) {
        if (user) {
          const res = await authFetch(`/api/cart/items/${productId}`, { method: 'DELETE' });
          if (res.ok) {
            const data = await res.json();
            setCartItems(data.items);
            writeStorage(CART_STORAGE_KEY, data.items);
          }
          return;
        }
        setCartItems((prev) => {
          const next = prev.filter((i) => i.productId !== productId);
          writeStorage(CART_STORAGE_KEY, next);
          return next;
        });
        return;
      }

      if (user) {
        const res = await authFetch(`/api/cart/items/${productId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Could not update quantity', 'error');
          return;
        }
        setCartItems(data.items);
        writeStorage(CART_STORAGE_KEY, data.items);
        return;
      }

      setCartItems((prev) => {
        const next = prev.map((i) => {
          if (i.productId !== productId) return i;
          return { ...i, quantity: clampQuantityToStock(quantity, i.stock) };
        });
        writeStorage(CART_STORAGE_KEY, next);
        return next;
      });
    },
    [user, showToast],
  );

  const removeFromCart = useCallback(
    async (productId: number) => {
      if (user) {
        const res = await authFetch(`/api/cart/items/${productId}`, { method: 'DELETE' });
        if (res.ok) {
          const data = await res.json();
          setCartItems(data.items);
          writeStorage(CART_STORAGE_KEY, data.items);
        }
      } else {
        setCartItems((prev) => {
          const next = prev.filter((i) => i.productId !== productId);
          writeStorage(CART_STORAGE_KEY, next);
          return next;
        });
      }
      showToast('Removed item from cart', 'info');
    },
    [user, showToast],
  );

  const clearLocalCart = useCallback(() => {
    setCartItems([]);
    writeStorage(CART_STORAGE_KEY, []);
  }, []);

  const isInWishlist = useCallback(
    (productId: number) => wishlistItems.some((w) => w.productId === productId),
    [wishlistItems],
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlistItems.some((w) => w.productId === product.id);
      if (user) {
        try {
          const res = exists
            ? await authFetch(`/api/wishlist/items/${product.id}`, { method: 'DELETE' })
            : await authFetch('/api/wishlist/items', {
                method: 'POST',
                body: JSON.stringify({ productId: product.id }),
              });
          if (res.ok) {
            const data = await res.json();
            setWishlistItems(data.items);
            writeStorage(WISHLIST_STORAGE_KEY, data.items);
            showToast(
              exists ? 'Removed from wishlist' : `Saved "${product.name}" to wishlist`,
              exists ? 'info' : 'success',
            );
          }
        } catch {
          showToast('Unable to update wishlist.', 'error');
        }
        return;
      }

      setWishlistItems((prev) => {
        const next = exists
          ? prev.filter((w) => w.productId !== product.id)
          : [
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                brand: product.brand,
                price: product.price,
                discountPercent: product.discountPercent,
                stock: product.stock,
                rating: product.rating,
                imageUrl: product.imageUrl,
              },
              ...prev,
            ];
        writeStorage(WISHLIST_STORAGE_KEY, next);
        return next;
      });
      showToast(
        exists ? 'Removed from wishlist' : `Saved "${product.name}" to wishlist`,
        exists ? 'info' : 'success',
      );
    },
    [user, wishlistItems, showToast],
  );

  const recordProductView = useCallback((product: Product) => {
    setRecentlyViewedIds((prev) => {
      const next = [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8);
      writeStorage(RECENT_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const recentlyViewed = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return recentlyViewedIds.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
  }, [products, recentlyViewedIds]);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(
        cartItems.map((c) => ({
          price: c.price,
          discountPercent: c.discountPercent,
          quantity: c.quantity,
          stock: c.stock,
        })),
      ),
    [cartItems],
  );

  const value: StoreContextValue = {
    theme,
    toggleTheme,
    user,
    profile,
    authLoading,
    signIn,
    signOut,
    refreshProfile,
    categories,
    products,
    catalogLoading,
    catalogError,
    refreshCatalog,
    cartItems,
    cartTotals,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearLocalCart,
    wishlistItems,
    isInWishlist,
    toggleWishlist,
    recentlyViewed,
    recordProductView,
    toasts,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
