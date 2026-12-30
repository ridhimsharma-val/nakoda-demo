import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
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

const SEAL_CHECKLIST = [
  'Intact heat-bonded turquoise CR80 blister perimeter with no edge lift.',
  'Matching engraved weight & fineness inside the capsule vs. printed card.',
  'Serialized BIS hallmark invoice enclosed inside tamper-evident mailer.',
  'Zero clouding or micro-scratches on the airtight central capsule dome.',
];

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
            className="eyebrow mt-8 inline-flex h-[46px] items-center gap-2 rounded-[4px] border border-white/25 bg-[#08272C]/55 px-6 text-[#F4F3EF] backdrop-blur-md transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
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
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 font-sans text-[11px] uppercase tracking-[0.14em] text-[#F4F3EF]/65"
        >
          <Link to="/" className="transition-colors hover:text-[#F4F3EF]">
            Coins
          </Link>
          <span className="text-white/30">/</span>
          <span className="text-[#F4F3EF]">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Frosted Showcase Frame + 3 Styled Thumbnails */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md border border-white/15 bg-[#08272C]/55 p-6 backdrop-blur-md sm:p-10">
              {view === 'front' && (
                <img
                  src={product.image}
                  alt={`${product.title} front CertiCard view`}
                  className="max-h-full w-auto max-w-[92%] rounded-[3.7%] object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.58)]"
                />
              )}

              {view === 'closeup' && (
                <div className="flex h-full w-full flex-col overflow-hidden rounded-[4px] border border-white/12 bg-[#07262B]">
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
                  <div className="border-t border-white/12 bg-[#07262B]/95 px-5 py-3.5">
                    <p className="eyebrow text-[10px] text-[#D4B675]">Macro Inspection View</p>
                    <p className="mt-0.5 font-sans text-[12px] font-light text-[#F4F3EF]/80">
                      {product.finish} · Precision-minted relief stamping sealed inside airtight
                      capsule.
                    </p>
                  </div>
                </div>
              )}

              {view === 'specs' && (
                <div className="relative flex h-full w-full flex-col justify-between overflow-y-auto rounded-[4px] border border-[#D4B675]/30 bg-[#072429]/92 p-5 sm:p-7">
                  {/* Subtle certification header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4B675]/55 bg-[#D4B675]/10 text-[#D4B675]">
                        <Award size={20} strokeWidth={1.25} />
                      </span>
                      <div>
                        <p className="eyebrow text-[10px] text-[#D4B675]">
                          Assay &amp; Tamper-Seal Certificate
                        </p>
                        <h2 className="mt-0.5 font-sans text-[18px] font-semibold text-white">
                          {selectedWeight}g · 24K {selectedPurity} Fine Gold
                        </h2>
                      </div>
                    </div>

                    <span className="rounded-full border border-[#D4B675]/50 bg-[#D4B675]/10 px-3 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4B675]">
                      BIS Hallmarked
                    </span>
                  </div>

                  {/* Structured Weight & Fineness Table */}
                  <dl className="my-4 grid grid-cols-1 gap-x-8 gap-y-2.5 font-sans text-[12.5px] sm:grid-cols-2">
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Reference SKU</dt>
                      <dd className="tabular-nums font-medium text-white">{product.sku}</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Net Weight</dt>
                      <dd className="tabular-nums font-medium text-white">
                        {selectedWeight}.000 gms
                      </dd>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Certified Fineness</dt>
                      <dd className="tabular-nums font-medium text-white">{selectedPurity} Fine</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Seal Format</dt>
                      <dd className="font-medium text-white">CR80 Blister Card</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Assay Standard</dt>
                      <dd className="font-medium text-white">BIS 916 / 999.9 Ready</dd>
                    </div>
                    <div className="flex justify-between border-b border-white/10 pb-2">
                      <dt className="text-[#F4F3EF]/58">Ind. Buyback Value</dt>
                      <dd className="tabular-nums font-semibold text-[#D4B675]">
                        {formatINR(breakdown.buybackTotal)}
                      </dd>
                    </div>
                  </dl>

                  {/* Tamper-Evident Verification Checklist */}
                  <div className="rounded-[4px] border border-white/10 bg-[#0B2D33]/55 p-4">
                    <p className="eyebrow mb-2.5 text-[9.5px] text-[#D4B675]">
                      Tamper-Evident Blister Verification Checklist
                    </p>
                    <ul className="space-y-1.5 font-sans text-[11.5px] font-light text-[#F4F3EF]/82">
                      {SEAL_CHECKLIST.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <Check
                            size={13}
                            strokeWidth={1.5}
                            className="mt-0.5 shrink-0 text-[#D4B675]"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {!inStock && (
                <span className="eyebrow absolute left-4 top-4 rounded-[2px] border border-white/25 bg-[#07262B]/92 px-3 py-1 text-[#F4F3EF]">
                  Out of Stock
                </span>
              )}
            </div>

            {/* 3 Interactive Thumbnail Angles — 3rd thumbnail now renders a rich mini Assay Certificate graphic */}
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
                    className={`flex cursor-pointer flex-col overflow-hidden rounded-md border text-left backdrop-blur-md transition-colors ${
                      active
                        ? 'border-[#D4B675] bg-[#08272C]/75'
                        : 'border-white/15 bg-[#08272C]/45 hover:border-white/35'
                    }`}
                  >
                    <div className="relative h-16 w-full overflow-hidden bg-[#072429]/75 sm:h-20">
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
                        <div className="flex h-full w-full items-center justify-center p-2">
                          <div className="flex h-full w-full max-w-[140px] flex-col justify-between rounded-[3px] border border-[#D4B675]/45 bg-[#0B2D33]/85 px-2.5 py-2">
                            <div className="flex items-center justify-between gap-1">
                              <span className="inline-flex items-center gap-1 font-sans text-[8px] font-semibold uppercase tracking-[0.12em] text-[#D4B675]">
                                <Award size={10} strokeWidth={1.5} />
                                <span>BIS ASSAY</span>
                              </span>
                              <span className="h-2.5 w-2.5 rounded-full border border-[#D4B675]/60 bg-[#D4B675]/20" />
                            </div>
                            <div className="space-y-1">
                              <span className="block h-[1.5px] w-full bg-white/25" />
                              <span className="block h-[1.5px] w-4/5 bg-white/18" />
                            </div>
                            <span className="tabular-nums font-sans text-[7.5px] font-medium uppercase tracking-[0.12em] text-[#F4F3EF]/70">
                              {selectedWeight}G · {selectedPurity} SEALED
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-2 font-sans text-[10px] font-medium uppercase tracking-[0.12em] sm:text-[10.5px] ${
                        active ? 'text-[#D4B675]' : 'text-[#F4F3EF]/72'
                      }`}
                    >
                      {thumb.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Frosted-Teal Purchase Panel */}
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="rounded-md border border-white/15 bg-[#08272C]/60 p-6 backdrop-blur-md sm:p-8">
              <div className="flex flex-wrap items-center gap-2 font-sans text-[10.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/65">
                <span className="border-r border-white/20 pr-2.5 text-[#D4B675]">
                  BIS Hallmarked
                </span>
                <span className="border-r border-white/20 pr-2.5">24K {selectedPurity}</span>
                <span>Tamper-Evident CertiCard</span>
              </div>

              <h1 className="font-display mt-4 text-[clamp(1.95rem,3.3vw,2.75rem)] font-normal leading-[1.08] text-[#F4F3EF]">
                {selectedWeight}g Gold {product.category === 'bar' ? 'Bar' : 'Coin'} ({selectedPurity})
              </h1>

              <p className="mt-3.5 font-sans text-[14px] font-light leading-relaxed text-[#F4F3EF]/78">
                {product.description}
              </p>

              {/* Interactive Weight Selector Pills */}
              <div className="mt-7">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="eyebrow text-[10.5px] text-[#F4F3EF]/62">Select Weight</span>
                  <span className="tabular-nums font-sans text-[11px] text-[#F4F3EF]/56">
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
                        className={`tabular-nums cursor-pointer rounded-full border px-4 py-1.5 font-sans text-[12px] font-medium transition-colors ${
                          active
                            ? 'border-[#D4B675] bg-[#D4B675] text-[#0B2428]'
                            : 'border-white/[0.18] text-[#F4F3EF]/80 hover:border-white/40 hover:text-[#F4F3EF]'
                        }`}
                      >
                        {w}g
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Purity Selector Pills */}
              <div className="mt-5">
                <span className="eyebrow mb-2.5 block text-[10.5px] text-[#F4F3EF]/62">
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
                        className={`tabular-nums cursor-pointer rounded-full border px-4 py-1.5 font-sans text-[12px] font-medium transition-colors ${
                          active
                            ? 'border-[#D4B675] bg-[#D4B675] text-[#0B2428]'
                            : 'border-white/[0.18] text-[#F4F3EF]/80 hover:border-white/40 hover:text-[#F4F3EF]'
                        }`}
                      >
                        {purity} Fine
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Transparent Bullion Price Breakdown — 1px white/10 hairlines */}
              <div className="mt-7 border-y border-white/10 py-1 font-sans">
                <div className="flex items-center justify-between border-b border-white/10 py-3 text-[13.5px]">
                  <span className="font-light text-[#F4F3EF]/76">
                    Base Gold Value{' '}
                    <span className="tabular-nums text-[12px] text-[#F4F3EF]/55">
                      ({selectedWeight}g × {formatINR(breakdown.liveRatePerGram)}/g)
                    </span>
                  </span>
                  <span className="font-sans font-semibold tabular-nums tracking-tight text-white">
                    {formatINR(breakdown.baseGoldValue * qty)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 py-3 text-[13.5px]">
                  <span className="font-light text-[#F4F3EF]/76">Minting &amp; CertiCard Charge</span>
                  <span className="font-sans font-semibold tabular-nums tracking-tight text-white">
                    {formatINR(breakdown.makingCharge * qty)}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-white/10 py-3 text-[13.5px]">
                  <span className="font-light text-[#F4F3EF]/76">GST (3%)</span>
                  <span className="font-sans font-semibold tabular-nums tracking-tight text-white">
                    {formatINR(breakdown.gst * qty)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between py-4">
                  <span className="eyebrow text-[#F4F3EF]/85">Total Payable</span>
                  <span className="font-sans text-3xl font-bold tabular-nums tracking-tight text-white">
                    {formatINR(lineTotal)}
                  </span>
                </div>
              </div>

              {/* Quantity Stepper + Solid Champagne-Gold CTA */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="inline-flex h-[48px] items-center justify-between rounded-[4px] border border-white/[0.18] bg-[#07262B]/55 sm:w-[132px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-[#F4F3EF]/75 transition-colors hover:text-[#F4F3EF]"
                  >
                    <Minus size={14} strokeWidth={1.25} />
                  </button>
                  <span className="tabular-nums font-sans text-[14px] font-semibold text-white">
                    {qty}
                  </span>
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
                  className={`eyebrow group flex h-[48px] flex-1 items-center justify-center gap-2.5 rounded-[4px] px-7 font-semibold transition-colors ${
                    inStock
                      ? 'cursor-pointer bg-[#D4B675] text-[#0B2428] hover:bg-[#E1C688]'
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
              <div className="mt-6 grid grid-cols-1 gap-3 font-sans text-[12px] font-light text-[#F4F3EF]/70 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Lock size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                  <span>5-min rate lock at checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                  <span>Insured pan-India dispatch</span>
                </div>
              </div>

              <ul className="mt-6 space-y-2 border-t border-white/12 pt-5 font-sans">
                {product.highlights.map((line) => (
                  <li
                    key={line}
                    className="flex items-center gap-2.5 text-[12.5px] font-light text-[#F4F3EF]/74"
                  >
                    <ShieldCheck size={14} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Related Editions Row */}
        <section className="mt-20 border-t border-white/15 pt-12">
          <p className="eyebrow text-[#D4B675]">Other CertiCard Denominations</p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {BULLION_PRODUCTS.filter((p) => p.id !== product.id).map((other) => {
              const otherPrice = calculatePrice(other.defaultWeight, other.defaultPurity);
              return (
                <Link
                  key={other.id}
                  to={`/coins/${other.id}`}
                  className="group flex flex-col justify-between rounded-md border border-white/15 bg-[#0B2D33]/50 p-4 backdrop-blur-md transition-colors hover:border-[#D4B675]/45"
                >
                  <img
                    src={other.image}
                    alt={other.title}
                    className="w-full rounded-[3.7%] object-cover drop-shadow-[0_10px_18px_rgba(0,0,0,0.42)] transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="mt-3">
                    <p className="font-sans text-[14px] font-semibold text-white">
                      {other.shortLabel}
                    </p>
                    <p className="tabular-nums mt-0.5 font-sans text-[11.5px] text-[#F4F3EF]/65">
                      {other.defaultPurity} ·{' '}
                      <span className="font-semibold text-white">
                        {formatINR(otherPrice.total)}
                      </span>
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
