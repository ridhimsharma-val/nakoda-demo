import { useEffect, useState } from 'react';
import { useBullion, BullionProvider } from '../context/BullionContext.tsx';

/**
 * Live Gold & Bullion Rate hook.
 * Reads synchronized rates, making charges, stock status, and dynamic
 * GST/CertiCard pricing helpers from BullionContext (30s polling interval
 * with graceful simulated fallback and localStorage Admin override sync).
 */
export function useLiveGoldRate() {
  const store = useBullion();
  const [secondsAgo, setSecondsAgo] = useState(() =>
    Math.max(0, Math.floor((Date.now() - store.lastUpdated) / 1000)),
  );

  useEffect(() => {
    const sync = () => {
      setSecondsAgo(Math.max(0, Math.floor((Date.now() - store.lastUpdated) / 1000)));
    };
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, [store.lastUpdated]);

  const updatedLabel =
    secondsAgo < 8
      ? 'UPDATED JUST NOW'
      : secondsAgo < 60
        ? `UPDATED ${secondsAgo}S AGO`
        : `UPDATED ${Math.floor(secondsAgo / 60)}M AGO`;

  return {
    ...store,
    secondsAgo,
    updatedLabel,
  };
}

export { BullionProvider, useBullion };
export default useLiveGoldRate;
