import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Package,
  Search,
  Store,
  Truck,
} from 'lucide-react';
import { formatINR } from '../data/catalog';
import {
  ORDER_STATUSES,
  normalizeOrderKey,
  useOrders,
  type OrderStatus,
} from '../context/OrderContext.jsx';

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function stepShortCaption(status: OrderStatus, isPickup: boolean): string {
  switch (status) {
    case 'Order Placed':
      return 'Rate locked';
    case 'Payment Verified':
      return 'Desk confirmed';
    case 'Packed (CertiCard)':
      return 'Tamper-sealed';
    case 'Out for Delivery':
      return isPickup ? 'Ready at desk' : 'Insured transit';
    case 'Delivered':
      return 'OTP signed';
  }
}

export function TrackOrderPage() {
  const { orderId: paramOrderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, getOrderById } = useOrders();

  const defaultOrder = paramOrderId ? getOrderById(paramOrderId) : orders[0];
  const [searchInput, setSearchInput] = useState(
    paramOrderId ? `#${normalizeOrderKey(paramOrderId)}` : orders[0]?.id ?? '',
  );
  const [queriedKey, setQueriedKey] = useState(
    paramOrderId ? normalizeOrderKey(paramOrderId) : normalizeOrderKey(orders[0]?.id),
  );

  // Sync URL param when navigating via confirmation button or quick-select chip
  useEffect(() => {
    if (paramOrderId) {
      const normalized = normalizeOrderKey(paramOrderId);
      setQueriedKey(normalized);
      setSearchInput(`#${normalized}`);
    } else if (!queriedKey && orders[0]?.id) {
      setQueriedKey(normalizeOrderKey(orders[0].id));
      setSearchInput(orders[0].id);
    }
  }, [paramOrderId, orders, queriedKey]);

  const activeOrder = getOrderById(queriedKey) ?? (!paramOrderId ? defaultOrder : undefined);
  const activeStepIndex = activeOrder
    ? Math.max(0, ORDER_STATUSES.indexOf(activeOrder.status))
    : 0;
  const progressRatio = activeOrder ? activeStepIndex / (ORDER_STATUSES.length - 1) : 0;

  const handleLookup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = normalizeOrderKey(searchInput);
    if (!cleaned) return;
    const match = getOrderById(cleaned);
    const nextRoute = match ? match.id.replace('#', '') : cleaned;
    setQueriedKey(cleaned);
    navigate(`/track/${nextRoute}`);
  };

  const handleSelectChip = (id: string) => {
    const clean = id.replace('#', '');
    setSearchInput(id);
    setQueriedKey(normalizeOrderKey(id));
    navigate(`/track/${clean}`);
  };

  const recentOrders = orders.slice(0, 5);
  const whatsappText = encodeURIComponent(
    `Hello Nakoda Bullion, I need assistance with my order ${activeOrder?.id ?? searchInput}.`,
  );

  return (
    <main className="relative z-10 min-h-[calc(100svh-120px)] py-12 pb-28 sm:py-16 lg:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.14] pb-8 md:flex-row md:items-end">
          <div>
            <Link
              to="/"
              className="eyebrow inline-flex items-center gap-2 text-[#F4F3EF]/60 transition-colors hover:text-[#D4B675]"
            >
              <ArrowLeft size={13} strokeWidth={1.25} />
              <span>BACK TO SHOWCASE</span>
            </Link>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.4vw,3.6rem)] font-normal leading-[1.06] text-[#F4F3EF]">
              Track Your Order
            </h1>
            <p className="mt-3 max-w-[56ch] text-[14.5px] font-light leading-relaxed text-[#F4F3EF]/72">
              Real-time consignment tracking synced across browser tabs — any status or courier
              update saved by the Nakoda Bullion desk reflects here instantaneously.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.14] bg-[#0E3E45]/55 px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#F4F3EF]/85">
            <span
              aria-hidden="true"
              className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            <span>LIVE SYNC ACTIVE</span>
          </span>
        </div>

        {/* Search Bar + Recent Order Quick-Select Chips */}
        <div className="mt-8 border-b border-white/[0.14] pb-8">
          <form onSubmit={handleLookup} className="flex max-w-xl flex-col gap-3 sm:flex-row">
            <div className="flex h-[48px] shrink-0 items-center rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 transition-colors focus-within:border-[#D4B675] sm:flex-1">
              <Search size={16} strokeWidth={1.25} className="mr-3 shrink-0 text-[#F4F3EF]/55" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter Order ID (e.g., #NK-2048)"
                aria-label="Order ID"
                className="tabular-nums h-full w-full bg-transparent text-[14px] uppercase tracking-[0.06em] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 placeholder:normal-case focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="eyebrow h-[48px] cursor-pointer rounded-[2px] bg-[#D4B675] px-8 font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
            >
              TRACK ORDER
            </button>
          </form>

          {recentOrders.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="eyebrow mr-1 text-[10px] text-[#F4F3EF]/48">Recent Orders</span>
              {recentOrders.map((ord) => {
                const active = activeOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => handleSelectChip(ord.id)}
                    className={`tabular-nums cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                        : 'border-white/[0.14] text-[#F4F3EF]/75 hover:border-white/35 hover:text-[#F4F3EF]'
                    }`}
                  >
                    {ord.id}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Order Not Found */}
        {!activeOrder ? (
          <div className="py-16">
            <p className="eyebrow text-[#D4B675]">ORDER NOT FOUND</p>
            <h2 className="font-display mt-3 text-[28px] font-normal text-[#F4F3EF]">
              No consignment found for &ldquo;{searchInput || queriedKey}&rdquo;.
            </h2>
            <p className="mt-2.5 max-w-[48ch] text-[13.5px] font-light text-[#F4F3EF]/68">
              Verify the reference number printed on your confirmation screen (for example,
              #NK-2048, #NK-2047, or #NK-2046) or select one of the recent orders above.
            </p>
          </div>
        ) : (
          <div className="mt-10">
            {/* Active Order Top Meta Strip */}
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-8">
              <div>
                <p className="eyebrow text-[10.5px] text-[#F4F3EF]/55">Consignment Reference</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <h2 className="tabular-nums font-display text-[clamp(1.85rem,3vw,2.6rem)] font-normal leading-none text-[#F4F3EF]">
                    {activeOrder.id}
                  </h2>
                  <span className="rounded-full border border-[#D4B675]/60 bg-[#D4B675]/10 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#D4B675]">
                    {activeOrder.status}
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="eyebrow text-[10px] text-[#F4F3EF]/52">Last Updated</p>
                <p className="tabular-nums mt-1 text-[13px] font-light text-[#F4F3EF]/80">
                  {formatTimestamp(activeOrder.updatedAt)}
                </p>
              </div>
            </div>

            {/* 5-Step Progress Stepper (Horizontal Desktop / Vertical Mobile) */}
            <section
              aria-label="Order progress"
              className="border-y border-white/[0.14] py-9 sm:py-11"
            >
              {/* Desktop Horizontal Stepper */}
              <div className="relative hidden md:block">
                {/* Connector base track */}
                <div
                  aria-hidden="true"
                  className="absolute left-[10%] right-[10%] top-[15px] h-px bg-white/[0.16]"
                />
                {/* Animated champagne-gold progress fill */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: progressRatio }}
                  transition={{ duration: 0.6, ease: EASE_OUT_LUXE }}
                  className="absolute left-[10%] right-[10%] top-[15px] h-[1.5px] origin-left bg-[#D4B675]"
                />

                <ol className="relative grid grid-cols-5 gap-2">
                  {ORDER_STATUSES.map((status, idx) => {
                    const completed = idx < activeStepIndex;
                    const active = idx === activeStepIndex;
                    return (
                      <li key={status} className="flex flex-col items-center text-center">
                        <motion.span
                          animate={{
                            scale: active ? 1.08 : 1,
                            borderColor:
                              completed || active ? '#D4B675' : 'rgba(255, 255, 255, 0.22)',
                            backgroundColor: completed
                              ? '#D4B675'
                              : active
                                ? '#0E3E45'
                                : '#11474F',
                          }}
                          transition={{ duration: 0.35, ease: EASE_OUT_LUXE }}
                          className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border"
                        >
                          {completed ? (
                            <Check size={14} strokeWidth={1.75} className="text-[#0E3E45]" />
                          ) : active ? (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#D4B675]" />
                          ) : (
                            <span className="tabular-nums text-[10.5px] text-[#F4F3EF]/45">
                              {idx + 1}
                            </span>
                          )}
                        </motion.span>
                        <p
                          className={`mt-4 text-[11.5px] font-medium uppercase tracking-[0.12em] transition-colors ${
                            active
                              ? 'text-[#D4B675]'
                              : completed
                                ? 'text-[#F4F3EF]'
                                : 'text-[#F4F3EF]/45'
                          }`}
                        >
                          {status}
                        </p>
                        <p className="mt-1 text-[11px] font-light text-[#F4F3EF]/48">
                          {stepShortCaption(status, activeOrder.fulfillment.method === 'pickup')}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Mobile Vertical Stepper */}
              <div className="relative md:hidden">
                <div
                  aria-hidden="true"
                  className="absolute bottom-4 left-[15px] top-4 w-px bg-white/[0.16]"
                />
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: progressRatio }}
                  transition={{ duration: 0.55, ease: EASE_OUT_LUXE }}
                  className="absolute bottom-4 left-[15px] top-4 w-[1.5px] origin-top bg-[#D4B675]"
                />

                <ol className="relative space-y-6">
                  {ORDER_STATUSES.map((status, idx) => {
                    const completed = idx < activeStepIndex;
                    const active = idx === activeStepIndex;
                    return (
                      <li key={status} className="flex items-start gap-4">
                        <span
                          className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                            completed
                              ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                              : active
                                ? 'border-[#D4B675] bg-[#0E3E45]'
                                : 'border-white/22 bg-[#11474F] text-[#F4F3EF]/45'
                          }`}
                        >
                          {completed ? (
                            <Check size={14} strokeWidth={1.75} />
                          ) : active ? (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#D4B675]" />
                          ) : (
                            <span className="tabular-nums text-[10.5px]">{idx + 1}</span>
                          )}
                        </span>
                        <div className="pt-1">
                          <p
                            className={`text-[12px] font-medium uppercase tracking-[0.14em] ${
                              active
                                ? 'text-[#D4B675]'
                                : completed
                                  ? 'text-[#F4F3EF]'
                                  : 'text-[#F4F3EF]/45'
                            }`}
                          >
                            {status}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-light text-[#F4F3EF]/50">
                            {stepShortCaption(status, activeOrder.fulfillment.method === 'pickup')}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* Two-Column Hairline Breakdown */}
            <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left: Items & Fulfillment */}
              <div className="space-y-8 lg:col-span-7">
                <section>
                  <p className="eyebrow mb-4 text-[#D4B675]">Ordered Editions</p>
                  <ul className="divide-y divide-white/[0.1] border-y border-white/[0.14]">
                    {activeOrder.items.map((item, idx) => (
                      <li key={`${item.productId}-${idx}`} className="flex gap-4 py-4">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-[58px] w-[92px] shrink-0 rounded-[2px] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-sans text-[15px] font-semibold text-white">
                            {item.title}
                          </p>
                          <p className="tabular-nums mt-0.5 font-sans text-[11px] uppercase tracking-[0.12em] text-[#F4F3EF]/58">
                            Qty {item.quantity} · {item.weight * item.quantity}g ·{' '}
                            {item.purityCode} Fine · {formatINR(item.ratePerGram)}/g locked
                          </p>
                        </div>
                        <span className="shrink-0 font-sans text-[15px] font-semibold tabular-nums tracking-tight text-white">
                          {formatINR(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 space-y-2 text-[13px]">
                    <div className="flex justify-between text-[#F4F3EF]/68">
                      <span>Base Gold Value ({activeOrder.totals.totalWeight}g)</span>
                      <span className="tabular-nums text-[#F4F3EF]">
                        {formatINR(activeOrder.totals.baseGold)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#F4F3EF]/68">
                      <span>Minting &amp; CertiCard Charge</span>
                      <span className="tabular-nums text-[#F4F3EF]">
                        {formatINR(activeOrder.totals.making)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#F4F3EF]/68">
                      <span>GST (3%)</span>
                      <span className="tabular-nums text-[#F4F3EF]">
                        {formatINR(activeOrder.totals.gst)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-white/[0.14] pt-3.5">
                      <span className="eyebrow text-[#F4F3EF]/80">Total Payable</span>
                      <span className="font-sans text-[24px] font-bold tabular-nums tracking-tight text-white">
                        {formatINR(activeOrder.totals.total)}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="grid grid-cols-1 gap-6 border-t border-white/[0.14] pt-7 sm:grid-cols-2">
                  <div>
                    <p className="eyebrow mb-2.5 flex items-center gap-2 text-[10.5px] text-[#F4F3EF]/55">
                      {activeOrder.fulfillment.method === 'pickup' ? (
                        <Store size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                      ) : (
                        <Truck size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                      )}
                      <span>
                        {activeOrder.fulfillment.method === 'pickup'
                          ? 'In-Store Pickup'
                          : 'Insured Home Delivery'}
                      </span>
                    </p>
                    <p className="text-[14px] font-normal text-[#F4F3EF]">
                      {activeOrder.customer.name}
                    </p>
                    <p className="tabular-nums mt-0.5 text-[12.5px] font-light text-[#F4F3EF]/68">
                      +91 {activeOrder.customer.phone}
                    </p>
                    <p className="mt-2 flex items-start gap-2 text-[13px] font-light leading-relaxed text-[#F4F3EF]/76">
                      <MapPin
                        size={14}
                        strokeWidth={1.25}
                        className="mt-0.5 shrink-0 text-[#F4F3EF]/50"
                      />
                      <span>
                        {activeOrder.fulfillment.address}, {activeOrder.fulfillment.city} —{' '}
                        {activeOrder.fulfillment.pincode}
                      </span>
                    </p>
                    {activeOrder.fulfillment.pickupSlot && (
                      <p className="mt-2 text-[12px] text-[#D4B675]">
                        Slot: {activeOrder.fulfillment.pickupSlot}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="eyebrow mb-2.5 flex items-center gap-2 text-[10.5px] text-[#F4F3EF]/55">
                      <Package size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                      <span>Payment &amp; Reference</span>
                    </p>
                    <p className="text-[13.5px] font-light text-[#F4F3EF]/85">
                      {activeOrder.paymentMethod}
                    </p>
                    <p className="tabular-nums mt-2 text-[12px] text-[#F4F3EF]/58">
                      Placed: {formatTimestamp(activeOrder.createdAt)}
                    </p>
                    {activeOrder.awb && (
                      <p className="tabular-nums mt-2 inline-block rounded-[2px] border border-white/[0.14] px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-[#F4F3EF]/82">
                        AWB / Ref: {activeOrder.awb}
                      </p>
                    )}
                  </div>
                </section>
              </div>

              {/* Right: Latest Status Update + Timeline + WhatsApp Support */}
              <aside className="border-t border-white/[0.14] pt-10 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <p className="eyebrow text-[#D4B675]">Latest Status Update</p>

                <div className="mt-4 rounded-md border border-white/15 bg-[#08272C]/60 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-sans text-[20px] font-semibold text-white">
                      {activeOrder.status}
                    </h3>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 live-dot" />
                  </div>
                  <p className="tabular-nums mt-1 text-[11px] uppercase tracking-[0.12em] text-[#F4F3EF]/52">
                    {formatTimestamp(activeOrder.updatedAt)}
                  </p>
                  <p className="mt-3.5 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/82">
                    {activeOrder.latestNote}
                  </p>
                </div>

                {/* Activity Log */}
                <div className="mt-8">
                  <p className="eyebrow mb-3 text-[10px] text-[#F4F3EF]/52">Consignment Log</p>
                  <ol className="divide-y divide-white/[0.1] border-y border-white/[0.14]">
                    {[...activeOrder.history].reverse().map((event, idx) => (
                      <li key={`${event.status}-${event.timestamp}-${idx}`} className="py-3.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#F4F3EF]/90">
                            {event.status}
                          </span>
                          <span className="tabular-nums shrink-0 text-[10.5px] text-[#F4F3EF]/48">
                            {formatTimestamp(event.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-[12.5px] font-light leading-relaxed text-[#F4F3EF]/66">
                          {event.note}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* WhatsApp Support CTA */}
                <a
                  href={`https://wa.me/912240009999?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow mt-8 inline-flex h-[46px] w-full items-center justify-center gap-2.5 rounded-[2px] border border-white/25 px-6 font-medium text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
                >
                  <MessageCircle size={15} strokeWidth={1.25} />
                  <span>Need Help? Chat on WhatsApp</span>
                </a>
              </aside>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
