import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SplashScreenProps {
  visible: boolean;
  onComplete: () => void;
}

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export function SplashScreen({ visible, onComplete }: SplashScreenProps) {
  const dismiss = useCallback(() => {
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(() => {
      dismiss();
    }, 1400);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        dismiss();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nakoda-splash"
          role="dialog"
          aria-label="Nakoda Coins opening screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE_OUT_LUXE } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Fullscreen real silk-teal backdrop */}
          <img
            src="/assets/silk-bg.png"
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full scale-[1.18] object-cover object-[20%_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07262B]/72 via-[#0B333A]/48 to-[#07262B]/60" />
          <div className="silk-noise absolute inset-0" />

          {/* Centered minimalist lockup */}
          <div className="relative z-10 flex w-full max-w-4xl flex-col items-center px-6 text-center">
            <motion.h1
              initial={{ opacity: 0.2, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: EASE_OUT_LUXE }}
              className="font-display wordmark-sheen text-[clamp(2rem,5.2vw,3.4rem)] font-medium leading-none tracking-[0.14em] sm:whitespace-nowrap"
            >
              NAKODA COINS
            </motion.h1>

            {/* 1px horizontal divider */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT_LUXE }}
              className="my-4 h-px w-24 origin-center bg-white/25"
            />

            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT_LUXE }}
              className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#F4F3EF]/80"
            >
              NAKODA BULLION
            </motion.p>

            {/* Razor-thin gold progress hairline */}
            <div className="mt-9 h-px w-48 overflow-hidden bg-white/[0.14]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.28, ease: EASE_OUT_LUXE }}
                className="h-full w-full origin-left bg-[#D4B675]"
              />
            </div>
          </div>

          {/* Subtle Skip click handler */}
          <button
            type="button"
            onClick={dismiss}
            className="eyebrow absolute bottom-8 right-8 z-10 cursor-pointer border-b border-transparent pb-0.5 text-[#F4F3EF]/55 transition-colors duration-200 hover:border-white/30 hover:text-[#F4F3EF] focus:outline-none focus-visible:border-[#D4B675] focus-visible:text-[#D4B675]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
