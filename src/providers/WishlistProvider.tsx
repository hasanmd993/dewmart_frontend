"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { fetchCloudWishlistApi, toggleCloudWishlistApi } from "@/lib/api";

type WishlistContextValue = {
  ids: string[];
  count: number;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
};

const STORAGE_KEY = "dewmart-wishlist";
const EMPTY: string[] = [];

let state: string[] = EMPTY;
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
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        state = parsed.filter((entry): entry is string => typeof entry === "string");
        emit();
      }
    }

    // Cloud sync if user has an active HttpOnly session
    fetchCloudWishlistApi().then((cloudIds) => {
      if (Array.isArray(cloudIds) && cloudIds.length > 0) {
        const merged = Array.from(new Set([...state, ...cloudIds]));
        persist(merged);
      }
    });
  } catch {
    // corrupted storage — start empty
  }
}

function persist(next: string[]) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage blocked/full — wishlist still works in memory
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

function toggle(id: string) {
  persist(
    state.includes(id)
      ? state.filter((entry) => entry !== id)
      : [...state, id]
  );

  // Sync to cloud in background if user has an active session
  if (typeof window !== "undefined") {
    toggleCloudWishlistApi(id).catch(() => undefined);
  }
}

function remove(id: string) {
  persist(state.filter((entry) => entry !== id));

  if (typeof window !== "undefined") {
    toggleCloudWishlistApi(id).catch(() => undefined);
  }
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const ids = useSyncExternalStore(subscribe, () => state, () => EMPTY);

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      count: ids.length,
      has: (id: string) => ids.includes(id),
      toggle,
      remove,
    }),
    [ids]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}
