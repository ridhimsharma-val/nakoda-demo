import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  BULLION_PRODUCTS,
  WEIGHT_OPTIONS,
  formatINR,
  type ProductCategory,
  type WeightGrams,
} from '../data/catalog';
import { useBullion } from '../hooks/useLiveGoldRate.js';

interface CoinsCatalogSectionProps {
  onAddedToCart: () => void;
}

type CategoryFilter = 'all' | ProductCategory;
type WeightFilter = 'all' | WeightGrams;

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'coin', label: 'Gold Coins' },
  { id: 'bar', label: 'Gold Bars' },
];

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export function CoinsCatalogSection({ onAddedToCart }: CoinsCatalogSectionProps) {
  const { calculatePrice, isInStock, addToCart } = useBullion();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [weightFilter, setWeightFilter] = useState<WeightFilter>('all');

  const filteredProducts = useMemo(() => {
    // Balanced 4-card signature row by default (eliminating 2-card orphan row);
    // 1g and 20g remain instantly accessible via weight filter pills or category tabs.
    if (category === 'all' && weightFilter === 'all') {
      return BULLION_PRODUCTS.filter((product) => product.featuredDefault);
    }

    return BULLION_PRODUCTS.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (weightFilter !== 'all' && product.defaultWeight !== weightFilter) return false;
      return true;
    });
  }, [category, weightFilter]);

  return (
    <section
      id="coins-catalog"
      className="scroll-mt-24 border-t border-white/[0.12] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Centered Heading & Gold Subtitle */}
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow font-medium text-[#D4B675]">
            DIRECT FROM NAKODA BULLION · CERTIFIED 995 &amp; 999.9 PURITY
          </p>
          <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#F4F3EF]">
            Shop Nakoda Gold Coins &amp; Bars
          </h2>
        </div>

        {/* Clean compact centered filter pills */}
        <div className="mt-8 flex flex-col items-center gap-3.5">
          <div
            role="tablist"
            aria-label="Filter bullion category"
            className="inline-flex flex-wrap items-center justify-center gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 focus:outline-none ${
                    active
                      ? 'border-[#D4B675] bg-[#D4B675] text-[#0B2428]'
                      : 'border-white/15 bg-[#0B2D33]/45 text-[#F4F3EF]/80 backdrop-blur-sm hover:border-white/35 hover:text-[#F4F3EF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 font-sans text-[10.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/55">
              Weight
            </span>
            <button
              type="button"
              onClick={() => setWeightFilter('all')}
              className={`cursor-pointer rounded-full border px-3 py-1 font-sans text-[11px] font-medium transition-colors duration-200 ${
                weightFilter === 'all'
                  ? 'border-[#D4B675] bg-[#D4B675]/20 text-[#D4B675]'
                  : 'border-white/15 bg-[#0B2D33]/40 text-[#F4F3EF]/72 backdrop-blur-sm hover:border-white/35 hover:text-[#F4F3EF]'
              }`}
            >
              Featured (4)
            </button>
            {WEIGHT_OPTIONS.map((w) => {
              const active = weightFilter === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeightFilter(w)}
                  className={`tabular-nums cursor-pointer rounded-full border px-3 py-1 font-sans text-[11px] font-medium transition-colors duration-200 ${
                    active
                      ? 'border-[#D4B675] bg-[#D4B675]/20 text-[#D4B675]'
                      : 'border-white/15 bg-[#0B2D33]/40 text-[#F4F3EF]/72 backdrop-blur-sm hover:border-white/35 hover:text-[#F4F3EF]'
                  }`}
                >
                  {w}g
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 4-column desktop luxury frosted-teal product cards */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-sans text-[18px] font-normal text-[#F4F3EF]/85">
              No editions match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setWeightFilter('all');
              }}
              className="eyebrow mt-5 cursor-pointer border-b border-[#D4B675] pb-1 text-[#D4B675]"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div
            className={`mt-12 grid gap-5 ${
              filteredProducts.length === 1
                ? 'mx-auto max-w-sm grid-cols-1'
                : filteredProducts.length === 2
                  ? 'mx-auto max-w-2xl grid-cols-1 sm:grid-cols-2'
                  : filteredProducts.length === 3
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const inStock = isInStock(product.id);
                const price = calculatePrice(product.defaultWeight, product.defaultPurity);

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: EASE_OUT_LUXE }}
                    className={`group flex flex-col justify-between rounded-md border border-white/15 bg-[#0B2D33]/55 p-5 backdrop-blur-md transition-all duration-200 ${
                      inStock ? 'hover:border-[#D4B675]/45' : 'opacity-60'
                    }`}
                  >
                    <div>
                      {/* Clean CertiCard visual — NO overlay badges unless Out of Stock */}
                      <Link
                        to={`/coins/${product.id}`}
                        className="relative mb-5 block overflow-hidden rounded-[4px] py-2"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          loading="lazy"
                          className={`mx-auto block w-full rounded-[3.7%] object-cover drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out ${
                            inStock ? 'group-hover:scale-[1.03]' : 'grayscale-[30%]'
                          }`}
                        />

                        {!inStock && (
                          <span className="absolute left-2 top-2 rounded-[2px] border border-white/25 bg-[#07262B]/90 px-2.5 py-1 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#F4F3EF]">
                            Out of Stock
                          </span>
                        )}
                      </Link>

                      <Link to={`/coins/${product.id}`} className="block">
                        <h3 className="font-sans text-[16px] font-semibold leading-snug text-white transition-colors group-hover:text-[#D4B675]">
                          {product.title}
                        </h3>
                      </Link>

                      <p className="tabular-nums mt-1.5 font-sans text-[12px] font-normal text-[#F4F3EF]/62">
                        Weight: {product.defaultWeight} {product.defaultWeight === 1 ? 'gm' : 'gms'}{' '}
                        · Purity: {product.defaultPurity}
                      </p>

                      <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-white/10 pt-3.5">
                        <p className="font-sans text-[22px] font-semibold tracking-tight tabular-nums text-white">
                          {formatINR(price.total)}
                        </p>
                        <span className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#F4F3EF]/50">
                          Incl. 3% GST
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={() => {
                        addToCart(product.id, product.defaultWeight, product.defaultPurity, 1);
                        onAddedToCart();
                      }}
                      className={`mt-5 w-full rounded-[4px] py-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        inStock
                          ? 'cursor-pointer bg-[#D4B675] text-[#0B2428] hover:bg-[#E1C688]'
                          : 'cursor-not-allowed border border-white/15 bg-white/[0.06] text-[#F4F3EF]/40'
                      }`}
                    >
                      {inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
                    </button>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/rates"
            className="eyebrow inline-flex items-center gap-2 border-b border-white/25 pb-1 text-[#F4F3EF]/82 transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
          >
            <span>VIEW FULL LIVE RATE SHEET (1G – 20G)</span>
            <ArrowRight size={13} strokeWidth={1.25} />
          </Link>
        </div>
      </div>
    </section>
  );
}
