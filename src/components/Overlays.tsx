import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Search, Minus, Plus, ArrowRight, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BULLION_PRODUCTS, FINE_JEWELLERY_LOOKBOOK, formatINR } from '../data/catalog';
import { useBullion } from '../hooks/useLiveGoldRate.js';

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { calculatePrice } = useBullion();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bullion = BULLION_PRODUCTS.map((item) => {
      const price = calculatePrice(item.defaultWeight, item.defaultPurity);
      return {
        id: item.id,
        title: item.title,
        meta: `24K ${item.defaultPurity} · CertiCard`,
        price: formatINR(price.total),
        image: item.image,
        route: `/coins/${item.id}`,
      };
    });
    const jewellery = FINE_JEWELLERY_LOOKBOOK.map((item) => ({
      id: item.id,
      title: item.title,
      meta: `${item.purity} · ${item.weightLabel}`,
      price: item.code,
      image: item.image,
      route: '/#lookbook',
    }));
    const all = [...bullion, ...jewellery];
    if (!q) return all.slice(0, 5);
    return all.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) || entry.meta.toLowerCase().includes(q),
    );
  }, [query, calculatePrice]);

  const jumpTo = (route: string) => {
    onClose();
    if (route === '/#lookbook') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('lookbook')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
      return;
    }
    navigate(route);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Nakoda Coins catalog"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: EASE_OUT_LUXE }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#09282D]/70 px-4 pt-20 backdrop-blur-md sm:pt-28"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EASE_OUT_LUXE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[4px] border border-white/[0.14] bg-[#0E3E45]/95 p-6 backdrop-blur-md"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.14] pb-3.5">
              <Search size={17} strokeWidth={1.25} className="shrink-0 text-[#F4F3EF]/60" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 1g, 2g, 5g, 10g, 20g gold coins, bars, mangalsutras..."
                className="w-full bg-transparent text-[14px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="cursor-pointer p-1 text-[#F4F3EF]/65 transition-colors hover:text-[#F4F3EF]"
              >
                <X size={18} strokeWidth={1.25} />
              </button>
            </div>

            <div className="mt-5">
              <p className="eyebrow mb-3 text-[#F4F3EF]/50">
                {query.trim() ? 'Matching Editions' : 'Popular Editions'}
              </p>

              {results.length === 0 ? (
                <p className="py-6 text-[13px] font-light text-[#F4F3EF]/60">
                  No matching pieces found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="max-h-[55svh] divide-y divide-white/[0.1] overflow-y-auto">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => jumpTo(entry.route)}
                        className="flex w-full cursor-pointer items-center gap-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                      >
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[2px] bg-[#11474F]">
                          <img
                            src={entry.image}
                            alt={entry.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-normal text-[#F4F3EF]">
                            {entry.title}
                          </p>
                          <p className="mt-0.5 text-[11px] uppercase tracking-[0.1em] text-[#F4F3EF]/55">
                            {entry.meta}
                          </p>
                        </div>
                        <span className="shrink-0 font-sans text-[12.5px] font-semibold tabular-nums tracking-tight text-white">
                          {entry.price}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const navigate = useNavigate();
  const {
    cartItems,
    cartCount,
    cartTotalWeight,
    cartTotals,
    updateCartQty,
    removeCartItem,
  } = useBullion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_OUT_LUXE }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-[#09282D]/68 backdrop-blur-md sm:items-stretch sm:justify-end"
          onClick={onClose}
        >
          {/* Slide-over Drawer (Desktop sm+) / Bottom Sheet (Mobile <sm) */}
          <motion.aside
            initial={{ y: '100%', x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: '100%', x: 0 }}
            transition={{ duration: 0.34, ease: EASE_OUT_LUXE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88svh] w-full flex-col rounded-t-[4px] border-t border-white/[0.14] bg-[#0E3E45]/95 backdrop-blur-md sm:hidden"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            {/* Subtle mobile drag handle indicator */}
            <div className="flex justify-center pt-2.5 pb-1">
              <span aria-hidden="true" className="h-[3px] w-10 rounded-full bg-white/25" />
            </div>
            <CartInner
              cartItems={cartItems}
              cartCount={cartCount}
              cartTotalWeight={cartTotalWeight}
              cartTotals={cartTotals}
              updateCartQty={updateCartQty}
              removeCartItem={removeCartItem}
              onClose={onClose}
              onCheckout={handleCheckout}
            />
          </motion.aside>

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: EASE_OUT_LUXE }}
            onClick={(e) => e.stopPropagation()}
            className="hidden h-full w-full max-w-[440px] flex-col border-l border-white/[0.14] bg-[#0E3E45]/95 backdrop-blur-md sm:flex"
          >
            <CartInner
              cartItems={cartItems}
              cartCount={cartCount}
              cartTotalWeight={cartTotalWeight}
              cartTotals={cartTotals}
              updateCartQty={updateCartQty}
              removeCartItem={removeCartItem}
              onClose={onClose}
              onCheckout={handleCheckout}
            />
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CartInnerProps {
  cartItems: ReturnType<typeof useBullion>['cartItems'];
  cartCount: number;
  cartTotalWeight: number;
  cartTotals: ReturnType<typeof useBullion>['cartTotals'];
  updateCartQty: (key: string, delta: number) => void;
  removeCartItem: (key: string) => void;
  onClose: () => void;
  onCheckout: () => void;
}

function CartInner({
  cartItems,
  cartCount,
  cartTotalWeight,
  cartTotals,
  updateCartQty,
  removeCartItem,
  onClose,
  onCheckout,
}: CartInnerProps) {
  const navigate = useNavigate();

  return (
    <>
      <div className="flex items-center justify-between border-b border-white/[0.14] px-6 py-4 sm:py-5">
        <div>
          <p className="eyebrow text-[#D4B675]">Your Bullion Bag</p>
          <p className="tabular-nums mt-1 text-[12px] text-[#F4F3EF]/62">
            {cartCount} piece(s)
            {cartTotalWeight > 0 ? ` · Total Gold: ${cartTotalWeight}g` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close cart"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.14] text-[#F4F3EF]/75 transition-colors hover:border-white/30 hover:text-[#F4F3EF]"
        >
          <X size={16} strokeWidth={1.25} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        {cartItems.length === 0 ? (
          <div className="flex h-full min-h-[220px] flex-col items-start justify-center py-6">
            <p className="font-display text-[26px] font-normal leading-snug text-[#F4F3EF]">
              Your bullion bag is currently empty.
            </p>
            <p className="mt-3 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/68">
              Explore our certified 24K 995 &amp; 999.9 CertiCard gold coins and bars for insured
              pan-India delivery.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/');
                window.setTimeout(() => {
                  document
                    .getElementById('coins-catalog')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              className="eyebrow mt-7 inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[2px] border border-white/25 px-5 text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
            >
              <span>EXPLORE BULLION</span>
              <ArrowRight size={14} strokeWidth={1.25} />
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.1]">
            {cartItems.map((item) => (
              <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/coins/${item.productId}`);
                  }}
                  className="shrink-0 cursor-pointer"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-[58px] w-[92px] rounded-[2px] object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[14px] font-normal text-[#F4F3EF]">{item.title}</p>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => removeCartItem(item.key)}
                      className="cursor-pointer p-0.5 text-[#F4F3EF]/40 transition-colors hover:text-rose-300"
                    >
                      <Trash2 size={14} strokeWidth={1.25} />
                    </button>
                  </div>
                  <p className="tabular-nums mt-0.5 text-[10.5px] uppercase tracking-[0.12em] text-[#F4F3EF]/55">
                    {item.weight * item.quantity}g net · {formatINR(item.breakdown.liveRatePerGram)}/g
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-[2px] border border-white/[0.16]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => updateCartQty(item.key, -1)}
                        className="cursor-pointer px-2.5 py-1 text-[#F4F3EF]/72 hover:text-[#F4F3EF]"
                      >
                        <Minus size={12} strokeWidth={1.25} />
                      </button>
                      <span className="tabular-nums px-2.5 text-[12px] text-[#F4F3EF]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => updateCartQty(item.key, 1)}
                        className="cursor-pointer px-2.5 py-1 text-[#F4F3EF]/72 hover:text-[#F4F3EF]"
                      >
                        <Plus size={12} strokeWidth={1.25} />
                      </button>
                    </div>
                    <span className="font-sans text-[14px] font-semibold tabular-nums tracking-tight text-white">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="border-t border-white/[0.14] px-6 py-5">
          {/* Itemized live GST summary */}
          <div className="space-y-1.5 pb-3.5 text-[12px]">
            <div className="flex justify-between text-[#F4F3EF]/65">
              <span>Base Gold Value ({cartTotalWeight}g)</span>
              <span className="tabular-nums text-[#F4F3EF]/85">
                {formatINR(cartTotals.baseGold)}
              </span>
            </div>
            <div className="flex justify-between text-[#F4F3EF]/65">
              <span>Minting &amp; CertiCard Charges</span>
              <span className="tabular-nums text-[#F4F3EF]/85">
                {formatINR(cartTotals.making)}
              </span>
            </div>
            <div className="flex justify-between text-[#F4F3EF]/65">
              <span>GST (3%)</span>
              <span className="tabular-nums text-[#F4F3EF]/85">{formatINR(cartTotals.gst)}</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-white/[0.1] pt-3.5">
            <span className="eyebrow text-[#F4F3EF]/78">Total Payable</span>
            <span className="font-sans text-[24px] font-bold tabular-nums tracking-tight text-white">
              {formatINR(cartTotals.total)}
            </span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            className="eyebrow group mt-4 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-[#D4B675] font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
          >
            <span>PROCEED TO CHECKOUT</span>
            <ArrowRight
              size={14}
              strokeWidth={1.25}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
          <p className="mt-2.5 text-center text-[10.5px] font-light tracking-[0.06em] text-[#F4F3EF]/50">
            5-minute rate lock applies at checkout · Fully insured dispatch
          </p>
        </div>
      )}
    </>
  );
}
