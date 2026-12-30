import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Search, Minus, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  BULLION_EDITIONS,
  FINE_JEWELLERY_LOOKBOOK,
  calculateEditionPrice,
  formatINR,
  type WeightGrams,
} from '../data/catalog';

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export interface CartItem {
  key: string;
  editionId: string;
  title: string;
  purity: string;
  weight: WeightGrams;
  unitPrice: number;
  quantity: number;
  image: string;
}

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bullion = BULLION_EDITIONS.map((item) => ({
      id: item.id,
      title: item.title,
      meta: `${item.purity} · CertiCard`,
      price: `${formatINR(calculateEditionPrice(item.defaultWeight, item.rateMultiplier))} (2g)`,
      image: item.image,
      target: 'coins-catalog',
    }));
    const jewellery = FINE_JEWELLERY_LOOKBOOK.map((item) => ({
      id: item.id,
      title: item.title,
      meta: `${item.purity} · ${item.weightLabel}`,
      price: item.code,
      image: item.image,
      target: 'lookbook',
    }));
    const all = [...bullion, ...jewellery];
    if (!q) return all.slice(0, 4);
    return all.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) || entry.meta.toLowerCase().includes(q),
    );
  }, [query]);

  const jumpTo = (target: string) => {
    onClose();
    navigate('/');
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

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
          transition={{ duration: 0.25, ease: EASE_OUT_LUXE }}
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#09282D]/70 px-4 pt-20 backdrop-blur-md sm:pt-28"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: EASE_OUT_LUXE }}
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
                placeholder="Search 995 coins, 999 bars, mangalsutras..."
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
                {query.trim() ? 'Matching Editions' : 'Featured Editions'}
              </p>

              {results.length === 0 ? (
                <p className="py-6 text-[13px] font-light text-[#F4F3EF]/60">
                  No matching pieces found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.1]">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => jumpTo(entry.target)}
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
                        <span className="tabular-nums shrink-0 text-[12px] text-[#F4F3EF]/75">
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
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
}

export function CartDrawer({ open, items, onClose, onUpdateQty }: CartDrawerProps) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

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
          transition={{ duration: 0.25, ease: EASE_OUT_LUXE }}
          className="fixed inset-0 z-[70] flex justify-end bg-[#09282D]/65 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: EASE_OUT_LUXE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[420px] flex-col border-l border-white/[0.14] bg-[#0E3E45]/95 backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b border-white/[0.14] px-6 py-5">
              <div>
                <p className="eyebrow text-[#D4B675]">Your Bag</p>
                <p className="tabular-nums mt-1 text-[12px] text-[#F4F3EF]/60">
                  {items.reduce((acc, i) => acc + i.quantity, 0)} selected piece(s)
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

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-start justify-center">
                  <p className="font-display text-[26px] font-normal leading-snug text-[#F4F3EF]">
                    Your bullion bag is currently empty.
                  </p>
                  <p className="mt-3 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/68">
                    Select any 24K 995 coin or 999 bar edition from the collection below to add it
                    for insured pan-India dispatch.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      document
                        .getElementById('coins-catalog')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="eyebrow mt-7 inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[2px] border border-white/25 px-5 text-[#F4F3EF] transition-colors hover:border-white/50"
                  >
                    <span>EXPLORE BULLION</span>
                    <ArrowRight size={14} strokeWidth={1.25} />
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-white/[0.12]">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-14 w-[88px] shrink-0 rounded-[2px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-normal text-[#F4F3EF]">{item.title}</p>
                        <p className="tabular-nums mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#F4F3EF]/55">
                          {item.weight}g · {item.purity}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-[2px] border border-white/[0.14]">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.title}`}
                              onClick={() => onUpdateQty(item.key, -1)}
                              className="cursor-pointer px-2 py-1 text-[#F4F3EF]/70 hover:text-[#F4F3EF]"
                            >
                              <Minus size={12} strokeWidth={1.25} />
                            </button>
                            <span className="tabular-nums px-2.5 text-[12px] text-[#F4F3EF]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.title}`}
                              onClick={() => onUpdateQty(item.key, 1)}
                              className="cursor-pointer px-2 py-1 text-[#F4F3EF]/70 hover:text-[#F4F3EF]"
                            >
                              <Plus size={12} strokeWidth={1.25} />
                            </button>
                          </div>
                          <span className="tabular-nums text-[13.5px] font-medium text-[#F4F3EF]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-white/[0.14] px-6 py-5">
                <div className="flex items-baseline justify-between">
                  <span className="eyebrow text-[#F4F3EF]/65">Estimated Total</span>
                  <span className="tabular-nums font-display text-[24px] font-normal text-[#F4F3EF]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-light text-[#F4F3EF]/55">
                  Indicative pre-GST bullion estimate. Live checkout arrives in Phase 2.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="eyebrow mt-4 flex h-[46px] w-full cursor-pointer items-center justify-center rounded-[2px] bg-[#D4B675] font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
                >
                  CONTINUE BROWSING
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
