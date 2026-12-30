import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock,
  CreditCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Store,
  Truck,
} from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useBullion } from '../hooks/useLiveGoldRate.js';
import { useOrders, type FulfillmentMethod, type OrderRecord } from '../context/OrderContext.jsx';

const RATE_LOCK_SECONDS = 300; // 5 minutes

const PICKUP_SLOTS = [
  'Today · 4:00 PM – 6:30 PM IST',
  'Tomorrow · 11:00 AM – 1:00 PM IST',
  'Tomorrow · 2:00 PM – 4:30 PM IST',
  'Tomorrow · 5:00 PM – 7:00 PM IST',
];

const PAYMENT_OPTIONS = [
  {
    id: 'UPI (GPay / PhonePe)',
    label: 'UPI (GPay / PhonePe)',
    detail: 'Instant zero-fee demo bullion settlement',
    icon: Smartphone,
  },
  {
    id: 'Credit / Debit Card',
    label: 'Credit / Debit Card',
    detail: 'Visa, Mastercard & RuPay supported',
    icon: CreditCard,
  },
  {
    id: 'NetBanking',
    label: 'NetBanking',
    detail: 'All major Indian retail & corporate banks',
    icon: Building2,
  },
] as const;

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mm = String(Math.floor(clamped / 60)).padStart(2, '0');
  const ss = String(clamped % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, makingCharges, rates, clearCart, showToast } = useBullion();
  const { createOrder } = useOrders();

  // Lock initial rates when entering checkout so live ticks don't shift payable mid-form
  const [lockedRates, setLockedRates] = useState(() => ({
    gold999: rates.gold999,
    gold995: rates.gold995,
  }));
  const [secondsLeft, setSecondsLeft] = useState(RATE_LOCK_SECONDS);

  // Form state
  const [method, setMethod] = useState<FulfillmentMethod>('delivery');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[1]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_OPTIONS[0].id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const lockExpired = secondsLeft === 0;

  useEffect(() => {
    if (confirmedOrder || cartItems.length === 0) return;
    if (secondsLeft <= 0) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft, confirmedOrder, cartItems.length]);

  // Compute locked checkout summary from lockedRates snapshot
  const lockedSummary = useMemo(() => {
    const items = cartItems.map((entry) => {
      const ratePerGram = entry.purityCode === '995' ? lockedRates.gold995 : lockedRates.gold999;
      const basePerUnit = Math.round(entry.weight * ratePerGram);
      const makingPerUnit = makingCharges[entry.weight] ?? 450;
      const subtotalPerUnit = basePerUnit + makingPerUnit;
      const gstPerUnit = Math.round(subtotalPerUnit * 0.03);
      const totalPerUnit = subtotalPerUnit + gstPerUnit;

      return {
        productId: entry.productId,
        title: entry.title,
        weight: entry.weight,
        purityCode: entry.purityCode,
        quantity: entry.quantity,
        ratePerGram,
        baseGoldValue: basePerUnit * entry.quantity,
        makingCharge: makingPerUnit * entry.quantity,
        gst: gstPerUnit * entry.quantity,
        lineTotal: totalPerUnit * entry.quantity,
        image: entry.image,
      };
    });

    const totalWeight = items.reduce((sum, item) => sum + item.weight * item.quantity, 0);
    const baseGold = items.reduce((sum, item) => sum + item.baseGoldValue, 0);
    const making = items.reduce((sum, item) => sum + item.makingCharge, 0);
    const gst = items.reduce((sum, item) => sum + item.gst, 0);
    const total = baseGold + making + gst;

    return { items, totalWeight, baseGold, making, gst, total };
  }, [cartItems, lockedRates, makingCharges]);

  const handleRefreshRate = () => {
    setLockedRates({ gold999: rates.gold999, gold995: rates.gold995 });
    setSecondsLeft(RATE_LOCK_SECONDS);
    showToast(`Live rate refreshed & locked at ${formatINR(rates.gold999)}/g (24K 999.9) for 5 minutes.`);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter full name.';
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) next.phone = 'Enter a valid 10-digit mobile number.';

    if (method === 'delivery') {
      if (address.trim().length < 6) next.address = 'Enter complete delivery address.';
      if (city.trim().length < 2) next.city = 'Enter city.';
      if (!/^\d{6}$/.test(pincode.trim())) next.pincode = 'Enter a valid 6-digit pincode.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lockExpired) {
      showToast('Rate lock expired. Refresh the live rate to complete checkout.');
      return;
    }
    if (!validate()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const order = createOrder({
        customer: {
          name: fullName.trim(),
          phone: phone.replace(/\D/g, ''),
        },
        fulfillment:
          method === 'delivery'
            ? {
                method: 'delivery',
                address: address.trim(),
                city: city.trim(),
                pincode: pincode.trim(),
                pickupSlot: '',
              }
            : {
                method: 'pickup',
                address: 'Nakoda Bullion Flagship Desk, Zaveri Bazaar Bullion District',
                city: 'Mumbai',
                pincode: '400002',
                pickupSlot,
              },
        paymentMethod,
        items: lockedSummary.items,
        totals: {
          totalWeight: lockedSummary.totalWeight,
          baseGold: lockedSummary.baseGold,
          making: lockedSummary.making,
          gst: lockedSummary.gst,
          total: lockedSummary.total,
        },
      });

      clearCart();
      setConfirmedOrder(order);
      setIsSubmitting(false);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      showToast(`Order ${order.id} placed and synced live.`);
    }, 650);
  };

  // Confirmation view after successful checkout
  if (confirmedOrder) {
    const cleanId = confirmedOrder.id.replace('#', '');
    return (
      <main className="relative z-10 flex min-h-[calc(100svh-120px)] items-center py-14 pb-28 sm:py-20 lg:pb-24">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-2xl rounded-md border border-white/15 bg-[#08272C]/60 p-7 backdrop-blur-md sm:p-10">
            <div className="mb-6 flex items-center gap-3 border-b border-white/12 pb-5">
              <img
                src="/assets/store-logo.png"
                alt="Nakoda Coins emblem"
                draggable={false}
                className="h-10 w-auto shrink-0 object-contain"
              />
              <div>
                <p className="font-display text-[17px] font-medium leading-none tracking-[0.14em] text-[#D4B675]">
                  NAKODA COINS
                </p>
                <p className="mt-1 text-[9px] uppercase leading-none tracking-[0.26em] text-[#F4F3EF]/62">
                  NAKODA BULLION
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-[#0B2D33]/65 px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#D4B675]">
              <Check size={13} strokeWidth={1.5} />
              <span>ORDER PLACED · LIVE SYNC ENABLED</span>
            </div>

            <h1 className="font-display mt-5 text-[clamp(2.25rem,4.4vw,3.6rem)] font-normal leading-[1.06] text-[#F4F3EF]">
              Your bullion order is confirmed.
            </h1>

            <p className="mt-4 max-w-[52ch] text-[15px] font-light leading-relaxed text-[#F4F3EF]/76">
              Reference <span className="tabular-nums font-medium text-[#F4F3EF]">{confirmedOrder.id}</span> has been recorded with your locked live bullion rate and is ready for real-time tracking.
            </p>

            <dl className="mt-9 grid grid-cols-1 gap-x-8 gap-y-5 border-y border-white/[0.14] py-7 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-[10px] text-[#F4F3EF]/52">Order ID</dt>
                <dd className="mt-1 font-sans text-[22px] font-semibold tabular-nums tracking-tight text-[#D4B675]">
                  {confirmedOrder.id}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[10px] text-[#F4F3EF]/52">Total Payable</dt>
                <dd className="mt-1 font-sans text-[22px] font-semibold tabular-nums tracking-tight text-white">
                  {formatINR(confirmedOrder.totals.total)}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[10px] text-[#F4F3EF]/52">Fulfillment</dt>
                <dd className="mt-1 text-[13.5px] font-light text-[#F4F3EF]/85">
                  {confirmedOrder.fulfillment.method === 'delivery'
                    ? `Insured Home Delivery · ${confirmedOrder.fulfillment.city} ${confirmedOrder.fulfillment.pincode}`
                    : `In-Store Pickup · ${confirmedOrder.fulfillment.pickupSlot}`}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[10px] text-[#F4F3EF]/52">Demo Payment</dt>
                <dd className="mt-1 text-[13.5px] font-light text-[#F4F3EF]/85">
                  {confirmedOrder.paymentMethod}
                </dd>
              </div>
            </dl>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={() => navigate(`/track/${cleanId}`)}
                className="eyebrow group inline-flex h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#D4B675] px-7 font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
              >
                <span>TRACK YOUR ORDER LIVE</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.25}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </button>

              <Link
                to="/"
                className="eyebrow inline-flex h-[48px] items-center justify-center rounded-[2px] border border-white/25 px-7 font-medium text-[#F4F3EF] transition-colors hover:border-white/50"
              >
                CONTINUE BROWSING
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Empty cart fallback
  if (cartItems.length === 0) {
    return (
      <main className="relative z-10 flex min-h-[calc(100svh-120px)] items-center py-20 pb-28">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-xl border-t border-white/[0.14] pt-10">
            <p className="eyebrow text-[#D4B675]">CHECKOUT</p>
            <h1 className="font-display mt-3 text-[clamp(2rem,4vw,3.2rem)] font-normal text-[#F4F3EF]">
              Your bullion bag is empty.
            </h1>
            <p className="mt-4 text-[14.5px] font-light leading-relaxed text-[#F4F3EF]/72">
              Select a 24K 995 or 999.9 CertiCard coin or bar to lock your live gold rate and
              proceed with insured checkout.
            </p>
            <Link
              to="/"
              onClick={() => {
                window.setTimeout(() => {
                  document
                    .getElementById('coins-catalog')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 120);
              }}
              className="eyebrow mt-8 inline-flex h-[46px] items-center gap-2 rounded-[2px] bg-[#D4B675] px-7 font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
            >
              <span>EXPLORE COINS &amp; BARS</span>
              <ArrowRight size={14} strokeWidth={1.25} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative z-10 min-h-[calc(100svh-120px)] py-10 pb-28 sm:py-14 lg:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="border-b border-white/[0.14] pb-7">
          <Link
            to="/"
            className="eyebrow inline-flex items-center gap-2 text-[#F4F3EF]/60 transition-colors hover:text-[#D4B675]"
          >
            <ArrowLeft size={13} strokeWidth={1.25} />
            <span>CONTINUE SHOPPING</span>
          </Link>
          <h1 className="font-display mt-4 text-[clamp(2.15rem,4vw,3.4rem)] font-normal leading-[1.06] text-[#F4F3EF]">
            Secure Bullion Checkout
          </h1>
          <p className="mt-2.5 text-[14px] font-light text-[#F4F3EF]/72">
            Demo settlement flow — your live gold rate is locked for 5 minutes while you complete
            delivery details.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14"
        >
          {/* Left Column: Delivery & Fulfillment */}
          <div className="space-y-10 lg:col-span-7">
            <section aria-labelledby="fulfillment-heading">
              <p id="fulfillment-heading" className="eyebrow mb-4 text-[#D4B675]">
                01 · Delivery &amp; Fulfillment
              </p>

              {/* Segmented toggle */}
              <div
                role="tablist"
                aria-label="Fulfillment method"
                className="grid grid-cols-1 gap-0 rounded-[2px] border border-white/[0.16] sm:grid-cols-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={method === 'delivery'}
                  onClick={() => setMethod('delivery')}
                  className={`flex h-[48px] cursor-pointer items-center justify-center gap-2.5 border-b border-white/[0.14] text-[12px] font-medium uppercase tracking-[0.14em] transition-colors sm:border-b-0 sm:border-r ${
                    method === 'delivery'
                      ? 'bg-[#D4B675] text-[#0E3E45]'
                      : 'bg-transparent text-[#F4F3EF]/75 hover:bg-white/[0.04] hover:text-[#F4F3EF]'
                  }`}
                >
                  <Truck size={15} strokeWidth={1.25} />
                  <span>Insured Home Delivery</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={method === 'pickup'}
                  onClick={() => setMethod('pickup')}
                  className={`flex h-[48px] cursor-pointer items-center justify-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    method === 'pickup'
                      ? 'bg-[#D4B675] text-[#0E3E45]'
                      : 'bg-transparent text-[#F4F3EF]/75 hover:bg-white/[0.04] hover:text-[#F4F3EF]'
                  }`}
                >
                  <Store size={15} strokeWidth={1.25} />
                  <span>In-Store Pickup</span>
                </button>
              </div>

              {/* Contact fields */}
              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                    }}
                    placeholder="e.g., Ananya Sharma"
                    className="h-[46px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-[11.5px] text-rose-300">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                  >
                    Phone Number
                  </label>
                  <div className="flex h-[46px] items-center rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 focus-within:border-[#D4B675]">
                    <span className="tabular-nums border-r border-white/[0.14] px-3 text-[13px] text-[#F4F3EF]/60">
                      +91
                    </span>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, ''));
                        if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                      }}
                      placeholder="98765 43210"
                      className="tabular-nums h-full w-full bg-transparent px-3 text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:outline-none"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1.5 text-[11.5px] text-rose-300">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* Conditional fulfillment fields */}
              {method === 'delivery' ? (
                <div className="mt-5 space-y-5">
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                    >
                      Delivery Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        if (errors.address) setErrors((p) => ({ ...p, address: '' }));
                      }}
                      placeholder="Flat / House No., Building, Street, Landmark"
                      className="h-[46px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                    />
                    {errors.address && (
                      <p className="mt-1.5 text-[11.5px] text-rose-300">{errors.address}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="checkout-city"
                        className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                      >
                        City
                      </label>
                      <input
                        id="checkout-city"
                        type="text"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (errors.city) setErrors((p) => ({ ...p, city: '' }));
                        }}
                        placeholder="Mumbai"
                        className="h-[46px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                      />
                      {errors.city && (
                        <p className="mt-1.5 text-[11.5px] text-rose-300">{errors.city}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-pincode"
                        className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                      >
                        Pincode
                      </label>
                      <input
                        id="checkout-pincode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => {
                          setPincode(e.target.value.replace(/\D/g, ''));
                          if (errors.pincode) setErrors((p) => ({ ...p, pincode: '' }));
                        }}
                        placeholder="400002"
                        className="tabular-nums h-[46px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                      />
                      {errors.pincode && (
                        <p className="mt-1.5 text-[11.5px] text-rose-300">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  <div>
                    <label
                      htmlFor="checkout-slot"
                      className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                    >
                      Preferred Pickup Slot
                    </label>
                    <select
                      id="checkout-slot"
                      value={pickupSlot}
                      onChange={(e) => setPickupSlot(e.target.value)}
                      className="h-[46px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45] px-3.5 text-[14px] text-[#F4F3EF] focus:border-[#D4B675] focus:outline-none"
                    >
                      {PICKUP_SLOTS.map((slot) => (
                        <option key={slot} value={slot} className="bg-[#0E3E45] text-[#F4F3EF]">
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="border-y border-white/[0.14] py-4 text-[13px] font-light leading-relaxed text-[#F4F3EF]/76">
                    <p className="eyebrow text-[10px] text-[#D4B675]">Flagship Pickup Address</p>
                    <p className="mt-2 font-normal text-[#F4F3EF]">
                      Nakoda Bullion Flagship Desk, Zaveri Bazaar Bullion District, Mumbai — 400002
                    </p>
                    <p className="mt-1 text-[12px] text-[#F4F3EF]/60">
                      Mon – Sat · 10:30 AM – 7:30 PM IST · Please carry original government photo ID
                      matching the order name.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Demo Payment Selector */}
            <section aria-labelledby="payment-heading" className="border-t border-white/[0.14] pt-8">
              <p id="payment-heading" className="eyebrow mb-4 text-[#D4B675]">
                02 · Demo Payment Method
              </p>

              <div className="space-y-3">
                {PAYMENT_OPTIONS.map((option) => {
                  const active = paymentMethod === option.id;
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPaymentMethod(option.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-[2px] border px-4 py-4 text-left transition-colors ${
                        active
                          ? 'border-[#D4B675] bg-[#0E3E45]/70'
                          : 'border-white/[0.14] bg-[#0E3E45]/30 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            active ? 'border-[#D4B675]' : 'border-white/35'
                          }`}
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-[#D4B675]" />}
                        </span>
                        <Icon
                          size={17}
                          strokeWidth={1.25}
                          className={active ? 'text-[#D4B675]' : 'text-[#F4F3EF]/65'}
                        />
                        <div>
                          <p className="text-[13.5px] font-medium text-[#F4F3EF]">{option.label}</p>
                          <p className="mt-0.5 text-[11.5px] font-light text-[#F4F3EF]/58">
                            {option.detail}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-[#F4F3EF]/45">
                        Demo
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Frosted-Teal Order Summary */}
          <aside className="lg:col-span-5">
            <div className="rounded-md border border-white/15 bg-[#08272C]/60 p-6 backdrop-blur-md sm:p-7 lg:sticky lg:top-[128px]">
              {/* Live Rate Lock Timer Bar */}
              <div
                className={`mb-7 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border px-4 py-3 ${
                  lockExpired
                    ? 'border-rose-300/45 bg-rose-950/25'
                    : 'border-white/[0.16] bg-[#0E3E45]/55'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {lockExpired ? (
                    <Clock size={15} strokeWidth={1.25} className="text-rose-300" />
                  ) : (
                    <Lock size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                  )}
                  <span
                    className={`tabular-nums text-[11px] font-medium uppercase tracking-[0.14em] ${
                      lockExpired ? 'text-rose-200' : 'text-[#F4F3EF]'
                    }`}
                  >
                    {lockExpired
                      ? 'RATE LOCK EXPIRED · 00:00'
                      : `LIVE RATE LOCKED · ${formatTimer(secondsLeft)}`}
                  </span>
                </div>

                {lockExpired ? (
                  <button
                    type="button"
                    onClick={handleRefreshRate}
                    className="eyebrow inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] bg-[#D4B675] px-3 py-1.5 text-[10px] font-semibold text-[#0E3E45] hover:bg-[#DFC487]"
                  >
                    <RefreshCw size={11} strokeWidth={1.5} />
                    <span>Refresh Live Rate</span>
                  </button>
                ) : (
                  <span className="tabular-nums text-[10.5px] text-[#F4F3EF]/55">
                    24K: {formatINR(lockedRates.gold999)}/g
                  </span>
                )}
              </div>

              <p className="eyebrow mb-4 text-[#D4B675]">Order Summary</p>

              {/* Watermark-cropped item list */}
              <ul className="divide-y divide-white/[0.1] border-t border-white/[0.14]">
                {lockedSummary.items.map((item) => (
                  <li key={`${item.productId}-${item.weight}-${item.purityCode}`} className="flex gap-3.5 py-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-[52px] w-[82px] shrink-0 rounded-[2px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-normal text-[#F4F3EF]">
                        {item.title}
                      </p>
                      <p className="tabular-nums mt-0.5 text-[11px] uppercase tracking-[0.1em] text-[#F4F3EF]/55">
                        Qty {item.quantity} · {item.weight * item.quantity}g ·{' '}
                        {formatINR(item.ratePerGram)}/g
                      </p>
                    </div>
                    <span className="shrink-0 font-sans text-[13.5px] font-semibold tabular-nums tracking-tight text-white">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Hairline Price Breakdown */}
              <div className="mt-2 space-y-2.5 border-y border-white/[0.14] py-4 text-[13px]">
                <div className="flex justify-between text-[#F4F3EF]/72">
                  <span>Base Gold Value ({lockedSummary.totalWeight}g)</span>
                  <span className="tabular-nums text-[#F4F3EF]">
                    {formatINR(lockedSummary.baseGold)}
                  </span>
                </div>
                <div className="flex justify-between text-[#F4F3EF]/72">
                  <span>Minting &amp; CertiCard Charge</span>
                  <span className="tabular-nums text-[#F4F3EF]">
                    {formatINR(lockedSummary.making)}
                  </span>
                </div>
                <div className="flex justify-between text-[#F4F3EF]/72">
                  <span>{method === 'delivery' ? 'Insured Shipping' : 'Showroom Pickup'}</span>
                  <span className="text-emerald-300/90">Complimentary</span>
                </div>
                <div className="flex justify-between text-[#F4F3EF]/72">
                  <span>GST (3%)</span>
                  <span className="tabular-nums text-[#F4F3EF]">
                    {formatINR(lockedSummary.gst)}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between py-5">
                <span className="eyebrow text-[#F4F3EF]/80">Total Payable</span>
                <span className="font-sans text-[28px] font-bold tabular-nums tracking-tight text-white">
                  {formatINR(lockedSummary.total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || lockExpired}
                className="eyebrow group flex h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#D4B675] px-6 font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="tabular-nums">
                  {isSubmitting
                    ? 'VERIFYING DEMO PAYMENT...'
                    : `COMPLETE ORDER & PAY ${formatINR(lockedSummary.total)}`}
                </span>
                {!isSubmitting && (
                  <ArrowRight
                    size={15}
                    strokeWidth={1.25}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                )}
              </button>

              <p className="mt-3.5 flex items-center justify-center gap-2 text-center text-[11px] font-light text-[#F4F3EF]/52">
                <ShieldCheck size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                <span>Tamper-evident CertiCard · BIS Hallmarked Tax Invoice</span>
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}
