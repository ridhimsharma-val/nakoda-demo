import { useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  ready: boolean;
}

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export function HeroSection({ ready }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [focusedCard, setFocusedCard] = useState<'coin' | 'bar' | null>(null);

  // Smooth spring-driven pointer tracking for subtle museum-glass parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 110, damping: 22, mass: 0.6 });
  const springY = useSpring(pointerY, { stiffness: 110, damping: 22, mass: 0.6 });

  const stageRotateY = useTransform(springX, [-0.5, 0.5], [-6, 6]);
  const stageRotateX = useTransform(springY, [-0.5, 0.5], [5, -5]);

  // Distinct parallax depth planes for foreground coin card and background bar card
  const barX = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const barY = useTransform(springY, [-0.5, 0.5], [-10, 10]);

  const coinX = useTransform(springX, [-0.5, 0.5], [14, -14]);
  const coinY = useTransform(springY, [-0.5, 0.5], [9, -9]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    setFocusedCard(null);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      aria-label="Hero showcase"
      className="relative z-10 flex min-h-[calc(100svh-112px)] items-center overflow-x-clip py-8 sm:py-14 lg:py-10"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10">
        {/* Left Column — directly over silk backdrop, ZERO heavy glass box */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.75, ease: EASE_OUT_LUXE }}
          className="relative z-10 lg:col-span-6 xl:col-span-5 xl:pr-4"
        >
          <p className="eyebrow font-medium text-[#D4B675]">THE 24K GOLD COLLECTION</p>

          <h1 className="font-display mt-4 text-[clamp(2.45rem,4.9vw,4.55rem)] font-normal leading-[1.03] tracking-[-0.015em] text-[#F4F3EF] sm:mt-5">
            Nakoda Coins.
            <br />
            Pure Gold.
            <br />
            Proven Purity.
          </h1>

          <p className="mt-4 max-w-[46ch] text-[14.5px] font-light leading-[1.64] text-[#F4F3EF]/80 sm:mt-6 sm:text-[16px] sm:leading-[1.68]">
            Certified 24K 999.9 &amp; 995 minted coins and bars, sealed in tamper-evident
            CertiCards by Nakoda Bullion.
          </p>

          {/* Action buttons — crisp architectural 2px radius */}
          <div className="mt-6 flex flex-col gap-2.5 sm:mt-9 sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={() => scrollTo('coins-catalog')}
              className="eyebrow group inline-flex h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-[#D4B675] px-7 font-semibold text-[#0E3E45] transition-colors duration-200 hover:bg-[#DFC487] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F3EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#11474F] sm:h-[48px]"
            >
              <span>BUY NAKODA COINS</span>
              <ArrowRight
                size={15}
                strokeWidth={1.25}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>

            <button
              type="button"
              onClick={() => scrollTo('lookbook')}
              className="eyebrow inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[2px] border border-white/25 bg-transparent px-7 font-medium text-[#F4F3EF] transition-colors duration-200 hover:border-white/50 hover:bg-white/[0.04] focus:outline-none focus-visible:border-[#D4B675] sm:h-[48px]"
            >
              EXPLORE COLLECTION
            </button>
          </div>

          {/* Quiet inline trust line anchored by a single neutral hairline */}
          <div className="mt-7 border-t border-white/[0.14] pt-4 sm:mt-10 sm:pt-5">
            <p className="text-[10.5px] font-normal tracking-[0.04em] text-[#F4F3EF]/66 sm:text-[12px] sm:tracking-[0.06em]">
              <span>BIS Hallmarked</span>
              <span className="mx-1.5 text-white/25 sm:mx-2">·</span>
              <span>995 &amp; 999.9 Purity</span>
              <span className="mx-1.5 text-white/25 sm:mx-2">·</span>
              <span className="whitespace-nowrap">Tamper-Evident CertiCard</span>
            </p>
          </div>
        </motion.div>

        {/* Right Column — overlapping CertiCard composition keeping both gold pieces 100% legible */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.9, delay: 0.08, ease: EASE_OUT_LUXE }}
          className="relative flex flex-col items-center lg:col-span-6 lg:items-end xl:col-span-7"
        >
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1300 }}
            className="relative aspect-[16/11.6] w-full max-w-[680px] select-none lg:max-w-[740px]"
          >
            {/* Subtle soft ambient ground shadow under composition (neutral dark, zero yellow glow) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[3%] left-[8%] right-[8%] h-[16%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(4, 19, 23, 0.5) 0%, rgba(4, 19, 23, 0.14) 55%, transparent 78%)',
                filter: 'blur(20px)',
              }}
            />

            <motion.div
              style={{
                rotateX: stageRotateX,
                rotateY: stageRotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative h-full w-full"
            >
              {/* Back Right — 2g 999 Gold Bar CertiCard (gold ingot fully visible above coin card) */}
              <motion.button
                type="button"
                aria-label="Inspect 2g 999 Nakoda Gold Bar CertiCard"
                onClick={() => scrollTo('coins-catalog')}
                onMouseEnter={() => setFocusedCard('bar')}
                onMouseLeave={() => setFocusedCard(null)}
                style={{
                  x: barX,
                  y: barY,
                  zIndex: focusedCard === 'bar' ? 20 : 10,
                  filter:
                    'drop-shadow(0 28px 46px rgba(3, 16, 20, 0.52)) drop-shadow(0 10px 18px rgba(3, 16, 20, 0.34))',
                }}
                animate={{
                  rotate: focusedCard === 'bar' ? 1.5 : 3.8,
                  scale: focusedCard === 'bar' ? 1.03 : 1,
                }}
                transition={{ duration: 0.45, ease: EASE_OUT_LUXE }}
                className="absolute right-[1%] top-[1%] w-[64%] cursor-pointer rounded-[3.7%] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B675]"
              >
                <img
                  src="/assets/bar-2g-card.png"
                  alt="Nakoda Coins 2g 999 Fine Gold Bar sealed in turquoise tamper-evident CertiCard"
                  draggable={false}
                  className="block w-full rounded-[3.7%] object-cover"
                />
              </motion.button>

              {/* Front Left — 2g 995 Gold Coin CertiCard */}
              <motion.button
                type="button"
                aria-label="Inspect 2g 995 Nakoda Gold Coin CertiCard"
                onClick={() => scrollTo('coins-catalog')}
                onMouseEnter={() => setFocusedCard('coin')}
                onMouseLeave={() => setFocusedCard(null)}
                style={{
                  x: coinX,
                  y: coinY,
                  zIndex: focusedCard === 'bar' ? 12 : 18,
                  filter:
                    'drop-shadow(0 32px 54px rgba(3, 16, 20, 0.66)) drop-shadow(0 12px 22px rgba(3, 16, 20, 0.42))',
                }}
                animate={{
                  rotate: focusedCard === 'coin' ? -1.4 : -2.8,
                  scale: focusedCard === 'coin' ? 1.035 : 1,
                }}
                transition={{ duration: 0.45, ease: EASE_OUT_LUXE }}
                className="absolute bottom-[3%] left-[1%] w-[63%] cursor-pointer rounded-[3.7%] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B675]"
              >
                <img
                  src="/assets/coin-2g-card.png"
                  alt="Nakoda Coins 2g 995 Fine Gold Coin sealed in turquoise tamper-evident CertiCard"
                  draggable={false}
                  className="block w-full rounded-[3.7%] object-cover"
                />
              </motion.button>
            </motion.div>
          </div>

          {/* Minimal unboxed edition legend beneath cards */}
          <div className="mt-4 flex w-full max-w-[680px] items-center justify-between border-t border-white/[0.14] pt-3 text-[11px] uppercase tracking-[0.14em] text-[#F4F3EF]/60 lg:max-w-[740px]">
            <span className="tabular-nums">2g · 995 Coin &amp; 999 Bar</span>
            <span className="hidden sm:inline">Sealed Assay CertiCard Editions</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
