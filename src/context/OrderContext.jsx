import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export const ORDERS_STORAGE_KEY = 'nakoda_orders_store_v1';
const BROADCAST_CHANNEL_NAME = 'nakoda_orders_sync';

export const ORDER_STATUSES = [
  'Order Placed',
  'Payment Verified',
  'Packed (CertiCard)',
  'Out for Delivery',
  'Delivered',
];

function hoursAgoIso(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

const INITIAL_ORDERS = [
  {
    id: '#NK-2048',
    createdAt: hoursAgoIso(18),
    updatedAt: hoursAgoIso(2),
    status: 'Out for Delivery',
    customer: {
      name: 'Aarav Mehta',
      phone: '9820411890',
    },
    fulfillment: {
      method: 'delivery',
      address: '1402, Seaface Residency, Worli',
      city: 'Mumbai',
      pincode: '400018',
      pickupSlot: '',
    },
    paymentMethod: 'UPI (GPay / PhonePe)',
    awb: 'SQ-884120934IN',
    latestNote:
      'Dispatched via Sequel Logistics insured armored courier. OTP verification is required at handoff.',
    items: [
      {
        productId: '2g-gold-bar-999',
        title: '2g Gold Bar (999)',
        weight: 2,
        purityCode: '999',
        quantity: 1,
        ratePerGram: 7850,
        baseGoldValue: 15700,
        makingCharge: 450,
        gst: 485,
        lineTotal: 16635,
        image: '/assets/bar-2g-card.png',
      },
      {
        productId: '1g-gold-coin-999',
        title: '1g Gold Coin (999.9)',
        weight: 1,
        purityCode: '999.9',
        quantity: 1,
        ratePerGram: 7850,
        baseGoldValue: 7850,
        makingCharge: 350,
        gst: 246,
        lineTotal: 8446,
        image: '/assets/coin-2g-card.png',
      },
    ],
    totals: {
      totalWeight: 3,
      baseGold: 23550,
      making: 800,
      gst: 731,
      total: 25081,
    },
    history: [
      {
        status: 'Order Placed',
        timestamp: hoursAgoIso(18),
        note: 'Order received and locked at Mumbai bullion desk rate.',
      },
      {
        status: 'Payment Verified',
        timestamp: hoursAgoIso(16),
        note: 'UPI settlement verified against order reference.',
      },
      {
        status: 'Packed (CertiCard)',
        timestamp: hoursAgoIso(9),
        note: 'Sealed in tamper-evident turquoise CertiCard editions with BIS hallmark invoice.',
      },
      {
        status: 'Out for Delivery',
        timestamp: hoursAgoIso(2),
        note: 'Handed over to insured courier (AWB: SQ-884120934IN).',
      },
    ],
  },
  {
    id: '#NK-2047',
    createdAt: hoursAgoIso(30),
    updatedAt: hoursAgoIso(5),
    status: 'Packed (CertiCard)',
    customer: {
      name: 'Priya Jain',
      phone: '9819045521',
    },
    fulfillment: {
      method: 'pickup',
      address: 'Nakoda Bullion Flagship Desk, Zaveri Bazaar Bullion District',
      city: 'Mumbai',
      pincode: '400002',
      pickupSlot: 'Tomorrow · 2:00 PM – 4:30 PM IST',
    },
    paymentMethod: 'NetBanking',
    awb: 'PICKUP-ZB-2047',
    latestNote:
      'Your 5g CertiCard edition is sealed and ready in Locker Desk B. Please carry a valid government photo ID during pickup.',
    items: [
      {
        productId: '5g-gold-coin-999',
        title: '5g Gold Coin (999.9)',
        weight: 5,
        purityCode: '999.9',
        quantity: 1,
        ratePerGram: 7842,
        baseGoldValue: 39210,
        makingCharge: 750,
        gst: 1199,
        lineTotal: 41159,
        image: '/assets/coin-2g-card.png',
      },
    ],
    totals: {
      totalWeight: 5,
      baseGold: 39210,
      making: 750,
      gst: 1199,
      total: 41159,
    },
    history: [
      {
        status: 'Order Placed',
        timestamp: hoursAgoIso(30),
        note: 'Order reserved for Zaveri Bazaar showroom collection.',
      },
      {
        status: 'Payment Verified',
        timestamp: hoursAgoIso(27),
        note: 'NetBanking transfer confirmed.',
      },
      {
        status: 'Packed (CertiCard)',
        timestamp: hoursAgoIso(5),
        note: 'Assay-verified and sealed in CertiCard #CC-99418 for pickup.',
      },
    ],
  },
  {
    id: '#NK-2046',
    createdAt: hoursAgoIso(96),
    updatedAt: hoursAgoIso(48),
    status: 'Delivered',
    customer: {
      name: 'Rohan Kulkarni',
      phone: '9822577312',
    },
    fulfillment: {
      method: 'delivery',
      address: '21, Prabhat Road, Deccan Gymkhana',
      city: 'Pune',
      pincode: '411004',
      pickupSlot: '',
    },
    paymentMethod: 'Credit / Debit Card',
    awb: 'SQ-773019842IN',
    latestNote:
      'Delivered securely with OTP confirmation. Retain original GST invoice for guaranteed buyback.',
    items: [
      {
        productId: '10g-gold-bar-999',
        title: '10g Gold Bar (999.9)',
        weight: 10,
        purityCode: '999.9',
        quantity: 1,
        ratePerGram: 7810,
        baseGoldValue: 78100,
        makingCharge: 1100,
        gst: 2376,
        lineTotal: 81576,
        image: '/assets/bar-2g-card.png',
      },
    ],
    totals: {
      totalWeight: 10,
      baseGold: 78100,
      making: 1100,
      gst: 2376,
      total: 81576,
    },
    history: [
      {
        status: 'Order Placed',
        timestamp: hoursAgoIso(96),
        note: 'Order placed online with 5-minute locked bullion rate.',
      },
      {
        status: 'Payment Verified',
        timestamp: hoursAgoIso(94),
        note: 'Card authorization settled.',
      },
      {
        status: 'Packed (CertiCard)',
        timestamp: hoursAgoIso(84),
        note: 'Sealed 10g gold bar packed inside tamper-evident parcel.',
      },
      {
        status: 'Out for Delivery',
        timestamp: hoursAgoIso(52),
        note: 'Out for delivery in Pune (AWB: SQ-773019842IN).',
      },
      {
        status: 'Delivered',
        timestamp: hoursAgoIso(48),
        note: 'Signed & handed over via OTP verification.',
      },
    ],
  },
];

const INITIAL_COMPLAINTS = [
  {
    id: 'CMP-1041',
    createdAt: hoursAgoIso(14),
    status: 'Open',
    orderId: '#NK-2048',
    category: 'Order Delay',
    name: 'Siddharth Rao',
    phone: '9820114422',
    message: 'Could you confirm whether the insured courier can deliver after 6:00 PM IST today?',
  },
];

const INITIAL_INQUIRIES = [
  {
    id: 'INQ-500',
    createdAt: hoursAgoIso(7),
    status: 'Open',
    name: 'Neha Deshmukh',
    phone: '9819223344',
    pieceCode: 'NB-MS-02',
    pieceTitle: 'Floral Medallion Drop Mangalsutra',
    netWeight: '6.170g',
    message: 'Interested in viewing the 6.170g Floral Medallion Mangalsutra at Zaveri Bazaar this weekend.',
  },
];

function createDefaultStore() {
  return {
    orders: INITIAL_ORDERS,
    complaints: INITIAL_COMPLAINTS,
    inquiries: INITIAL_INQUIRIES,
  };
}

function loadStore() {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.orders)) {
        return {
          orders: parsed.orders,
          complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [],
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        };
      }
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return createDefaultStore();
}

function persistStore(nextStore) {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextStore));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      ch.postMessage({ type: 'sync', payload: nextStore });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }
}

export function normalizeOrderKey(rawId) {
  return String(rawId || '')
    .trim()
    .toUpperCase()
    .replace(/^#/, '');
}

function generateNextOrderId(orders) {
  let maxNum = 2048;
  for (const order of orders) {
    const match = String(order.id).match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `#NK-${maxNum + 1}`;
}

const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [store, setStore] = useState(() => loadStore());
  const storeRef = useRef(store);
  storeRef.current = store;

  // Seed localStorage on first run so separate tabs immediately share the same baseline orders
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(ORDERS_STORAGE_KEY)) {
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(store));
      }
    } catch {
      // Ignore storage access errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cross-tab live synchronization (Admin tab -> Customer /track tab with zero refresh)
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === ORDERS_STORAGE_KEY && event.newValue) {
        try {
          const updated = JSON.parse(event.newValue);
          if (updated && Array.isArray(updated.orders)) {
            setStore({
              orders: updated.orders,
              complaints: Array.isArray(updated.complaints) ? updated.complaints : [],
              inquiries: Array.isArray(updated.inquiries) ? updated.inquiries : [],
            });
          }
        } catch {
          // Ignore malformed event payloads
        }
      }
    };

    let channel = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        channel.onmessage = (msg) => {
          if (msg.data?.type === 'sync' && Array.isArray(msg.data.payload?.orders)) {
            setStore(msg.data.payload);
          }
        };
      }
    } catch {
      // BroadcastChannel optional
    }

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (channel) channel.close();
    };
  }, []);

  const commitStore = useCallback((updater) => {
    setStore((prev) => {
      const next = updater(prev);
      persistStore(next);
      return next;
    });
  }, []);

  const createOrder = useCallback(
    (payload) => {
      const now = new Date().toISOString();
      const orderId = generateNextOrderId(storeRef.current.orders);
      const createdOrder = {
        id: orderId,
        createdAt: now,
        updatedAt: now,
        status: 'Order Placed',
        customer: payload.customer,
        fulfillment: payload.fulfillment,
        paymentMethod: payload.paymentMethod,
        awb:
          payload.fulfillment.method === 'pickup'
            ? `PICKUP-ZB-${orderId.replace(/\D/g, '')}`
            : '',
        latestNote:
          payload.fulfillment.method === 'pickup'
            ? 'Order received for Zaveri Bazaar showroom pickup. Payment verification in progress.'
            : 'Order placed and rate locked. Our bullion desk will verify settlement and prepare your CertiCard seal.',
        items: payload.items,
        totals: payload.totals,
        history: [
          {
            status: 'Order Placed',
            timestamp: now,
            note: `Confirmed via ${payload.paymentMethod} at locked live bullion rate.`,
          },
        ],
      };

      const nextStore = {
        ...storeRef.current,
        orders: [createdOrder, ...storeRef.current.orders],
      };
      storeRef.current = nextStore;
      setStore(nextStore);
      persistStore(nextStore);
      return createdOrder;
    },
    [],
  );

  const updateOrderStatus = useCallback(
    (orderId, status, note, awb) => {
      const targetKey = normalizeOrderKey(orderId);
      const now = new Date().toISOString();
      commitStore((prev) => ({
        ...prev,
        orders: prev.orders.map((order) => {
          if (normalizeOrderKey(order.id) !== targetKey) return order;
          const nextNote = typeof note === 'string' && note.trim() ? note.trim() : order.latestNote;
          const nextAwb = typeof awb === 'string' ? awb.trim() : order.awb;
          return {
            ...order,
            status,
            updatedAt: now,
            awb: nextAwb,
            latestNote: nextNote,
            history: [
              ...order.history,
              {
                status,
                timestamp: now,
                note: nextNote,
              },
            ],
          };
        }),
      }));
    },
    [commitStore],
  );

  const updateOrderNote = useCallback(
    (orderId, note, awb) => {
      const targetKey = normalizeOrderKey(orderId);
      const now = new Date().toISOString();
      commitStore((prev) => ({
        ...prev,
        orders: prev.orders.map((order) => {
          if (normalizeOrderKey(order.id) !== targetKey) return order;
          return {
            ...order,
            updatedAt: now,
            latestNote: typeof note === 'string' ? note.trim() : order.latestNote,
            awb: typeof awb === 'string' ? awb.trim() : order.awb,
          };
        }),
      }));
    },
    [commitStore],
  );

  const addComplaint = useCallback(
    (entry) => {
      const now = new Date().toISOString();
      let maxNum = 1041;
      for (const item of storeRef.current.complaints) {
        const m = String(item.id).match(/(\d+)$/);
        if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
      }
      const record = {
        id: `CMP-${maxNum + 1}`,
        createdAt: now,
        status: 'Open',
        ...entry,
      };
      const nextStore = {
        ...storeRef.current,
        complaints: [record, ...storeRef.current.complaints],
      };
      storeRef.current = nextStore;
      setStore(nextStore);
      persistStore(nextStore);
      return record;
    },
    [],
  );

  const addInquiry = useCallback(
    (entry) => {
      const now = new Date().toISOString();
      let maxNum = 500;
      for (const item of storeRef.current.inquiries) {
        const m = String(item.id).match(/(\d+)$/);
        if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
      }
      const record = {
        id: `INQ-${maxNum + 1}`,
        createdAt: now,
        status: 'Open',
        ...entry,
      };
      const nextStore = {
        ...storeRef.current,
        inquiries: [record, ...storeRef.current.inquiries],
      };
      storeRef.current = nextStore;
      setStore(nextStore);
      persistStore(nextStore);
      return record;
    },
    [],
  );

  const updateComplaintStatus = useCallback((complaintId, status) => {
    const nextStore = {
      ...storeRef.current,
      complaints: storeRef.current.complaints.map((item) =>
        item.id === complaintId ? { ...item, status } : item,
      ),
    };
    storeRef.current = nextStore;
    setStore(nextStore);
    persistStore(nextStore);
  }, []);

  const updateInquiryStatus = useCallback((inquiryId, status) => {
    const nextStore = {
      ...storeRef.current,
      inquiries: storeRef.current.inquiries.map((item) =>
        item.id === inquiryId ? { ...item, status } : item,
      ),
    };
    storeRef.current = nextStore;
    setStore(nextStore);
    persistStore(nextStore);
  }, []);

  const getOrderById = useCallback(
    (rawId) => {
      const key = normalizeOrderKey(rawId);
      if (!key) return undefined;
      return store.orders.find(
        (order) =>
          normalizeOrderKey(order.id) === key ||
          normalizeOrderKey(order.id).replace('NK-', '') === key,
      );
    },
    [store.orders],
  );

  const value = useMemo(
    () => ({
      orders: store.orders,
      complaints: store.complaints,
      inquiries: store.inquiries,
      orderStatuses: ORDER_STATUSES,
      createOrder,
      updateOrderStatus,
      updateOrderNote,
      addComplaint,
      addInquiry,
      updateComplaintStatus,
      updateInquiryStatus,
      getOrderById,
    }),
    [
      store.orders,
      store.complaints,
      store.inquiries,
      createOrder,
      updateOrderStatus,
      updateOrderNote,
      addComplaint,
      addInquiry,
      updateComplaintStatus,
      updateInquiryStatus,
      getOrderById,
    ],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrders must be used inside <OrderProvider>.');
  }
  return ctx;
}
