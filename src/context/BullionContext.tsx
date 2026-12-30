import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BULLION_PRODUCTS,
  DEFAULT_LIVE_RATES,
  DEFAULT_MAKING_CHARGES,
  DEFAULT_STOCK_MAP,
  type PurityCode,
  type WeightGrams,
} from '../data/catalog';

export const BULLION_STORAGE_KEY = 'nakoda_bullion_store_v1';
export const CART_STORAGE_KEY = 'nakoda_cart_v1';
const RATE_POLL_INTERVAL_MS = 30_000;

export interface LiveRates {
  gold999: number;
  gold995: number;
  silver999: number;
  gold999Change: number;
  gold999ChangePct: number;
  gold995Change: number;
  gold995ChangePct: number;
  silver999Change: number;
  silver999ChangePct: number;
}

export type RateSource = 'api' | 'simulated' | 'admin-override';

export interface PriceBreakdown {
  weight: WeightGrams;
  purityCode: PurityCode;
  liveRatePerGram: number;
  baseGoldValue: number;
  makingCharge: number;
  subtotal: number;
  gst: number;
  total: number;
  buybackPerGram: number;
  buybackTotal: number;
}

export interface StoredCartItem {
  key: string;
  productId: string;
  weight: WeightGrams;
  purityCode: PurityCode;
  quantity: number;
}

export interface ResolvedCartItem extends StoredCartItem {
  title: string;
  image: string;
  sku: string;
  breakdown: PriceBreakdown;
  lineBaseGold: number;
  lineMaking: number;
  lineGst: number;
  lineTotal: number;
}

export interface ToastNotice {
  id: number;
  message: string;
}

interface PersistedBullionState {
  rates: LiveRates;
  makingCharges: Record<WeightGrams, number>;
  stockMap: Record<string, boolean>;
  source: RateSource;
  lastUpdated: number;
  apiEndpoint?: string;
}

interface BullionContextValue {
  rates: LiveRates;
  makingCharges: Record<WeightGrams, number>;
  stockMap: Record<string, boolean>;
  source: RateSource;
  lastUpdated: number;
  isPolling: boolean;
  apiEndpoint: string;
  calculatePrice: (weight: WeightGrams, purityCode: PurityCode) => PriceBreakdown;
  isInStock: (productId: string) => boolean;
  refreshRates: () => Promise<void>;
  overrideRates: (partial: Partial<Pick<LiveRates, 'gold999' | 'gold995' | 'silver999'>>) => void;
  publishRateSettings: (payload: {
    mode: 'auto' | 'manual';
    rates: Pick<LiveRates, 'gold999' | 'gold995' | 'silver999'>;
    makingCharges: Record<WeightGrams, number>;
  }) => void;
  clearAdminOverride: () => void;
  updateMakingCharge: (weight: WeightGrams, charge: number) => void;
  setProductStock: (productId: string, inStock: boolean) => void;
  // Cart state
  cartItems: ResolvedCartItem[];
  cartCount: number;
  cartTotalWeight: number;
  cartTotals: {
    baseGold: number;
    making: number;
    subtotal: number;
    gst: number;
    total: number;
  };
  addToCart: (productId: string, weight: WeightGrams, purityCode: PurityCode, quantity?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeCartItem: (key: string) => void;
  clearCart: () => void;
  // Transient notice toast
  toast: ToastNotice | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

const DEFAULT_API_ENDPOINT =
  (import.meta.env.VITE_BULLION_RATE_API_URL as string | undefined)?.trim() ?? '';

function loadPersistedBullionState(): PersistedBullionState {
  try {
    const raw = window.localStorage.getItem(BULLION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedBullionState>;
      return {
        rates: { ...DEFAULT_LIVE_RATES, ...(parsed.rates ?? {}) },
        makingCharges: { ...DEFAULT_MAKING_CHARGES, ...(parsed.makingCharges ?? {}) },
        stockMap: { ...DEFAULT_STOCK_MAP, ...(parsed.stockMap ?? {}) },
        source: parsed.source ?? 'simulated',
        lastUpdated: typeof parsed.lastUpdated === 'number' ? parsed.lastUpdated : Date.now(),
        apiEndpoint: parsed.apiEndpoint ?? DEFAULT_API_ENDPOINT,
      };
    }
  } catch {
    // Fallback cleanly to defaults if localStorage is unavailable or malformed
  }
  return {
    rates: DEFAULT_LIVE_RATES,
    makingCharges: DEFAULT_MAKING_CHARGES,
    stockMap: DEFAULT_STOCK_MAP,
    source: 'simulated',
    lastUpdated: Date.now(),
    apiEndpoint: DEFAULT_API_ENDPOINT,
  };
}

function loadPersistedCart(): StoredCartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read failures
  }
  return [];
}

function saveJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or restricted browsing failures
  }
}

const BullionContext = createContext<BullionContextValue | null>(null);

export function BullionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedBullionState>(() => loadPersistedBullionState());
  const [rawCart, setRawCart] = useState<StoredCartItem[]>(() => loadPersistedCart());
  const [isPolling, setIsPolling] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const sourceRef = useRef<RateSource>(state.source);
  sourceRef.current = state.source;

  const persistState = useCallback((next: PersistedBullionState) => {
    setState(next);
    saveJson(BULLION_STORAGE_KEY, next);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  // Poll configurable external API endpoint every 30s with graceful live-ticking mock fallback
  const refreshRates = useCallback(async () => {
    // Respect Admin override locks so manual overrides remain authoritative across the storefront
    if (sourceRef.current === 'admin-override') {
      return;
    }

    setIsPolling(true);
    try {
      const endpoint = state.apiEndpoint || DEFAULT_API_ENDPOINT;
      if (endpoint) {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 5000);
        const response = await fetch(endpoint, { signal: controller.signal });
        window.clearTimeout(timeout);

        if (response.ok) {
          const payload = (await response.json()) as Partial<LiveRates>;
          if (typeof payload.gold999 === 'number' && payload.gold999 > 0) {
            setState((prev) => {
              if (prev.source === 'admin-override') return prev;
              const next: PersistedBullionState = {
                ...prev,
                rates: {
                  ...prev.rates,
                  gold999: Math.round(payload.gold999!),
                  gold995:
                    typeof payload.gold995 === 'number'
                      ? Math.round(payload.gold995)
                      : Math.round(payload.gold999! * 0.995),
                  silver999:
                    typeof payload.silver999 === 'number'
                      ? Number(payload.silver999.toFixed(1))
                      : prev.rates.silver999,
                  gold999Change: payload.gold999Change ?? prev.rates.gold999Change,
                  gold999ChangePct: payload.gold999ChangePct ?? prev.rates.gold999ChangePct,
                  gold995Change: payload.gold995Change ?? prev.rates.gold995Change,
                  gold995ChangePct: payload.gold995ChangePct ?? prev.rates.gold995ChangePct,
                  silver999Change: payload.silver999Change ?? prev.rates.silver999Change,
                  silver999ChangePct: payload.silver999ChangePct ?? prev.rates.silver999ChangePct,
                },
                source: 'api',
                lastUpdated: Date.now(),
              };
              saveJson(BULLION_STORAGE_KEY, next);
              return next;
            });
            return;
          }
        }
      }

      // Graceful simulated micro-tick within realistic Indian bullion spread
      setState((prev) => {
        if (prev.source === 'admin-override') return prev;
        const deltaGold = Math.round((Math.random() - 0.46) * 8); // subtle -4 to +4 INR tick
        const nextGold999 = Math.min(8200, Math.max(7650, prev.rates.gold999 + deltaGold));
        const nextGold995 = Math.round(nextGold999 * 0.995);
        const deltaSilver = Number(((Math.random() - 0.48) * 0.4).toFixed(1));
        const nextSilver999 = Number(Math.min(115, Math.max(84, prev.rates.silver999 + deltaSilver)).toFixed(1));

        const baseGoldRef = DEFAULT_LIVE_RATES.gold999 - DEFAULT_LIVE_RATES.gold999Change;
        const gold999Change = nextGold999 - baseGoldRef;
        const gold999ChangePct = Number(((gold999Change / baseGoldRef) * 100).toFixed(2));

        const base995Ref = DEFAULT_LIVE_RATES.gold995 - DEFAULT_LIVE_RATES.gold995Change;
        const gold995Change = nextGold995 - base995Ref;
        const gold995ChangePct = Number(((gold995Change / base995Ref) * 100).toFixed(2));

        const baseSilverRef = DEFAULT_LIVE_RATES.silver999 - DEFAULT_LIVE_RATES.silver999Change;
        const silver999Change = Number((nextSilver999 - baseSilverRef).toFixed(1));
        const silver999ChangePct = Number(((silver999Change / baseSilverRef) * 100).toFixed(2));

        const next: PersistedBullionState = {
          ...prev,
          rates: {
            gold999: nextGold999,
            gold995: nextGold995,
            silver999: nextSilver999,
            gold999Change,
            gold999ChangePct,
            gold995Change,
            gold995ChangePct,
            silver999Change,
            silver999ChangePct,
          },
          source: 'simulated',
          lastUpdated: Date.now(),
        };
        saveJson(BULLION_STORAGE_KEY, next);
        return next;
      });
    } catch {
      // Silent graceful fallback — preserve current displayed rates
    } finally {
      setIsPolling(false);
    }
  }, [state.apiEndpoint]);

  // 30-second live rate polling loop
  useEffect(() => {
    const id = window.setInterval(() => {
      void refreshRates();
    }, RATE_POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [refreshRates]);

  // Cross-tab localStorage synchronization so Admin overrides in Phase 5 propagate immediately
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BULLION_STORAGE_KEY && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue) as PersistedBullionState;
          setState(updated);
        } catch {
          // Ignore malformed event payloads
        }
      }
      if (event.key === CART_STORAGE_KEY && event.newValue) {
        try {
          const updatedCart = JSON.parse(event.newValue);
          if (Array.isArray(updatedCart)) setRawCart(updatedCart);
        } catch {
          // Ignore malformed event payloads
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Persist cart changes
  useEffect(() => {
    saveJson(CART_STORAGE_KEY, rawCart);
  }, [rawCart]);

  const overrideRates = useCallback(
    (partial: Partial<Pick<LiveRates, 'gold999' | 'gold995' | 'silver999'>>) => {
      const nextGold999 = partial.gold999 ?? state.rates.gold999;
      const nextGold995 = partial.gold995 ?? Math.round(nextGold999 * 0.995);
      const nextSilver999 = partial.silver999 ?? state.rates.silver999;
      persistState({
        ...state,
        rates: {
          ...state.rates,
          gold999: nextGold999,
          gold995: nextGold995,
          silver999: nextSilver999,
        },
        source: 'admin-override',
        lastUpdated: Date.now(),
      });
    },
    [state, persistState],
  );

  const publishRateSettings = useCallback(
    (payload: {
      mode: 'auto' | 'manual';
      rates: Pick<LiveRates, 'gold999' | 'gold995' | 'silver999'>;
      makingCharges: Record<WeightGrams, number>;
    }) => {
      const next: PersistedBullionState = {
        ...state,
        rates: {
          ...state.rates,
          gold999: Math.max(1, Math.round(payload.rates.gold999)),
          gold995: Math.max(1, Math.round(payload.rates.gold995)),
          silver999: Math.max(1, Number(payload.rates.silver999.toFixed(1))),
        },
        makingCharges: {
          1: Math.max(0, Math.round(payload.makingCharges[1])),
          2: Math.max(0, Math.round(payload.makingCharges[2])),
          5: Math.max(0, Math.round(payload.makingCharges[5])),
          10: Math.max(0, Math.round(payload.makingCharges[10])),
          20: Math.max(0, Math.round(payload.makingCharges[20])),
        },
        source: payload.mode === 'manual' ? 'admin-override' : 'simulated',
        lastUpdated: Date.now(),
      };
      persistState(next);
    },
    [state, persistState],
  );

  const clearAdminOverride = useCallback(() => {
    persistState({
      ...state,
      source: 'simulated',
      lastUpdated: Date.now(),
    });
  }, [state, persistState]);

  const updateMakingCharge = useCallback(
    (weight: WeightGrams, charge: number) => {
      persistState({
        ...state,
        makingCharges: { ...state.makingCharges, [weight]: Math.max(0, Math.round(charge)) },
        lastUpdated: Date.now(),
      });
    },
    [state, persistState],
  );

  const setProductStock = useCallback(
    (productId: string, inStock: boolean) => {
      persistState({
        ...state,
        stockMap: { ...state.stockMap, [productId]: inStock },
      });
    },
    [state, persistState],
  );

  const isInStock = useCallback(
    (productId: string) => state.stockMap[productId] !== false,
    [state.stockMap],
  );

  // Exact formula required in Phase 2:
  // Base Gold Value = weight × liveRate
  // Subtotal = Base Gold Value + CertiCard Making Charge
  // GST (3%) = Math.round(Subtotal * 0.03)
  // Total Payable = Subtotal + GST
  const calculatePrice = useCallback(
    (weight: WeightGrams, purityCode: PurityCode): PriceBreakdown => {
      const liveRatePerGram = purityCode === '995' ? state.rates.gold995 : state.rates.gold999;
      const baseGoldValue = Math.round(weight * liveRatePerGram);
      const makingCharge = state.makingCharges[weight] ?? 450;
      const subtotal = baseGoldValue + makingCharge;
      const gst = Math.round(subtotal * 0.03);
      const total = subtotal + gst;
      const buybackPerGram = Math.round(liveRatePerGram * 0.985);
      const buybackTotal = buybackPerGram * weight;

      return {
        weight,
        purityCode,
        liveRatePerGram,
        baseGoldValue,
        makingCharge,
        subtotal,
        gst,
        total,
        buybackPerGram,
        buybackTotal,
      };
    },
    [state.rates, state.makingCharges],
  );

  const addToCart = useCallback(
    (productId: string, weight: WeightGrams, purityCode: PurityCode, quantity = 1) => {
      if (!isInStock(productId)) {
        showToast('This edition is currently out of stock.');
        return;
      }
      const product = BULLION_PRODUCTS.find((p) => p.id === productId);
      if (!product) return;

      const key = `${productId}-${weight}-${purityCode}`;
      setRawCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item,
          );
        }
        return [...prev, { key, productId, weight, purityCode, quantity }];
      });
      showToast(`Added ${quantity} × ${weight}g ${product.category === 'bar' ? 'Bar' : 'Coin'} (${purityCode}) to bag.`);
    },
    [isInStock, showToast],
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setRawCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setRawCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setRawCart([]);
  }, []);

  const cartItems = useMemo<ResolvedCartItem[]>(() => {
    return rawCart
      .map((entry) => {
        const product = BULLION_PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        const breakdown = calculatePrice(entry.weight, entry.purityCode);
        return {
          ...entry,
          title: `${entry.weight}g Gold ${product.category === 'bar' ? 'Bar' : 'Coin'} (${entry.purityCode})`,
          image: product.image,
          sku: product.sku,
          breakdown,
          lineBaseGold: breakdown.baseGoldValue * entry.quantity,
          lineMaking: breakdown.makingCharge * entry.quantity,
          lineGst: breakdown.gst * entry.quantity,
          lineTotal: breakdown.total * entry.quantity,
        };
      })
      .filter((item): item is ResolvedCartItem => item !== null);
  }, [rawCart, calculatePrice]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const cartTotalWeight = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.weight * item.quantity, 0),
    [cartItems],
  );

  const cartTotals = useMemo(() => {
    const baseGold = cartItems.reduce((sum, item) => sum + item.lineBaseGold, 0);
    const making = cartItems.reduce((sum, item) => sum + item.lineMaking, 0);
    const subtotal = baseGold + making;
    const gst = cartItems.reduce((sum, item) => sum + item.lineGst, 0);
    const total = subtotal + gst;
    return { baseGold, making, subtotal, gst, total };
  }, [cartItems]);

  const value: BullionContextValue = {
    rates: state.rates,
    makingCharges: state.makingCharges,
    stockMap: state.stockMap,
    source: state.source,
    lastUpdated: state.lastUpdated,
    isPolling,
    apiEndpoint: state.apiEndpoint || DEFAULT_API_ENDPOINT,
    calculatePrice,
    isInStock,
    refreshRates,
    overrideRates,
    publishRateSettings,
    clearAdminOverride,
    updateMakingCharge,
    setProductStock,
    cartItems,
    cartCount,
    cartTotalWeight,
    cartTotals,
    addToCart,
    updateCartQty,
    removeCartItem,
    clearCart,
    toast,
    showToast,
    dismissToast,
  };

  return <BullionContext.Provider value={value}>{children}</BullionContext.Provider>;
}

export function useBullion(): BullionContextValue {
  const ctx = useContext(BullionContext);
  if (!ctx) {
    throw new Error('useBullion must be used inside <BullionProvider>.');
  }
  return ctx;
}
