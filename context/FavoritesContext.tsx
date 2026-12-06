"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

/* ========================================= */
/* CONFIGURACIÓN                             */
/* ========================================= */

const STORAGE_KEY = "inmobiliaria-demo:favorites";

const CHANGE_EVENT = "inmobiliaria:favorites-changed";

const MAX_FAVORITES = 100;

/* ========================================= */
/* TIPOS                                     */
/* ========================================= */

type FavoritesContextValue = {
  favorites: string[];

  favoritesCount: number;

  isFavorite: (id: string) => boolean;

  addFavorite: (id: string) => void;

  removeFavorite: (id: string) => void;

  toggleFavorite: (id: string) => void;

  clearFavorites: () => void;
};

/* ========================================= */
/* CONTEXTO                                  */
/* ========================================= */

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/* ========================================= */
/* STORAGE                                   */
/* ========================================= */

let cachedRaw: string | null = null;

let cachedFavorites: string[] = [];

const EMPTY_FAVORITES: string[] = [];

function getSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw === cachedRaw) {
      return cachedFavorites;
    }

    cachedRaw = raw;

    const parsed: unknown = raw ? JSON.parse(raw) : [];

    cachedFavorites = Array.isArray(parsed)
      ? Array.from(
          new Set(
            parsed.filter(
              (id): id is string =>
                typeof id === "string" && /^[a-f\d]{24}$/i.test(id),
            ),
          ),
        ).slice(0, MAX_FAVORITES)
      : [];

    return cachedFavorites;
  } catch {
    cachedRaw = null;

    cachedFavorites = EMPTY_FAVORITES;

    return cachedFavorites;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY_FAVORITES;
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      callback();
    }
  }

  window.addEventListener("storage", handleStorage);

  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);

    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function saveFavorites(favorites: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));

  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/* ========================================= */
/* PROVIDER                                  */
/* ========================================= */

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const favorites = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites],
  );

  const addFavorite = useCallback((id: string) => {
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return;
    }

    const current = getSnapshot();

    if (current.includes(id)) {
      return;
    }

    if (current.length >= MAX_FAVORITES) {
      throw new Error(`Podés guardar hasta ${MAX_FAVORITES} propiedades.`);
    }

    saveFavorites([id, ...current]);
  }, []);

  const removeFavorite = useCallback((id: string) => {
    const current = getSnapshot();

    saveFavorites(current.filter((favoriteId) => favoriteId !== id));
  }, []);

  const toggleFavorite = useCallback(
    (id: string) => {
      if (getSnapshot().includes(id)) {
        removeFavorite(id);
      } else {
        addFavorite(id);
      }
    },
    [addFavorite, removeFavorite],
  );

  const clearFavorites = useCallback(() => {
    saveFavorites([]);
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,

      favoritesCount: favorites.length,

      isFavorite,

      addFavorite,

      removeFavorite,

      toggleFavorite,

      clearFavorites,
    }),
    [
      favorites,
      isFavorite,
      addFavorite,
      removeFavorite,
      toggleFavorite,
      clearFavorites,
    ],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

/* ========================================= */
/* HOOK                                      */
/* ========================================= */

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites debe utilizarse dentro de FavoritesProvider");
  }

  return context;
}
