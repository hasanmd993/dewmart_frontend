"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CartItem = {
  key: string;
  id: string;
  variantId?: number;
  maxStock?: number;
  name: string;
  price: number;
  oldPrice?: number;
  color: string;
  colorName?: string;
  src: string;
  size: string;
  qty: number;
};

export type AddToCartInput = {
  id: string;
  variantId?: number;
  maxStock?: number;
  name: string;
  price: number;
  oldPrice?: number;
  color: string;
  colorName?: string;
  src: string;
  size?: string;
  qty?: number;
};

export type LastAddedItem = {
  name: string;
  src: string;
  price: number;
  qty: number;
  timestamp: number;
};

export type FlyEvent = {
  id: number;
  src: string;
  startX: number;
  startY: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isDrawerOpen: boolean;
  lastAdded: LastAddedItem | null;
  flyEvent: FlyEvent | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: AddToCartInput, originEl?: HTMLElement | null) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "dewmart-cart";
const EMPTY: CartItem[] = [];

let state: CartItem[] = EMPTY;
let storageLoaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function loadFromStorage() {
  if (storageLoaded) return;
  storageLoaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      state = parsed;
      emit();
    }
  } catch {
    // corrupted storage — start empty
  }
}

function persist(next: CartItem[]) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage blocked/full — cart still works in memory
  }
  emit();
}

function subscribe(listener: () => void) {
  loadFromStorage();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function addItem(item: AddToCartInput) {
  const size = item.size ?? "Standard";
  const qty = item.qty ?? 1;
  const key = `${item.id}__${item.variantId ?? size}`;
  const existing = state.find((entry) => entry.key === key);
  const cap = (n: number) =>
    typeof item.maxStock === "number" && item.maxStock > 0
      ? Math.min(n, item.maxStock)
      : n;

  if (existing) {
    persist(
      state.map((entry) =>
        entry.key === key ? { ...entry, qty: cap(entry.qty + qty), maxStock: item.maxStock ?? entry.maxStock } : entry
      )
    );
    return;
  }

  persist([
    ...state,
    {
      key,
      id: item.id,
      variantId: item.variantId,
      maxStock: item.maxStock,
      name: item.name,
      price: item.price,
      oldPrice: item.oldPrice,
      color: item.color,
      colorName: item.colorName,
      src: item.src,
      size,
      qty: cap(qty),
    },
  ]);
}

function setQty(key: string, qty: number) {
  if (qty < 1) return;
  persist(
    state.map((entry) => {
      if (entry.key !== key) return entry;
      const nextQty =
        typeof entry.maxStock === "number" && entry.maxStock > 0
          ? Math.min(qty, entry.maxStock)
          : qty;
      return { ...entry, qty: nextQty };
    })
  );
}

function removeItem(key: string) {
  persist(state.filter((entry) => entry.key !== key));
}

function clear() {
  persist(EMPTY);
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<LastAddedItem | null>(null);
  const [flyEvent, setFlyEvent] = useState<FlyEvent | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const handleAddItem = useCallback((item: AddToCartInput, originEl?: HTMLElement | null) => {
    addItem(item);

    const targetEl =
      originEl ??
      (typeof document !== "undefined" && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    const rect = targetEl?.getBoundingClientRect();
    const startX = rect && rect.width > 0 ? rect.left + rect.width / 2 : (typeof window !== "undefined" ? window.innerWidth / 2 : 300);
    const startY = rect && rect.height > 0 ? rect.top + rect.height / 2 : (typeof window !== "undefined" ? window.innerHeight / 2 : 300);

    setFlyEvent({
      id: Date.now(),
      src: item.src,
      startX,
      startY,
    });

    setLastAdded({
      name: item.name,
      src: item.src,
      price: item.price,
      qty: item.qty ?? 1,
      timestamp: Date.now(),
    });
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => {
      setLastAdded(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, entry) => sum + entry.qty, 0);
    const subtotal = items.reduce(
      (sum, entry) => sum + entry.price * entry.qty,
      0
    );
    return {
      items,
      count,
      subtotal,
      isDrawerOpen,
      lastAdded,
      flyEvent,
      openDrawer,
      closeDrawer,
      addItem: handleAddItem,
      setQty,
      removeItem,
      clear,
    };
  }, [items, isDrawerOpen, lastAdded, flyEvent, openDrawer, closeDrawer, handleAddItem]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
