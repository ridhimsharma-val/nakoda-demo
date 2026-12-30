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
    return BULLION_PRODUCTS.filter((product) => {
      if (category !== 'all' && product.category !== category) return false;
      if (weightFilter !== 'all' && product.defaultWeight !== weightFilter) return false;
      return true;
    });
  }, [category, weightFilter]);

  return (
    <section
      id="coins-catalog"
      className="scroll-mt-24 border-t border-white/[0.14] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow font-medium text-[#D4B675]">
              DIRECT FROM NAKODA BULLION · CERTIFIED 995 &amp; 999.9 PURITY
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#F4F3EF]">
              Shop Nakoda Gold Coins &amp; Bars
            </h2>
          </div>

          <Link
            to="/rates"
            className="eyebrow inline-flex w-fit items-center gap-2 border-b border-white/25 pb-1 text-[#F4F3EF]/80 transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
          >
            <span>VIEW LIVE RATE SHEET</span>
            <ArrowRight size={13} strokeWidth={1.25} />
          </Link>
        </div>

        {/* Minimal filter tabs + tiny rounded-full weight pills */}
        <div className="mt-10 flex flex-col gap-5 border-b border-white/[0.14] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter bullion category" className="flex items-center gap-7">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={`eyebrow relative cursor-pointer pb-2 transition-colors duration-200 focus:outline-none ${
                    active ? 'text-[#D4B675]' : 'text-[#F4F3EF]/65 hover:text-[#F4F3EF]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[-1px] left-0 right-0 h-px bg-[#D4B675]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-1 text-[#F4F3EF]/48">Weight</span>
            <button
              type="button"
              onClick={() => setWeightFilter('all')}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors duration-200 ${
                weightFilter === 'all'
                  ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                  : 'border-white/[0.14] text-[#F4F3EF]/72 hover:border-white/35 hover:text-[#F4F3EF]'
              }`}
            >
              All
            </button>
            {WEIGHT_OPTIONS.map((w) => {
              const active = weightFilter === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeightFilter(w)}
                  className={`tabular-nums cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors duration-200 ${
                    active
                      ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                      : 'border-white/[0.14] text-[#F4F3EF]/72 hover:border-white/35 hover:text-[#F4F3EF]'
                  }`}
                >
                  {w}g
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 4-column desktop grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-[24px] font-normal text-[#F4F3EF]/85">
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
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                    className={`group flex flex-col justify-between rounded-[2px] border border-white/[0.14] bg-[#0E3E45]/38 transition-colors duration-200 ${
                      inStock ? 'hover:border-white/30 hover:bg-[#0E3E45]/58' : 'opacity-60'
                    }`}
                  >
                    <div>
                      {/* Watermark-free CertiCard visual */}
                      <Link
                        to={`/coins/${product.id}`}
                        className="relative block overflow-hidden border-b border-white/[0.1] bg-[#0D3940]/45 px-5 py-7"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          loading="lazy"
                          className={`mx-auto block w-full max-w-[260px] rounded-[3.7%] object-cover transition-transform duration-500 ease-out ${
                            inStock ? 'group-hover:scale-[1.04]' : 'grayscale-[25%]'
                          }`}
                          style={{
                            filter: 'drop-shadow(0 16px 26px rgba(3, 16, 20, 0.55))',
                          }}
                        />

                        {!inStock ? (
                          <span className="eyebrow absolute left-3 top-3 rounded-[2px] border border-white/25 bg-[#0B2E34]/90 px-2.5 py-1 text-[9.5px] font-medium text-[#F4F3EF]/85">
                            Out of Stock
                          </span>
                        ) : !product.matchesExactCardWeight ? (
                          <span className="tabular-nums absolute left-3 top-3 rounded-[2px] border border-white/[0.14] bg-[#0B2E34]/82 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/72">
                            {product.defaultWeight}g · Rep. Card
                          </span>
                        ) : null}
                      </Link>

                      <div className="p-5 pb-4">
                        <p className="tabular-nums text-[10.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/55">
                          {product.defaultWeight}g · 24K {product.defaultPurity} Purity
                        </p>

                        <Link to={`/coins/${product.id}`} className="block">
                          <h3 className="font-display mt-2 text-[22px] font-normal leading-snug text-[#F4F3EF] transition-colors group-hover:text-[#F4F3EF]">
                            {product.title}
                          </h3>
                        </Link>

                        <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-white/[0.1] pt-3.5">
                          <p className="tabular-nums font-display text-[24px] font-normal text-[#F4F3EF]">
                            {formatINR(price.total)}
                          </p>
                          <span className="text-[10px] uppercase tracking-[0.1em] text-[#F4F3EF]/48">
                            Incl. 3% GST
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 border-t border-white/[0.14]">
                      <Link
                        to={`/coins/${product.id}`}
                        className="eyebrow flex h-[42px] items-center justify-center border-r border-white/[0.14] px-2 text-[10px] font-medium text-[#F4F3EF]/80 transition-colors hover:bg-white/[0.04] hover:text-[#F4F3EF]"
                      >
                        VIEW DETAILS
                      </Link>

                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => {
                          addToCart(product.id, product.defaultWeight, product.defaultPurity, 1);
                          onAddedToCart();
                        }}
                        className={`eyebrow flex h-[42px] items-center justify-center px-2 text-[10px] font-semibold transition-colors ${
                          inStock
                            ? 'cursor-pointer text-[#D4B675] hover:bg-[#D4B675] hover:text-[#0E3E45]'
                            : 'cursor-not-allowed text-[#F4F3EF]/35'
                        }`}
                      >
                        {inStock ? 'ADD TO CART' : 'UNAVAILABLE'}
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
