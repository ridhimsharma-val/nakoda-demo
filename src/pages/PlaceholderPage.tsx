import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LIVE_GOLD_RATE_24K, GOLD_RATE_TIMESTAMP, formatINR } from '../data/catalog';

interface PlaceholderPageProps {
  variant: 'rates' | 'track' | 'admin';
}

const CONTENT = {
  rates: {
    eyebrow: 'PHASE 2 PREVIEW · BULLION DESK',
    title: 'Live Gold & Silver Rates',
    description:
      'Real-time spot pricing, historical trend charts, and city-wise bullion benchmarks will be enabled here in Phase 2.',
  },
  track: {
    eyebrow: 'INSURED LOGISTICS',
    title: 'Track Your Order',
    description:
      'Enter your Nakoda Bullion consignment code to verify dispatch milestones and tamper-evident CertiCard seal status in Phase 2.',
  },
  admin: {
    eyebrow: 'INTERNAL ACCESS',
    title: 'Nakoda Bullion Console',
    description:
      'Inventory allocations, live rate overrides, and order reconciliation controls are reserved for authorized bullion administrators.',
  },
} as const;

export function PlaceholderPage({ variant }: PlaceholderPageProps) {
  const copy = CONTENT[variant];

  return (
    <main className="relative z-10 flex min-h-[calc(100svh-120px)] items-center py-20 pb-28 lg:pb-20">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl border-t border-white/[0.14] pt-10">
          <p className="eyebrow font-medium text-[#D4B675]">{copy.eyebrow}</p>
          <h1 className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.06] text-[#F4F3EF]">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-[54ch] text-[15px] font-light leading-relaxed text-[#F4F3EF]/76">
            {copy.description}
          </p>

          {variant === 'rates' && (
            <div className="mt-10 grid grid-cols-1 gap-6 border-y border-white/[0.14] py-7 sm:grid-cols-3">
              <div>
                <p className="eyebrow text-[#F4F3EF]/55">24K · 999.9 Gold</p>
                <p className="tabular-nums font-display mt-2 text-[28px] font-normal text-[#F4F3EF]">
                  {formatINR(LIVE_GOLD_RATE_24K)}/g
                </p>
              </div>
              <div>
                <p className="eyebrow text-[#F4F3EF]/55">24K · 995 Coin</p>
                <p className="tabular-nums font-display mt-2 text-[28px] font-normal text-[#F4F3EF]">
                  {formatINR(LIVE_GOLD_RATE_24K * 0.995)}/g
                </p>
              </div>
              <div>
                <p className="eyebrow text-[#F4F3EF]/55">22K · 916 Jewellery</p>
                <p className="tabular-nums font-display mt-2 text-[28px] font-normal text-[#F4F3EF]">
                  {formatINR(LIVE_GOLD_RATE_24K * 0.916)}/g
                </p>
              </div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#F4F3EF]/50 sm:col-span-3">
                {GOLD_RATE_TIMESTAMP}
              </p>
            </div>
          )}

          <Link
            to="/"
            className="eyebrow mt-10 inline-flex h-[46px] items-center gap-2.5 rounded-[2px] border border-white/25 px-6 text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
          >
            <ArrowLeft size={14} strokeWidth={1.25} />
            <span>RETURN TO SHOWCASE</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
