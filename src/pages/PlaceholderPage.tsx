import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { useLiveGoldRate } from '../hooks/useLiveGoldRate.js';

interface PlaceholderPageProps {
  variant: 'track' | 'admin' | 'checkout';
}

const CONTENT = {
  track: {
    eyebrow: 'INSURED LOGISTICS',
    title: 'Track Your Order',
    description:
      'Enter your Nakoda Bullion consignment code to verify dispatch milestones and tamper-evident CertiCard seal status in Phase 4.',
  },
  admin: {
    eyebrow: 'INTERNAL ACCESS · PHASE 5',
    title: 'Nakoda Bullion Console',
    description:
      'Live rate overrides, making-charge configuration, stock availability toggles, and order reconciliation controls arrive here in Phase 5.',
  },
  checkout: {
    eyebrow: 'PHASE 3 PREVIEW · SECURE CHECKOUT',
    title: 'Checkout & 5-Minute Rate Lock',
    description:
      'Your selected bullion bag is saved and dynamically priced with live rates and 3% GST. Insured checkout and rate-lock timer arrive in Phase 3.',
  },
} as const;

export function PlaceholderPage({ variant }: PlaceholderPageProps) {
  const copy = CONTENT[variant];
  const { cartCount, cartTotalWeight, cartTotals } = useLiveGoldRate();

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

          {variant === 'checkout' && cartCount > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-5 border-y border-white/[0.14] py-6 sm:grid-cols-3">
              <div>
                <p className="eyebrow text-[#F4F3EF]/52">Items</p>
                <p className="tabular-nums font-display mt-1.5 text-[24px] text-[#F4F3EF]">
                  {cartCount} ({cartTotalWeight}g)
                </p>
              </div>
              <div>
                <p className="eyebrow text-[#F4F3EF]/52">GST (3%)</p>
                <p className="tabular-nums font-display mt-1.5 text-[24px] text-[#F4F3EF]">
                  {formatINR(cartTotals.gst)}
                </p>
              </div>
              <div>
                <p className="eyebrow text-[#F4F3EF]/52">Total Payable</p>
                <p className="tabular-nums font-display mt-1.5 text-[24px] text-[#F4F3EF]">
                  {formatINR(cartTotals.total)}
                </p>
              </div>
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
