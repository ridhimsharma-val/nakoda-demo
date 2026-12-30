import { Link } from 'react-router-dom';
import { formatINR } from '../data/catalog';
import { useBullion } from '../hooks/useLiveGoldRate.js';

export function TopRateBar() {
  const { rates } = useBullion();

  return (
    <Link
      to="/rates"
      aria-label="View live gold and bullion rates"
      className="group relative z-50 block w-full border-b border-white/[0.14] bg-[#0E3E45] transition-colors duration-200 hover:bg-[#11474F]"
    >
      <div className="mx-auto flex min-h-9 max-w-[1440px] items-center justify-center gap-2.5 px-4 py-1.5 text-center sm:px-6 lg:px-10">
        <span
          aria-hidden="true"
          className="live-dot inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"
        />

        {/* Desktop / tablet full string */}
        <p className="hidden text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#F4F3EF]/85 transition-colors group-hover:text-[#F4F3EF] sm:block lg:text-[11px] lg:tracking-[0.16em]">
          <span>LIVE GOLD RATE: </span>
          <span className="tabular-nums text-[#F4F3EF]">{formatINR(rates.gold999)}/g</span>
          <span> (24K 999.9)</span>
          <span className="mx-2 text-white/30">·</span>
          <span>BIS HALLMARKED</span>
          <span className="mx-2 hidden text-white/30 md:inline">·</span>
          <span className="hidden md:inline">INSURED PAN-INDIA DELIVERY</span>
          <span className="mx-2 hidden text-white/30 xl:inline">·</span>
          <span className="hidden xl:inline">WWW.NAKODABULLION.COM</span>
        </p>

        {/* Compact mobile string — prevents overflow on narrow viewports */}
        <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#F4F3EF]/90 sm:hidden">
          <span>LIVE GOLD: </span>
          <span className="tabular-nums text-[#F4F3EF]">{formatINR(rates.gold999)}/g</span>
          <span> (24K 999.9)</span>
          <span className="mx-1.5 text-white/30">·</span>
          <span>BIS HALLMARKED</span>
        </p>
      </div>
    </Link>
  );
}
