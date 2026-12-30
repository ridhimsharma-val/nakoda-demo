import { useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface HeroSectionProps {
  ready: boolean;
}

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;
const PARALLAX_SPRING = { stiffness: 120, damping: 22, mass: 0.5 };

export function HeroSection({ ready }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  // Single pointer tracker on static outer wrapper — zero useState coordinates
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, PARALLAX_SPRING);
  const springY = useSpring(pointerY, PARALLAX_SPRING);

  // Front Coin card (z-20): slightly stronger depth shift (±8px / ±3deg)
  const coinX = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const coinY = useTransform(springY, [-0.5, 0.5], [-8, 8]);
  const coinRotateY = useTransform(springX, [-0.5, 0.5], [-3, 3]);
  const coinRotateX = useTransform(springY, [-0.5, 0.5], [3, -3]);

  // Back Bar card (z-10): gentler depth shift (±4px / ±2deg)
  const barX = useTransform(springX, [-0.5, 0.5], [-4, 4]);
  const barY = useTransform(springY, [-0.5, 0.5], [-4, 4]);
  const barRotateY = useTransform(springX, [-0.5, 0.5], [-2, 2]);
  const barRotateX = useTransform(springY, [-0.5, 0.5], [2, -2]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handleMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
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
        {/* Left Column — directly over real silk backdrop, ZERO heavy box */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.75, ease: EASE_OUT_LUXE }}
          className="relative z-10 lg:col-span-6 xl:col-span-6 xl:pr-6"
        >
          <p className="eyebrow font-medium text-[#D4B675]">THE 24K GOLD COLLECTION</p>

          <h1 className="font-display mt-4 text-[clamp(2.35rem,4.05vw,3.95rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#F4F3EF] sm:mt-5">
            <span className="block">Nakoda Coins.</span>
            <span className="block sm:whitespace-nowrap">Pure Gold. Proven Purity.</span>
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

          {/* Quiet inline trust line — clean flex spacing, zero colliding icon */}
          <div className="mt-7 border-t border-white/[0.14] pt-4 sm:mt-10 sm:pt-5">
            <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[11px] font-normal tracking-[0.05em] text-[#F4F3EF]/70 sm:text-[12px]">
              <span>BIS Hallmarked</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span>995 &amp; 999.9 Purity</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="whitespace-nowrap">Tamper-Evident CertiCard</span>
            </p>
          </div>
        </motion.div>

        {/* Right Column — static outer pointer wrapper driving locked-stack smooth parallax */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.9, delay: 0.08, ease: EASE_OUT_LUXE }}
          className="relative flex flex-col items-center lg:col-span-6 lg:items-end xl:col-span-6"
        >
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: 1300 }}
            className="relative aspect-[16/11.6] w-full max-w-[660px] cursor-pointer select-none lg:max-w-[720px]"
            onClick={() => scrollTo('coins-catalog')}
            role="button"
            tabIndex={0}
            aria-label="View Nakoda Gold Coins and Bars collection"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                scrollTo('coins-catalog');
              }
            }}
          >
            {/* Subtle soft ambient ground shadow under composition */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[3%] left-[8%] right-[8%] h-[18%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(2, 12, 15, 0.62) 0%, rgba(2, 12, 15, 0.2) 55%, transparent 78%)',
                filter: 'blur(24px)',
              }}
            />

            {/* Back Right — 2g 999 Gold Bar CertiCard (permanently locked at z-10) */}
            <motion.div
              style={{
                x: barX,
                y: barY,
                rotateX: barRotateX,
                rotateY: barRotateY,
                rotateZ: 3.8,
                transformPerspective: 1300,
              }}
              className="pointer-events-none absolute right-[1%] top-[1%] z-10 w-[64%] transform-gpu rounded-[3.7%] will-change-transform drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
            >
              <img
                src="/assets/bar-2g-card.png"
                alt="Nakoda Coins 2g 999 Fine Gold Bar sealed in turquoise tamper-evident CertiCard"
                draggable={false}
                className="pointer-events-none block w-full rounded-[3.7%] object-cover drop-shadow-[0_12px_20px_rgba(0,0,0,0.42)]"
              />
            </motion.div>

            {/* Front Left — 2g 995 Gold Coin CertiCard (permanently locked at z-20) */}
            <motion.div
              style={{
                x: coinX,
                y: coinY,
                rotateX: coinRotateX,
                rotateY: coinRotateY,
                rotateZ: -2.8,
                transformPerspective: 1300,
              }}
              className="pointer-events-none absolute bottom-[3%] left-[1%] z-20 w-[63%] transform-gpu rounded-[3.7%] will-change-transform drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
            >
              <img
                src="/assets/coin-2g-card.png"
                alt="Nakoda Coins 2g 995 Fine Gold Coin sealed in turquoise tamper-evident CertiCard"
                draggable={false}
                className="pointer-events-none block w-full rounded-[3.7%] object-cover drop-shadow-[0_14px_24px_rgba(0,0,0,0.48)]"
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
