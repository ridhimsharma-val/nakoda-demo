import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import {
  BULLION_EDITIONS,
  FINE_JEWELLERY_LOOKBOOK,
  WEIGHT_OPTIONS,
  calculateEditionPrice,
  formatINR,
  type BullionEdition,
  type WeightGrams,
} from '../data/catalog';

interface EditorialSectionsProps {
  onAddToCart: (edition: BullionEdition, weight: WeightGrams) => void;
}

export function EditorialSections({ onAddToCart }: EditorialSectionsProps) {
  const [selectedWeights, setSelectedWeights] = useState<Record<string, WeightGrams>>({
    'nakoda-coin-995': 2,
    'nakoda-bar-999': 2,
  });

  const handleWeight = (editionId: string, weight: WeightGrams) => {
    setSelectedWeights((prev) => ({ ...prev, [editionId]: weight }));
  };

  return (
    <div className="relative z-10 pb-20 lg:pb-0">
      {/* Section 1: Coins & Bars Catalog Anchor — open hairline architecture, zero box-in-box */}
      <section
        id="coins-catalog"
        className="scroll-mt-24 border-t border-white/[0.14] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-white/[0.14] pb-8 md:flex-row md:items-end">
            <div>
              <p className="eyebrow font-medium text-[#D4B675]">CERTICARD BULLION</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#F4F3EF]">
                Gold Coins &amp; Minted Bars
              </h2>
            </div>
            <Link
              to="/rates"
              className="eyebrow inline-flex items-center gap-2 border-b border-white/25 pb-1 text-[#F4F3EF]/80 transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
            >
              <span>VIEW LIVE RATE SHEET</span>
              <ArrowRight size={13} strokeWidth={1.25} />
            </Link>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
            {BULLION_EDITIONS.map((edition) => {
              const weight = selectedWeights[edition.id] ?? edition.defaultWeight;
              const price = calculateEditionPrice(weight, edition.rateMultiplier);

              return (
                <article
                  key={edition.id}
                  className="flex flex-col justify-between border-b border-white/[0.14] pb-10 lg:pb-12"
                >
                  <div>
                    <div className="py-4 px-2">
                      <img
                        src={edition.image}
                        alt={edition.title}
                        className="mx-auto block w-full max-w-[520px] rounded-[3.7%] transition-transform duration-500 ease-out hover:scale-[1.02]"
                        style={{
                          filter: 'drop-shadow(0 22px 38px rgba(3, 16, 20, 0.54))',
                        }}
                      />
                    </div>

                    <div className="mt-8 flex items-baseline justify-between gap-4">
                      <div>
                        <p className="eyebrow text-[#F4F3EF]/55">{edition.subtitle}</p>
                        <h3 className="font-display mt-2 text-[28px] font-normal leading-tight text-[#F4F3EF]">
                          {edition.title}
                        </h3>
                      </div>
                      <p className="tabular-nums font-display text-[26px] font-normal text-[#F4F3EF]">
                        {formatINR(price)}
                      </p>
                    </div>

                    <p className="mt-3 max-w-[52ch] text-[14px] font-light leading-relaxed text-[#F4F3EF]/72">
                      {edition.description}
                    </p>
                  </div>

                  {/* Weight selector pills (rounded-full reserved strictly for tiny pills) + crisp button */}
                  <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <span className="eyebrow mr-1 text-[#F4F3EF]/50">Weight</span>
                      {WEIGHT_OPTIONS.map((opt) => {
                        const active = opt === weight;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleWeight(edition.id, opt)}
                            className={`tabular-nums cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors duration-200 ${
                              active
                                ? 'border-[#D4B675] bg-[#D4B675] text-[#0E3E45]'
                                : 'border-white/[0.14] text-[#F4F3EF]/75 hover:border-white/35 hover:text-[#F4F3EF]'
                            }`}
                          >
                            {opt}g
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart(edition, weight)}
                      className="eyebrow inline-flex h-[42px] cursor-pointer items-center justify-center rounded-[2px] border border-white/25 px-6 font-medium text-[#F4F3EF] transition-colors duration-200 hover:border-[#D4B675] hover:text-[#D4B675]"
                    >
                      ADD TO CART
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Fine Jewellery Lookbook — showcasing all 7 watermark-free mangalsutra assets */}
      <section
        id="lookbook"
        className="scroll-mt-24 border-t border-white/[0.14] py-20 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 pb-10 md:flex-row md:items-end">
            <div>
              <p className="eyebrow font-medium text-[#D4B675]">FINE JEWELLERY LOOKBOOK</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#F4F3EF]">
                22K Hallmarked Mangalsutra Edit
              </h2>
            </div>
            <p className="max-w-[38ch] text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/68">
              Seven contemporary heirloom silhouettes crafted in 22K BIS 916 gold for everyday grace
              and ceremonial wear.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {FINE_JEWELLERY_LOOKBOOK.map((piece) => (
              <figure key={piece.id} className="group flex flex-col">
                <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-white/[0.14] bg-[#0E3E45]">
                  <img
                    src={piece.image}
                    alt={piece.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                </div>
                <figcaption className="mt-4 flex flex-col border-b border-white/[0.14] pb-4">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.14em] text-[#F4F3EF]/55">
                    <span>{piece.purity}</span>
                    <span className="tabular-nums">{piece.weightLabel}</span>
                  </div>
                  <p className="font-display mt-1.5 text-[20px] font-normal leading-snug text-[#F4F3EF]">
                    {piece.title}
                  </p>
                  <p className="mt-1 text-[12.5px] font-light text-[#F4F3EF]/65">
                    {piece.subtitle}
                  </p>
                </figcaption>
              </figure>
            ))}

            {/* Quiet 8th editorial cell completing the 4x2 grid rhythm on xl viewports */}
            <div className="flex flex-col justify-between border border-white/[0.14] p-7 rounded-[2px] sm:col-span-1">
              <div>
                <p className="eyebrow text-[#D4B675]">BESPOKE ORDERING</p>
                <h3 className="font-display mt-4 text-[26px] font-normal leading-snug text-[#F4F3EF]">
                  Custom Bridal &amp; Bullion Gifting
                </h3>
                <p className="mt-3 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/70">
                  Arrange private showroom viewings, corporate gold coin editions, or hallmarked
                  bridal sets directly with Nakoda Bullion.
                </p>
              </div>
              <a
                href="#visit-store"
                className="eyebrow mt-8 inline-flex w-fit items-center gap-2 border-b border-[#D4B675] pb-1 text-[#D4B675] transition-opacity hover:opacity-80"
              >
                <span>VISIT SHOWROOM</span>
                <ArrowRight size={13} strokeWidth={1.25} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Visit Store & Architectural Footer */}
      <footer
        id="visit-store"
        className="scroll-mt-24 border-t border-white/[0.14] bg-[#0E3E45]/55 pt-16 pb-12"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 border-b border-white/[0.14] pb-14 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <p className="font-display text-[22px] font-medium tracking-[0.14em] text-[#D4B675]">
                NAKODA COINS
              </p>
              <p className="mt-1.5 text-[10px] uppercase tracking-[0.28em] text-[#F4F3EF]/60">
                NAKODA BULLION
              </p>
              <p className="mt-5 max-w-[44ch] text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/70">
                Trusted Indian bullion house offering BIS-hallmarked 24K gold coins, minted bars,
                and fine 22K gold jewellery sealed with transparent purity standards.
              </p>
            </div>

            <div className="space-y-4">
              <p className="eyebrow text-[#F4F3EF]/55">Flagship Desk</p>
              <div className="flex items-start gap-2.5 text-[13px] font-light text-[#F4F3EF]/78">
                <MapPin size={15} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                <span>Zaveri Bazaar Bullion District, Mumbai · Insured Pan-India Dispatch</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] font-light text-[#F4F3EF]/78">
                <Clock size={15} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                <span>Mon – Sat · 10:30 AM – 7:30 PM IST</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] font-light text-[#F4F3EF]/78">
                <Phone size={15} strokeWidth={1.25} className="shrink-0 text-[#D4B675]" />
                <span className="tabular-nums">+91 22 4000 9999</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="eyebrow text-[#F4F3EF]/55">Navigation</p>
              <ul className="space-y-2.5 text-[12px] uppercase tracking-[0.14em] text-[#F4F3EF]/72">
                <li>
                  <a href="#coins-catalog" className="transition-colors hover:text-[#F4F3EF]">
                    Gold Coins &amp; Bars
                  </a>
                </li>
                <li>
                  <a href="#lookbook" className="transition-colors hover:text-[#F4F3EF]">
                    Explore Collection
                  </a>
                </li>
                <li>
                  <Link to="/rates" className="transition-colors hover:text-[#F4F3EF]">
                    Live Bullion Rates
                  </Link>
                </li>
                <li>
                  <Link to="/track" className="transition-colors hover:text-[#F4F3EF]">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="transition-colors hover:text-[#F4F3EF]">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 pt-6 text-[11px] tracking-[0.08em] text-[#F4F3EF]/50 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Nakoda Bullion · www.nakodabullion.com</p>
            <p className="inline-flex items-center gap-2">
              <ShieldCheck size={14} strokeWidth={1.25} className="text-[#F4F3EF]/55" />
              <span>BIS Hallmarked · Tamper-Evident CertiCard Assurance</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
