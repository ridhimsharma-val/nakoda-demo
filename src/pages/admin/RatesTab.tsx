import { useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { WEIGHT_OPTIONS, formatINR, type WeightGrams } from '../../data/catalog';
import { useBullion } from '../../hooks/useLiveGoldRate.js';

export function RatesTab() {
  const { rates, makingCharges, source, publishRateSettings, showToast } = useBullion();

  const [mode, setMode] = useState<'auto' | 'manual'>(
    source === 'admin-override' ? 'manual' : 'auto',
  );
  const [gold999, setGold999] = useState(String(rates.gold999));
  const [gold995, setGold995] = useState(String(rates.gold995));
  const [silver999, setSilver999] = useState(String(rates.silver999));
  const [charges, setCharges] = useState<Record<WeightGrams, string>>({
    1: String(makingCharges[1]),
    2: String(makingCharges[2]),
    5: String(makingCharges[5]),
    10: String(makingCharges[10]),
    20: String(makingCharges[20]),
  });

  // Sync local form only when in auto mode and upstream ticks
  useEffect(() => {
    if (mode === 'auto') {
      setGold999(String(rates.gold999));
      setGold995(String(rates.gold995));
      setSilver999(String(rates.silver999));
    }
  }, [mode, rates.gold999, rates.gold995, rates.silver999]);

  const parsed999 = Math.max(1, Number(gold999) || rates.gold999);
  const parsed995 = Math.max(1, Number(gold995) || rates.gold995);
  const parsedSilver = Math.max(1, Number(silver999) || rates.silver999);

  const handlePublish = () => {
    publishRateSettings({
      mode,
      rates: {
        gold999: parsed999,
        gold995: parsed995,
        silver999: parsedSilver,
      },
      makingCharges: {
        1: Number(charges[1]) || 0,
        2: Number(charges[2]) || 0,
        5: Number(charges[5]) || 0,
        10: Number(charges[10]) || 0,
        20: Number(charges[20]) || 0,
      },
    });

    showToast(
      mode === 'manual'
        ? `Manual rates published (${formatINR(parsed999)}/g) — storefront updated live`
        : 'Auto-feed enabled & making charges published live',
    );
  };

  return (
    <div className="space-y-6">
      {/* Mode Banner: Auto-Feed vs Manual Override */}
      <div className="flex flex-col justify-between gap-4 rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
            Rate Source Mode
          </p>
          <p className="mt-1 text-[14px] text-[#F1F5F6]">
            {mode === 'manual'
              ? 'Manual Override locked — storefront displays your custom rates immediately.'
              : 'Auto-Feed active — polls configured live endpoint every 30s with micro-tick fallback.'}
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-2 rounded-[4px] border border-white/[0.1] bg-[#0C1417] p-1">
          <button
            type="button"
            onClick={() => setMode('auto')}
            className={`cursor-pointer rounded-[2px] px-4 py-2 text-[11.5px] font-medium transition-colors ${
              mode === 'auto'
                ? 'bg-[#1F3137] text-[#F1F5F6]'
                : 'text-[#8FA1A6] hover:text-[#F1F5F6]'
            }`}
          >
            Auto-Feed
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`cursor-pointer rounded-[2px] px-4 py-2 text-[11.5px] font-medium transition-colors ${
              mode === 'manual'
                ? 'bg-[#D4B675] text-[#0C1417]'
                : 'text-[#8FA1A6] hover:text-[#F1F5F6]'
            }`}
          >
            Manual Override
          </button>
        </div>
      </div>

      {/* Base Spot Per-Gram Rates */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="rate-gold-999"
              className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]"
            >
              Gold 999.9 (24K) / g
            </label>
            <span className="tabular-nums text-[11px] text-[#D4B675]">
              Live: {formatINR(rates.gold999)}
            </span>
          </div>
          <div className="mt-3 flex h-[44px] items-center rounded-[4px] border border-white/[0.1] bg-[#0C1417] focus-within:border-[#D4B675]">
            <span className="border-r border-white/[0.08] px-3 text-[13px] text-[#7D9095]">₹</span>
            <input
              id="rate-gold-999"
              type="number"
              min="1000"
              value={gold999}
              onChange={(e) => {
                setGold999(e.target.value);
                if (mode !== 'manual') setMode('manual');
              }}
              className="tabular-nums h-full w-full bg-transparent px-3 text-[17px] font-semibold text-[#F1F5F6] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="rate-gold-995"
              className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]"
            >
              Gold 995 / g
            </label>
            <button
              type="button"
              onClick={() => {
                setGold995(String(Math.round(parsed999 * 0.995)));
                setMode('manual');
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#D4B675] hover:underline"
            >
              <RefreshCw size={10} strokeWidth={1.5} />
              <span>Sync 99.5%</span>
            </button>
          </div>
          <div className="mt-3 flex h-[44px] items-center rounded-[4px] border border-white/[0.1] bg-[#0C1417] focus-within:border-[#D4B675]">
            <span className="border-r border-white/[0.08] px-3 text-[13px] text-[#7D9095]">₹</span>
            <input
              id="rate-gold-995"
              type="number"
              min="1000"
              value={gold995}
              onChange={(e) => {
                setGold995(e.target.value);
                if (mode !== 'manual') setMode('manual');
              }}
              className="tabular-nums h-full w-full bg-transparent px-3 text-[17px] font-semibold text-[#F1F5F6] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="rate-silver-999"
              className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]"
            >
              Silver 999 / g
            </label>
            <span className="tabular-nums text-[11px] text-[#8FA1A6]">
              Live: {formatINR(rates.silver999, 1)}
            </span>
          </div>
          <div className="mt-3 flex h-[44px] items-center rounded-[4px] border border-white/[0.1] bg-[#0C1417] focus-within:border-[#D4B675]">
            <span className="border-r border-white/[0.08] px-3 text-[13px] text-[#7D9095]">₹</span>
            <input
              id="rate-silver-999"
              type="number"
              step="0.5"
              min="10"
              value={silver999}
              onChange={(e) => {
                setSilver999(e.target.value);
                if (mode !== 'manual') setMode('manual');
              }}
              className="tabular-nums h-full w-full bg-transparent px-3 text-[17px] font-semibold text-[#F1F5F6] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* CertiCard Making Charges per Weight + Storefront Total Preview */}
      <div className="overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#131E22]">
        <div className="border-b border-white/[0.08] px-5 py-4">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#F1F5F6]">
            CertiCard Making Charges by Weight
          </h2>
          <p className="mt-1 text-[12px] text-[#7D9095]">
            Formula applied live across storefront: (Weight × Rate/g + Making Charge) + 3% GST.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#0F181B] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
                <th className="px-5 py-3">Weight</th>
                <th className="px-5 py-3 text-right">Base Gold (999.9)</th>
                <th className="px-5 py-3">Making Charge (₹)</th>
                <th className="px-5 py-3 text-right">GST (3%)</th>
                <th className="px-5 py-3 text-right">Published Store Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {WEIGHT_OPTIONS.map((weight) => {
                const base = Math.round(weight * parsed999);
                const making = Math.max(0, Number(charges[weight]) || 0);
                const subtotal = base + making;
                const gst = Math.round(subtotal * 0.03);
                const total = subtotal + gst;

                return (
                  <tr key={weight} className="hover:bg-white/[0.02]">
                    <td className="tabular-nums px-5 py-3.5 font-semibold text-[#F1F5F6]">
                      {weight}g
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-right text-[#9FB0B5]">
                      {formatINR(base)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex h-[36px] w-[140px] items-center rounded-[4px] border border-white/[0.1] bg-[#0C1417] focus-within:border-[#D4B675]">
                        <span className="border-r border-white/[0.08] px-2.5 text-[12px] text-[#7D9095]">
                          ₹
                        </span>
                        <input
                          type="number"
                          min="0"
                          aria-label={`Making charge for ${weight}g`}
                          value={charges[weight]}
                          onChange={(e) =>
                            setCharges((prev) => ({ ...prev, [weight]: e.target.value }))
                          }
                          className="tabular-nums h-full w-full bg-transparent px-2.5 text-[13px] text-[#F1F5F6] focus:outline-none"
                        />
                      </div>
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-right text-[#9FB0B5]">
                      {formatINR(gst)}
                    </td>
                    <td className="tabular-nums px-5 py-3.5 text-right font-semibold text-[#D4B675]">
                      {formatINR(total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] bg-[#0F181B] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-[12px] text-[#7D9095]">
            Changes broadcast immediately to open storefront tabs via localStorage sync.
          </p>
          <button
            type="button"
            onClick={handlePublish}
            className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[4px] bg-[#D4B675] px-6 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0C1417] transition-colors hover:bg-[#DFC487]"
          >
            <Save size={14} strokeWidth={1.5} />
            <span>Publish Live Rates</span>
          </button>
        </div>
      </div>
    </div>
  );
}
