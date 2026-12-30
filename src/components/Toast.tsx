import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useBullion } from '../hooks/useLiveGoldRate.js';

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export function ToastNoticeBanner({ flat = false }: { flat?: boolean }) {
  const { toast, dismissToast } = useBullion();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.26, ease: EASE_OUT_LUXE }}
          className={`fixed left-1/2 top-3 z-[90] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 px-4 py-2.5 lg:bottom-6 lg:right-auto lg:top-auto lg:translate-x-0 ${
            flat
              ? 'rounded-[4px] border border-white/[0.12] bg-[#131E22] lg:left-[272px]'
              : 'rounded-[2px] border border-white/20 bg-[#0B3238]/95 backdrop-blur-md lg:left-8'
          }`}
        >
          <Check size={15} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
          <p className="flex-1 text-[12.5px] font-normal text-[#F4F3EF]">{toast.message}</p>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="cursor-pointer p-0.5 text-[#F4F3EF]/55 transition-colors hover:text-[#F4F3EF]"
          >
            <X size={14} strokeWidth={1.25} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
