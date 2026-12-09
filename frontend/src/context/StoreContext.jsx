import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api.js';

const StoreContext = createContext(null);

const DEFAULT_CONFIG = {
  vatRate: 0.08,
  shippingOptions: [],
  paymentMethods: [],
  bankAccount: null,
  categories: ['Traditional Ceramics', 'Silk & Lacquer', 'Tea & Incense', 'Gift Bundles'],
};

function readStored(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// A session token is kept only while it is still valid.
// Customers stay signed in on this device (localStorage, 7 days); admin only for this tab.
const storageFor = (key) => (key === 'vch_customer' ? localStorage : sessionStorage);
function readSession(key) {
  const s = readStored(storageFor(key), key, null);
  return s && s.expiresAt > Date.now() ? s : null;
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [productsState, setProductsState] = useState('loading'); // loading | ready | error
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [cart, setCart] = useState(() => readStored(localStorage, 'vch_cart', []));
  const [isCartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState(() => readSession('vch_customer'));
  const [admin, setAdmin] = useState(() => readSession('vch_admin'));
  const [toasts, setToasts] = useState([]);
  const [verifyRequest, setVerifyRequest] = useState(null); // { reason, resolve }
  const slowTimer = useRef(null);
  const [serverWaking, setServerWaking] = useState(false);

  const toast = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3500);
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsState('loading');
    // Free hosting sleeps when idle; tell the visitor if the first request is slow.
    slowTimer.current = setTimeout(() => setServerWaking(true), 2500);
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const [list, cfg] = await Promise.all([api('/products'), api('/config')]);
        setProducts(list);
        setConfig({ ...DEFAULT_CONFIG, ...cfg });
        setProductsState('ready');
        break;
      } catch {
        if (attempt === 3) setProductsState('error');
        else await new Promise((r) => setTimeout(r, 4000));
      }
    }
    clearTimeout(slowTimer.current);
    setServerWaking(false);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    localStorage.setItem('vch_cart', JSON.stringify(cart));
  }, [cart]);

  // ---------- Cart ----------
  const addToCart = useCallback(
    (product, qty = 1) => {
      if (product.stock <= 0) return toast(`"${product.name}" is sold out.`, 'error');
      let limited = false;
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        const nextQty = Math.min((existing?.qty || 0) + qty, product.stock, 50);
        limited = nextQty < (existing?.qty || 0) + qty;
        if (existing) return prev.map((i) => (i.id === product.id ? { ...i, qty: nextQty } : i));
        return [...prev, { id: product.id, qty: nextQty }];
      });
      if (limited) toast(`Only ${product.stock} in stock for "${product.name}".`, 'info');
      else toast(`Added "${product.name}" to your cart.`);
    },
    [toast]
  );

  const setCartQty = useCallback((id, qty) => {
    setCart((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartLines = useMemo(
    () =>
      cart
        .map((item) => {
          const product = products.find((p) => p.id === item.id);
          return product ? { ...item, product, lineTotal: product.price * item.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);
  const cartSubtotal = cartLines.reduce((s, l) => s + l.lineTotal, 0);

  // ---------- Customer phone verification (OTP) ----------
  const saveCustomer = useCallback((session) => {
    const value = session ? { ...session, expiresAt: Date.now() + session.expiresIn * 1000 } : null;
    if (value) localStorage.setItem('vch_customer', JSON.stringify(value));
    else localStorage.removeItem('vch_customer');
    setCustomer(value);
  }, []);

  // Opens the OTP dialog and resolves with the session once verified (or null if dismissed).
  const requireCustomer = useCallback(
    (reason) => {
      const current = readSession('vch_customer');
      if (current) return Promise.resolve(current);
      return new Promise((resolve) => setVerifyRequest({ reason, resolve }));
    },
    []
  );

  const openSignIn = useCallback(
    () => requireCustomer('Sign in with your phone number to track orders, write reviews and check out faster.'),
    [requireCustomer]
  );

  const finishVerify = useCallback(
    (session) => {
      if (session) {
        saveCustomer(session);
        toast(`Signed in as ${session.phone}.`);
      }
      verifyRequest?.resolve(session ? readSession('vch_customer') : null);
      setVerifyRequest(null);
    },
    [verifyRequest, saveCustomer, toast]
  );

  // ---------- Admin ----------
  const saveAdmin = useCallback((session) => {
    const value = session ? { ...session, expiresAt: Date.now() + session.expiresIn * 1000 } : null;
    if (value) sessionStorage.setItem('vch_admin', JSON.stringify(value));
    else sessionStorage.removeItem('vch_admin');
    setAdmin(value);
  }, []);

  const value = {
    products,
    productsState,
    serverWaking,
    loadProducts,
    config,
    cart,
    cartLines,
    cartCount,
    cartSubtotal,
    addToCart,
    setCartQty,
    clearCart,
    isCartOpen,
    setCartOpen,
    customer,
    saveCustomer,
    requireCustomer,
    openSignIn,
    verifyRequest,
    finishVerify,
    admin,
    saveAdmin,
    toast,
    toasts,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
