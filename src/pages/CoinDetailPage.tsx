import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  BULLION_PRODUCTS,
  WEIGHT_OPTIONS,
  formatINR,
  getProductById,
  type PurityCode,
  type WeightGrams,
} from '../data/catalog';
import { useBullion } from '../hooks/useLiveGoldRate.js';

interface CoinDetailPageProps {
  onOpenCart: () => void;
}

type GalleryView = 'front' | 'closeup' | 'specs';

export function CoinDetailPage({ onOpenCart }: CoinDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const product = getProductById(id);
  const { calculatePrice, isInStock, addToCart } = useBullion();

  const [selectedWeight, setSelectedWeight] = useState<WeightGrams>(
    product?.defaultWeight ?? 2,
  );
  const [selectedPurity, setSelectedPurity] = useState<PurityCode>(
    product?.defaultPurity ?? '999.9',
  );
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<GalleryView>('front');

  useEffect(() => {
    if (product) {
      setSelectedWeight(product.defaultWeight);
      setSelectedPurity(product.defaultPurity);
      setQty(1);
      setView('front');
    }
  }, [product]);

  if (!product) {
    return (
      <main className="relative z-10 flex min-h-[calc(100svh-140px)] items-center py-20 pb-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <p className="eyebrow text-[#D4B675]">EDITION NOT FOUND</p>
          <h1 className="font-display mt-3 text-[40px] font-normal text-[#F4F3EF]">
            This bullion edition is unavailable.
          </h1>
          <Link
            to="/"
            className="eyebrow mt-8 inline-flex h-[46px] items-center gap-2 rounded-[2px] border border-white/25 px-6 text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
          >
            <ArrowLeft size={14} strokeWidth={1.25} />
            <span>RETURN TO COLLECTION</span>
          </Link>
        </div>
      </main>
    );
  }

  const inStock = isInStock(product.id);
  const breakdown = calculatePrice(selectedWeight, selectedPurity);
  const lineTotal = breakdown.total * qty;

  // Always offer 995 and 999.9 purity options (or 999 when viewing the 2g bar card)
  const purityChoices: PurityCode[] = product.availablePurities.includes('999.9')
    ? product.availablePurities
    : ['995', '999', '999.9'];

  const handleAdd = () => {
    addToCart(product.id, selectedWeight, selectedPurity, qty);
    onOpenCart();
  };

  return (
    <main className="relative z-10 min-h-[calc(100svh-120px)] py-10 pb-28 sm:py-14 lg:pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#F4F3EF]/55">
          <Link to="/" className="transition-colors hover:text-[#F4F3EF]">
            Coins
          </Link>
          <span className="text-white/25">/</span>
          <span className="text-[#F4F3EF]/90">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Clean Showcase Frame + 3 Interactive Angle Thumbnails */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[2px] border border-white/[0.14] bg-[#0E3E45]/45 p-6 sm:p-10">
              {view === 'front' && (
                <img
                  src={product.image}
                  alt={`${product.title} front CertiCard view`}
                  className="max-h-full w-auto max-w-[92%] rounded-[3.7%] object-contain"
                  style={{
                    filter: 'drop-shadow(0 28px 44px rgba(3, 16, 20, 0.6))',
                  }}
                />
              )}

              {view === 'closeup' && (
                <div className="flex h-full w-full flex-col overflow-hidden rounded-[2px] bg-[#0B3238]">
                  <div className="relative flex-1 overflow-hidden">
                    <img
                      src={product.image}
                      alt={`${product.title} macro close-up`}
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: product.closeUpObjectPosition,
                        transform: `scale(${product.closeUpScale})`,
                        transformOrigin: product.closeUpObjectPosition,
                      }}
                    />
                  </div>
                  <div className="border-t border-white/[0.12] bg-[#0B2E34]/95 px-5 py-3.5">
                    <p className="eyebrow text-[10px] text-[#D4B675]">Macro Inspection View</p>
                    <p className="mt-0.5 text-[12px] font-light text-[#F4F3EF]/80">
                      {product.finish} · Precision-minted relief stamping sealed inside airtight
                      capsule.
                    </p>
                  </div>
                </div>
              )}

              {view === 'specs' && (
                <div className="relative flex h-full w-full flex-col justify-center gap-7 overflow-hidden rounded-[2px] bg-[#0B343B]/92 p-6 sm:p-10">
                  {/* Subtle watermark-free card texture background */}
                  <img
                    src={product.image}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -right-16 w-[62%] rounded-[3.7%] opacity-[0.09] blur-[1px]"
                  />

                  <div className="relative z-10">
                    <p className="eyebrow text-[#D4B675]">Assay &amp; Tamper-Seal Specification</p>
                    <h2 className="font-display mt-2 text-[26px] font-normal text-[#F4F3EF]">
                      {selectedWeight}g · 24K {selectedPurity} Fine Gold
                    </h2>
                  </div>

                  <dl className="relative z-10 mt-6 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-white/[0.14] pt-5 text-[12.5px] sm:grid-cols-2">
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Ref. SKU</dt>
                      <dd className="tabular-nums text-[#F4F3EF]">{product.sku}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Net Weight</dt>
                      <dd className="tabular-nums text-[#F4F3EF]">{selectedWeight}.00 gms</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Fineness</dt>
                      <dd className="tabular-nums text-[#F4F3EF]">{selectedPurity} Fine</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Seal Format</dt>
                      <dd className="text-[#F4F3EF]">Tamper-Evident CR80</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Certification</dt>
                      <dd className="text-[#F4F3EF]">BIS Hallmarked</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Mint Origin</dt>
                      <dd className="text-[#F4F3EF]">Nakoda Bullion, India</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Tolerance</dt>
                      <dd className="text-[#F4F3EF]">Zero Negative Weight</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/[0.1] pb-2">
                      <dt className="text-[#F4F3EF]/55">Buyback</dt>
                      <dd className="tabular-nums text-[#F4F3EF]">
                        {formatINR(breakdown.buybackTotal)} (Ind.)
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              {!inStock && (
                <span className="eyebrow absolute left-4 top-4 rounded-[2px] border border-white/25 bg-[#0B2E34]/92 px-3 py-1 text-[#F4F3EF]">
                  Out of Stock
                </span>
              )}
            </div>

            {/* 3 Interactive Thumbnail Angles */}
            <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
              {(
                [
                  { id: 'front', label: 'Front CertiCard' },
                  { id: 'closeup', label: 'Coin / Bar Close-Up' },
                  { id: 'specs', label: 'Assay & Seal Specs' },
                ] as { id: GalleryView; label: string }[]
              ).map((thumb) => {
                const active = view === thumb.id;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setView(thumb.id)}
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-[2px] border text-left transition-colors ${
                      active
                        ? 'border-[#D4B675] bg-[#0E3E45]/65'
                        : 'border-white/[0.14] bg-[#0E3E45]/30 hover:border-white/35'
                    }`}
                  >
                    <div className="relative h-16 w-full overflow-hidden bg-[#0D3940]/60 sm:h-20">
                      {thumb.id === 'front' && (
                        <img
                          src={product.image}
                          alt=""
                          className="h-full w-full object-contain p-2"
                        />
                      )}
                      {thumb.id === 'closeup' && (
                        <img
                          src={product.image}
                          alt=""
                          className="h-full w-full object-cover"
                          style={{
                            objectPosition: product.closeUpObjectPosition,
                            transform: 'scale(2.4)',
                            transformOrigin: product.closeUpObjectPosition,
                          }}
                        />
                      )}
                      {thumb.id === 'specs' && (
                        <div className="flex h-full w-full flex-col justify-center gap-1.5 px-4">
                          <span className="h-px w-3/4 bg-[#D4B675]/65" />
                          <span className="h-px w-full bg-white/25" />
                          <span className="h-px w-2/3 bg-white/20" />
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] sm:text-[10.5px] ${
                        active ? 'text-[#D4B675]' : 'text-[#F4F3EF]/65'
                      }`}
                    >
                      {thumb.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Controls + Transparent Price Breakdown + Add to Cart */}
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/62">
              <span className="border-r border-white/20 pr-2.5 text-[#D4B675]">
                BIS Hallmarked
              </span>
              <span className="border-r border-white/20 pr-2.5">24K {selectedPurity}</span>
              <span>Tamper-Evident CertiCard</span>
            </div>

            <h1 className="font-display mt-4 text-[clamp(2rem,3.6vw,3rem)] font-normal leading-[1.08] text-[#F4F3EF]">
              {selectedWeight}g Gold {product.category === 'bar' ? 'Bar' : 'Coin'} ({selectedPurity})
            </h1>

            <p className="mt-4 text-[14.5px] font-light leading-relaxed text-[#F4F3EF]/76">
              {product.description}
            </p>

            {/* Interactive Weight Selector Pills */}
            <div className="mt-8">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="eyebrow text-[10.5px] text-[#F4F3EF]/58">Select Weight</span>
                <span className="tabular-nums text-[11px] text-[#F4F3EF]/52">
                  Selected: {selectedWeight}g
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {WEIGHT_OPTIONS.map((w) => {
                  const active = w === selectedWeight;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWeight(w)}
                      className={`tabular-nums cursor-pointer rounded-full border px-4 py-1.5 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                          : 'border-white/[0.16] text-[#F4F3EF]/78 hover:border-white/40 hover:text-[#F4F3EF]'
                      }`}
                    >
                      {w}g
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Purity Selector Pills */}
            <div className="mt-6">
              <span className="eyebrow mb-2.5 block text-[10.5px] text-[#F4F3EF]/58">
                Select Purity
              </span>
              <div className="flex flex-wrap gap-2">
                {purityChoices.map((purity) => {
                  const active = purity === selectedPurity;
                  return (
                    <button
                      key={purity}
                      type="button"
                      onClick={() => setSelectedPurity(purity)}
                      className={`tabular-nums cursor-pointer rounded-full border px-4 py-1.5 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                          : 'border-white/[0.16] text-[#F4F3EF]/78 hover:border-white/40 hover:text-[#F4F3EF]'
                      }`}
                    >
                      {purity} Fine
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transparent Bullion Price Breakdown — 1px white/10 hairlines */}
            <div className="mt-8 border-y border-white/[0.1] py-1">
              <div className="flex items-center justify-between border-b border-white/[0.1] py-3.5 text-[13.5px]">
                <span className="font-light text-[#F4F3EF]/72">
                  Base Gold Value{' '}
                  <span className="tabular-nums text-[12px] text-[#F4F3EF]/50">
                    ({selectedWeight}g × {formatINR(breakdown.liveRatePerGram)}/g)
                  </span>
                </span>
                <span className="tabular-nums text-[#F4F3EF]">
                  {formatINR(breakdown.baseGoldValue * qty)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/[0.1] py-3.5 text-[13.5px]">
                <span className="font-light text-[#F4F3EF]/72">Minting &amp; CertiCard Charge</span>
                <span className="tabular-nums text-[#F4F3EF]">
                  {formatINR(breakdown.makingCharge * qty)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-white/[0.1] py-3.5 text-[13.5px]">
                <span className="font-light text-[#F4F3EF]/72">GST (3%)</span>
                <span className="tabular-nums text-[#F4F3EF]">
                  {formatINR(breakdown.gst * qty)}
                </span>
              </div>

              <div className="flex items-baseline justify-between py-4">
                <span className="eyebrow text-[#F4F3EF]/82">Total Payable</span>
                <span className="tabular-nums font-display text-[30px] font-semibold text-[#F4F3EF]">
                  {formatINR(lineTotal)}
                </span>
              </div>
            </div>

            {/* Quantity Stepper + Solid Champagne-Gold CTA */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-[48px] items-center justify-between rounded-[2px] border border-white/[0.18] sm:w-[132px]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-[#F4F3EF]/75 transition-colors hover:text-[#F4F3EF]"
                >
                  <Minus size={14} strokeWidth={1.25} />
                </button>
                <span className="tabular-nums text-[14px] font-medium text-[#F4F3EF]">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="flex h-full w-11 cursor-pointer items-center justify-center text-[#F4F3EF]/75 transition-colors hover:text-[#F4F3EF]"
                >
                  <Plus size={14} strokeWidth={1.25} />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAdd}
                className={`eyebrow group flex h-[48px] flex-1 items-center justify-center gap-2.5 rounded-[2px] px-7 font-semibold transition-colors ${
                  inStock
                    ? 'cursor-pointer bg-[#D4B675] text-[#0E3E45] hover:bg-[#DFC487]'
                    : 'cursor-not-allowed border border-white/20 bg-white/[0.06] text-[#F4F3EF]/40'
                }`}
              >
                <span>{inStock ? 'ADD TO CART' : 'OUT OF STOCK'}</span>
                {inStock && (
                  <ArrowRight
                    size={15}
                    strokeWidth={1.25}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                )}
              </button>
            </div>

            {/* Quiet Trust Row */}
            <div className="mt-7 grid grid-cols-1 gap-3 text-[12px] font-light text-[#F4F3EF]/66 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Lock size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                <span>5-min rate lock at checkout</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                <span>Insured pan-India dispatch</span>
              </div>
            </div>

            {/* Key highlights */}
            <ul className="mt-7 space-y-2 border-t border-white/[0.12] pt-5">
              {product.highlights.map((line) => (
                <li
                  key={line}
                  className="flex items-center gap-2.5 text-[12.5px] font-light text-[#F4F3EF]/72"
                >
                  <ShieldCheck size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]/85" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Minimal Related Editions Row */}
        <section className="mt-20 border-t border-white/[0.14] pt-12">
          <p className="eyebrow text-[#D4B675]">Other CertiCard Denominations</p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {BULLION_PRODUCTS.filter((p) => p.id !== product.id).map((other) => {
              const otherPrice = calculatePrice(other.defaultWeight, other.defaultPurity);
              return (
                <Link
                  key={other.id}
                  to={`/coins/${other.id}`}
                  className="group flex flex-col justify-between rounded-[2px] border border-white/[0.14] bg-[#0E3E45]/30 p-4 transition-colors hover:border-white/30 hover:bg-[#0E3E45]/52"
                >
                  <img
                    src={other.image}
                    alt={other.title}
                    className="w-full rounded-[3.7%] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="mt-3">
                    <p className="font-display text-[17px] font-normal text-[#F4F3EF]">
                      {other.shortLabel}
                    </p>
                    <p className="tabular-nums mt-0.5 text-[11px] text-[#F4F3EF]/58">
                      {other.defaultPurity} · {formatINR(otherPrice.total)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
