import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Clock,
  RefreshCw,
  ShieldCheck,
  ReceiptText,
} from 'lucide-react';
import { BULLION_PRODUCTS, formatINR } from '../data/catalog';
import { useLiveGoldRate } from '../hooks/useLiveGoldRate.js';

function ChangeBadge({ value, pct }: { value: number; pct: number }) {
  const positive = value >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={`tabular-nums inline-flex items-center gap-1 text-[12px] font-medium ${
        positive ? 'text-emerald-300/90' : 'text-rose-300/90'
      }`}
    >
      <Icon size={13} strokeWidth={1.25} />
      <span>
        {positive ? '+' : ''}
        {formatINR(value, Math.abs(value) < 5 ? 1 : 0)} ({positive ? '+' : ''}
        {pct.toFixed(2)}%)
      </span>
    </span>
  );
}

export function RatesPage() {
  const {
    rates,
    source,
    updatedLabel,
    isPolling,
    refreshRates,
    calculatePrice,
    showToast,
  } = useLiveGoldRate();

  const [mobile, setMobile] = useState('');
  const [targetRate, setTargetRate] = useState('');
  const [alertError, setAlertError] = useState('');

  const handleAlertSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setAlertError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setAlertError('');
    const targetMsg = targetRate.trim()
      ? ` when 24K hits ${formatINR(Number(targetRate))}/g`
      : ' on daily morning updates';
    showToast(`SMS rate alert enabled for +91 ${cleaned}${targetMsg}.`);
    setMobile('');
    setTargetRate('');
  };

  const benchmarkRows = [
    {
      name: 'Gold 999.9 (24K)',
      note: 'Spot Bullion · Per Gram',
      buy: rates.gold999,
      buyback: Math.round(rates.gold999 * 0.985),
      change: rates.gold999Change,
      pct: rates.gold999ChangePct,
      decimals: 0,
    },
    {
      name: 'Gold 995',
      note: 'Standard Coinage · Per Gram',
      buy: rates.gold995,
      buyback: Math.round(rates.gold995 * 0.985),
      change: rates.gold995Change,
      pct: rates.gold995ChangePct,
      decimals: 0,
    },
    {
      name: 'Silver 999',
      note: 'Fine Silver · Per Gram',
      buy: rates.silver999,
      buyback: Number((rates.silver999 * 0.96).toFixed(1)),
      change: rates.silver999Change,
      pct: rates.silver999ChangePct,
      decimals: 1,
    },
  ];

  const unitRows = BULLION_PRODUCTS.map((product) => {
    const breakdown = calculatePrice(product.defaultWeight, product.defaultPurity);
    const change =
      product.defaultPurity === '995'
        ? rates.gold995Change * product.defaultWeight
        : rates.gold999Change * product.defaultWeight;
    const pct =
      product.defaultPurity === '995' ? rates.gold995ChangePct : rates.gold999ChangePct;

    return {
      product,
      breakdown,
      change,
      pct,
    };
  });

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
              Live Bullion Rates
            </h1>
            <p className="mt-3 max-w-[54ch] text-[14.5px] font-light leading-relaxed text-[#F4F3EF]/72">
              Indicative live rates benchmarked to Mumbai bullion trading. Unit coin and bar prices
              include minting/CertiCard charges and 3% GST.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#0E3E45]/55 px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.15em] text-[#F4F3EF]/88">
              <span
                aria-hidden="true"
                className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"
              />
              <span>
                {source === 'admin-override'
                  ? `ADMIN DESK · ${updatedLabel}`
                  : `LIVE · ${updatedLabel}`}
              </span>
            </span>

            <button
              type="button"
              onClick={() => void refreshRates()}
              disabled={isPolling || source === 'admin-override'}
              aria-label="Refresh live rates"
              className="eyebrow inline-flex h-[32px] cursor-pointer items-center gap-1.5 rounded-[2px] border border-white/[0.14] px-3 text-[10px] text-[#F4F3EF]/75 transition-colors hover:border-white/35 hover:text-[#F4F3EF] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RefreshCw size={12} strokeWidth={1.25} className={isPolling ? 'animate-spin' : ''} />
              <span>REFRESH</span>
            </button>
          </div>
        </div>

        {/* Main Split Layout — Frosted-teal panels over real silk backdrop */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Hairline Tables */}
          <div className="space-y-6 lg:col-span-8">
            {/* Benchmarks */}
            <section
              aria-labelledby="benchmarks-heading"
              className="rounded-md border border-white/15 bg-[#08272C]/58 p-5 backdrop-blur-md sm:p-7"
            >
              <p id="benchmarks-heading" className="eyebrow mb-4 text-[#D4B675]">
                Spot Benchmarks · Per Gram
              </p>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.14] text-[10.5px] uppercase tracking-[0.16em] text-[#F4F3EF]/52">
                      <th className="py-3 pr-4 font-medium">Metal / Purity</th>
                      <th className="py-3 px-4 text-right font-medium">Buy Rate</th>
                      <th className="py-3 px-4 text-right font-medium">Indicative Buyback</th>
                      <th className="py-3 pl-4 text-right font-medium">24h Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.1]">
                    {benchmarkRows.map((row) => (
                      <tr key={row.name} className="transition-colors hover:bg-white/[0.025]">
                        <td className="py-4 pr-4">
                          <p className="font-sans text-[16px] font-semibold text-white">
                            {row.name}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] font-light text-[#F4F3EF]/58">
                            {row.note}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right font-sans text-[16px] font-semibold tabular-nums tracking-tight text-white">
                          {formatINR(row.buy, row.decimals)}/g
                        </td>
                        <td className="py-4 px-4 text-right font-sans text-[15px] font-medium tabular-nums tracking-tight text-[#F4F3EF]/85">
                          {formatINR(row.buyback, row.decimals)}/g
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <ChangeBadge value={row.change} pct={row.pct} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CertiCard Unit Prices */}
            <section
              aria-labelledby="units-heading"
              className="rounded-md border border-white/15 bg-[#08272C]/58 p-5 backdrop-blur-md sm:p-7"
            >
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <p id="units-heading" className="eyebrow text-[#D4B675]">
                  CertiCard Coins &amp; Bars · Total Payable
                </p>
                <span className="text-[11px] text-[#F4F3EF]/48">Incl. Making &amp; 3% GST</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.14] text-[10.5px] uppercase tracking-[0.16em] text-[#F4F3EF]/52">
                      <th className="py-3 pr-4 font-medium">Edition</th>
                      <th className="py-3 px-4 text-right font-medium">Buy Rate</th>
                      <th className="py-3 px-4 text-right font-medium">Indicative Buyback</th>
                      <th className="py-3 pl-4 text-right font-medium">24h Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.1]">
                    {unitRows.map(({ product, breakdown, change, pct }) => (
                      <tr
                        key={product.id}
                        className="group transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="py-4 pr-4">
                          <Link to={`/coins/${product.id}`} className="block">
                            <p className="font-sans text-[15px] font-semibold text-white transition-colors group-hover:text-[#D4B675]">
                              {product.shortLabel} · {product.defaultPurity}
                            </p>
                            <p className="tabular-nums mt-0.5 font-sans text-[11px] font-light text-[#F4F3EF]/58">
                              Metal {formatINR(breakdown.baseGoldValue)} + Making{' '}
                              {formatINR(breakdown.makingCharge)} + GST {formatINR(breakdown.gst)}
                            </p>
                          </Link>
                        </td>
                        <td className="py-4 px-4 text-right font-sans text-[16px] font-semibold tabular-nums tracking-tight text-white">
                          {formatINR(breakdown.total)}
                        </td>
                        <td className="py-4 px-4 text-right font-sans text-[15px] font-medium tabular-nums tracking-tight text-[#F4F3EF]/85">
                          {formatINR(breakdown.buybackTotal)}
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <ChangeBadge value={change} pct={pct} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right: Rate Alerts & Bullion Notes */}
          <aside className="rounded-md border border-white/15 bg-[#08272C]/60 p-6 backdrop-blur-md sm:p-7 lg:col-span-4 lg:self-start">
            <p className="eyebrow text-[#D4B675]">Rate Alerts &amp; Bullion Notes</p>
            <h2 className="font-display mt-3 text-[26px] font-normal leading-snug text-[#F4F3EF]">
              Stay ahead of every tick.
            </h2>
            <p className="mt-2.5 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/70">
              Receive an SMS alert from Nakoda Bullion when 24K gold crosses your target rate or
              each morning at market open.
            </p>

            <form onSubmit={handleAlertSubmit} className="mt-7 space-y-4">
              <div>
                <label
                  htmlFor="alert-mobile"
                  className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                >
                  Mobile Number (India)
                </label>
                <div className="flex h-[44px] items-center rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 transition-colors focus-within:border-[#D4B675]">
                  <span className="tabular-nums border-r border-white/[0.14] px-3 text-[13px] text-[#F4F3EF]/60">
                    +91
                  </span>
                  <input
                    id="alert-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, ''));
                      if (alertError) setAlertError('');
                    }}
                    placeholder="98765 43210"
                    className="tabular-nums h-full w-full bg-transparent px-3 text-[13.5px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:outline-none"
                  />
                </div>
                {alertError && <p className="mt-1.5 text-[11.5px] text-rose-300">{alertError}</p>}
              </div>

              <div>
                <label
                  htmlFor="alert-target"
                  className="eyebrow mb-2 block text-[10px] text-[#F4F3EF]/60"
                >
                  Target 24K Rate (Optional)
                </label>
                <div className="flex h-[44px] items-center rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 transition-colors focus-within:border-[#D4B675]">
                  <span className="border-r border-white/[0.14] px-3 text-[13px] text-[#F4F3EF]/60">
                    ₹
                  </span>
                  <input
                    id="alert-target"
                    type="number"
                    min="5000"
                    max="20000"
                    value={targetRate}
                    onChange={(e) => setTargetRate(e.target.value)}
                    placeholder={String(rates.gold999 - 50)}
                    className="tabular-nums h-full w-full bg-transparent px-3 text-[13.5px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:outline-none"
                  />
                  <span className="pr-3 text-[11px] uppercase tracking-[0.1em] text-[#F4F3EF]/45">
                    /g
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="eyebrow flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-[#D4B675] font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
              >
                <Bell size={14} strokeWidth={1.25} />
                <span>ENABLE SMS ALERT</span>
              </button>
            </form>

            {/* Disclosures separated by thin neutral hairlines */}
            <div className="mt-10 divide-y divide-white/[0.12] border-y border-white/[0.14]">
              <div className="flex items-start gap-3 py-4">
                <Clock size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                <div>
                  <p className="text-[12.5px] font-medium text-[#F4F3EF]">
                    5-Minute Checkout Rate Lock
                  </p>
                  <p className="mt-1 text-[12px] font-light leading-relaxed text-[#F4F3EF]/65">
                    Once you initiate checkout, your quoted bullion rate is reserved for 5 minutes
                    while payment is completed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 py-4">
                <ReceiptText
                  size={16}
                  strokeWidth={1.25}
                  className="mt-0.5 shrink-0 text-[#D4B675]"
                />
                <div>
                  <p className="text-[12.5px] font-medium text-[#F4F3EF]">3% GST Disclosure</p>
                  <p className="mt-1 text-[12px] font-light leading-relaxed text-[#F4F3EF]/65">
                    Per Indian bullion taxation guidelines, GST of 3% applies on the combined value
                    of Base Gold Value plus Minting &amp; CertiCard Charge.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 py-4">
                <ShieldCheck
                  size={16}
                  strokeWidth={1.25}
                  className="mt-0.5 shrink-0 text-[#D4B675]"
                />
                <div>
                  <p className="text-[12.5px] font-medium text-[#F4F3EF]">
                    Indicative Buyback Policy
                  </p>
                  <p className="mt-1 text-[12px] font-light leading-relaxed text-[#F4F3EF]/65">
                    Buyback rates apply to intact, untampered Nakoda CertiCards verified against the
                    original tax invoice at our flagship desk.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
