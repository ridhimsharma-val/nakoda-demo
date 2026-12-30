import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';

interface AdminLoginGateProps {
  onSuccess: () => void;
}

const DEMO_PIN = '1234';

export function AdminLoginGate({ onSuccess }: AdminLoginGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pin.trim() === DEMO_PIN) {
      setError('');
      onSuccess();
      return;
    }
    setError('Incorrect PIN. Please try again.');
    setPin('');
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-[#0C1417] px-4 py-12 text-[#F1F5F6]">
      <div className="w-full max-w-[380px] rounded-[4px] border border-white/[0.08] bg-[#131E22] p-8">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-3">
            <img
              src="/assets/store-logo.png"
              alt="Nakoda Coins emblem"
              draggable={false}
              className="h-8 w-auto shrink-0 object-contain"
            />
            <div>
              <p className="font-sans text-[13.5px] font-semibold uppercase tracking-[0.2em] text-[#D4B675]">
                ADMIN
              </p>
              <p className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-[#8FA1A6]">
                Bullion Operations Console
              </p>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#0C1417] text-[#8FA1A6]">
            <Lock size={15} strokeWidth={1.25} />
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-pin"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#9FB0B5]"
            >
              4-Digit Access PIN
            </label>
            <input
              id="admin-pin"
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, ''));
                if (error) setError('');
              }}
              placeholder="••••"
              className="tabular-nums h-[46px] w-full rounded-[4px] border border-white/[0.12] bg-[#0C1417] px-4 text-center text-[20px] tracking-[0.45em] text-[#F1F5F6] placeholder:text-[#55686E] focus:border-[#D4B675] focus:outline-none"
            />
            <p className="mt-2 text-center text-[11.5px] text-[#7D9095]">Demo PIN: 1234</p>
            {error && <p className="mt-2 text-center text-[12px] text-rose-400">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={pin.length < 4}
            className="h-[44px] w-full cursor-pointer rounded-[4px] bg-[#D4B675] text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0C1417] transition-colors hover:bg-[#DFC487] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Sign In to Console
          </button>
        </form>

        <div className="mt-6 border-t border-white/[0.08] pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11.5px] text-[#8FA1A6] transition-colors hover:text-[#F1F5F6]"
          >
            <ArrowLeft size={13} strokeWidth={1.25} />
            <span>Back to Live Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
