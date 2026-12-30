import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, PhoneCall, ShieldCheck, X } from 'lucide-react';
import { FINE_JEWELLERY_LOOKBOOK, type JewelleryPiece } from '../data/catalog';
import { STORE_CONFIG } from '../data/storeConfig';
import { useOrders } from '../context/OrderContext.jsx';
import { useBullion } from '../hooks/useLiveGoldRate.js';

const EASE_OUT_LUXE = [0.22, 1, 0.36, 1] as const;

export function ExploreCollectionSection() {
  const [selectedPiece, setSelectedPiece] = useState<JewelleryPiece | null>(null);
  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackNote, setCallbackNote] = useState('');
  const [callbackError, setCallbackError] = useState('');
  const [submittedInquiryId, setSubmittedInquiryId] = useState<string | null>(null);

  const { addInquiry } = useOrders();
  const { showToast } = useBullion();

  useEffect(() => {
    if (!selectedPiece) return;
    setCallbackName('');
    setCallbackPhone('');
    setCallbackNote('');
    setCallbackError('');
    setSubmittedInquiryId(null);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPiece(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPiece]);

  const handleCallbackSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedPiece) return;

    const cleanPhone = callbackPhone.replace(/\D/g, '');
    if (callbackName.trim().length < 2) {
      setCallbackError('Please enter your name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setCallbackError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setCallbackError('');
    const record = addInquiry({
      name: callbackName.trim(),
      phone: cleanPhone,
      pieceCode: selectedPiece.code,
      pieceTitle: selectedPiece.title,
      netWeight: selectedPiece.netWeight,
      message:
        callbackNote.trim() ||
        `Store callback requested for ${selectedPiece.title} (Net Wt: ${selectedPiece.netWeight}).`,
    });

    setSubmittedInquiryId(record.id);
    showToast(`Callback request ${record.id} sent to Nakoda Bullion desk.`);
  };

  const whatsappHref = selectedPiece
    ? `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${STORE_CONFIG.parentBrand}, I would like to inquire about ${selectedPiece.title} (${selectedPiece.code}, Net Wt: ${selectedPiece.netWeight}, ${selectedPiece.purity}). Please share store availability.`,
      )}`
    : '#';

  return (
    <section
      id="lookbook"
      className="scroll-mt-24 border-t border-white/[0.14] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.14] pb-8 md:flex-row md:items-end">
          <div>
            <p className="eyebrow font-medium text-[#D4B675]">
              SIGNATURE STORE JEWELLERY · VIEWING &amp; INQUIRIES ONLY · NO ONLINE PURCHASE
            </p>
            <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.08] text-[#F4F3EF]">
              Explore Collection
            </h2>
          </div>

          <p className="max-w-[38ch] text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/68">
            Seven curated 22K BIS 916 signature jewellery designs available exclusively for private
            viewing and in-store reservation.
          </p>
        </div>

        {/* Refined editorial gallery grid (2 col mobile, 3-4 col desktop) — translucent frosted framing */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {FINE_JEWELLERY_LOOKBOOK.map((piece) => (
            <article
              key={piece.id}
              className="group flex flex-col rounded-md border border-white/12 bg-[#09292E]/45 p-3.5 backdrop-blur-sm transition-colors duration-200 hover:border-[#D4B675]/40"
            >
              <button
                type="button"
                onClick={() => setSelectedPiece(piece)}
                className="flex h-full cursor-pointer flex-col justify-between text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B675]"
              >
                <div>
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[4px] bg-[#07262B]">
                    <img
                      src={piece.image}
                      alt={`${piece.title} — ${piece.weightLabel} · ${piece.purity}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="mt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-sans text-[10px] uppercase tracking-[0.12em] text-[#F4F3EF]/60 sm:text-[10.5px]">
                      <span className="tabular-nums">Net Wt: {piece.netWeight}</span>
                      <span>{piece.purity}</span>
                    </div>
                    <h3 className="mt-1.5 min-h-[2.25rem] font-sans text-[15.5px] font-medium leading-snug text-white transition-colors group-hover:text-[#D4B675] sm:text-[16.5px]">
                      {piece.title}
                    </h3>
                  </div>
                </div>

                <span className="mt-3 inline-flex items-center gap-1.5 border-t border-white/10 pt-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#F4F3EF]/72 transition-colors group-hover:text-[#D4B675]">
                  <span>VIEW &amp; INQUIRE</span>
                  <ArrowRight size={12} strokeWidth={1.25} />
                </span>
              </button>
            </article>
          ))}

          {/* Matching 8th frosted-teal showroom viewing card */}
          <div className="col-span-2 flex flex-col justify-between rounded-md border border-white/12 bg-[#09292E]/45 p-6 backdrop-blur-sm lg:col-span-1">
            <div>
              <p className="eyebrow text-[#D4B675]">SHOWROOM VIEWING</p>
              <h3 className="font-sans mt-4 text-[20px] font-semibold leading-snug text-white">
                Private Appointments &amp; Custom Weights
              </h3>
              <p className="mt-3 font-sans text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/74">
                Every fine jewellery piece is crafted in small batches and reserved in person at our
                flagship desk with full BIS 916 assay documentation.
              </p>
            </div>
            <a
              href="#visit-store"
              className="mt-8 inline-flex h-[44px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#D4B675] px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B2428] transition-colors hover:bg-[#E1C688]"
            >
              <span>BOOK PRIVATE VIEWING</span>
              <ArrowRight size={13} strokeWidth={1.25} />
            </a>
          </div>
        </div>
      </div>

      {/* Frosted-Glass Quick-View Modal */}
      <AnimatePresence>
        {selectedPiece && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedPiece.title} quick view`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_LUXE }}
            onClick={() => setSelectedPiece(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#072024]/78 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985 }}
              transition={{ duration: 0.3, ease: EASE_OUT_LUXE }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[90svh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-[4px] border border-white/[0.16] bg-[#0E3E45]/95 backdrop-blur-md md:grid-cols-12"
            >
              <button
                type="button"
                aria-label="Close quick view"
                onClick={() => setSelectedPiece(null)}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/80 text-[#F4F3EF]/78 transition-colors hover:border-white/40 hover:text-[#F4F3EF]"
              >
                <X size={16} strokeWidth={1.25} />
              </button>

              {/* Left: Full watermark-free jewellery photograph */}
              <div className="overflow-hidden border-b border-white/[0.14] bg-[#0B3238] md:col-span-5 md:border-b-0 md:border-r">
                <img
                  src={selectedPiece.image}
                  alt={selectedPiece.title}
                  className="h-full max-h-[360px] w-full object-cover object-center md:max-h-none"
                />
              </div>

              {/* Right: Specifications, WhatsApp Inquiry & Store Callback Form */}
              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
                <div>
                  <p className="eyebrow text-[10px] text-[#D4B675]">
                    {selectedPiece.code} · VIEWING &amp; INQUIRIES ONLY
                  </p>
                  <h3 className="font-display mt-2.5 pr-10 text-[clamp(1.65rem,2.6vw,2.2rem)] font-normal leading-tight text-[#F4F3EF]">
                    {selectedPiece.title}
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-y border-white/[0.12] py-3 text-[11.5px] uppercase tracking-[0.12em] text-[#F4F3EF]/82">
                    <span className="tabular-nums">Net Wt: {selectedPiece.netWeight}</span>
                    <span className="text-white/25">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck size={14} strokeWidth={1.25} className="text-[#D4B675]" />
                      22K BIS 916 Hallmarked
                    </span>
                  </div>

                  <p className="mt-4 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/75">
                    {selectedPiece.details}
                  </p>

                  {/* Pre-filled WhatsApp CTA */}
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="eyebrow mt-6 flex h-[46px] w-full items-center justify-center gap-2.5 rounded-[2px] bg-[#D4B675] px-5 font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
                  >
                    <MessageCircle size={15} strokeWidth={1.25} />
                    <span>INQUIRE ON WHATSAPP</span>
                  </a>
                </div>

                {/* Request Store Callback Mini-Form (logs into Admin Inquiries queue) */}
                <div className="mt-7 border-t border-white/[0.14] pt-5">
                  <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#F4F3EF]/72">
                    <PhoneCall size={13} strokeWidth={1.25} className="text-[#D4B675]" />
                    <span>Request Store Callback</span>
                  </div>

                  {submittedInquiryId ? (
                    <div className="rounded-[2px] border border-white/[0.16] bg-[#0B3238]/65 p-4">
                      <p className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#D4B675]">
                        <Check size={14} strokeWidth={1.5} />
                        <span>Callback logged ({submittedInquiryId})</span>
                      </p>
                      <p className="mt-1 text-[12px] font-light text-[#F4F3EF]/72">
                        Our jewellery desk has received your inquiry for {selectedPiece.title} and
                        will call you shortly.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleCallbackSubmit} noValidate className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={callbackName}
                          onChange={(e) => {
                            setCallbackName(e.target.value);
                            if (callbackError) setCallbackError('');
                          }}
                          placeholder="Full Name"
                          aria-label="Your name"
                          className="h-[40px] w-full rounded-[2px] border border-white/[0.16] bg-[#0B3238]/55 px-3 text-[13px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/38 focus:border-[#D4B675] focus:outline-none"
                        />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={callbackPhone}
                          onChange={(e) => {
                            setCallbackPhone(e.target.value.replace(/\D/g, ''));
                            if (callbackError) setCallbackError('');
                          }}
                          placeholder="10-digit Mobile"
                          aria-label="Mobile number"
                          className="tabular-nums h-[40px] w-full rounded-[2px] border border-white/[0.16] bg-[#0B3238]/55 px-3 text-[13px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/38 focus:border-[#D4B675] focus:outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        value={callbackNote}
                        onChange={(e) => setCallbackNote(e.target.value)}
                        placeholder="Preferred time or question (optional)"
                        aria-label="Callback note"
                        className="h-[40px] w-full rounded-[2px] border border-white/[0.16] bg-[#0B3238]/55 px-3 text-[13px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/38 focus:border-[#D4B675] focus:outline-none"
                      />
                      {callbackError && (
                        <p className="text-[11.5px] text-rose-300">{callbackError}</p>
                      )}
                      <button
                        type="submit"
                        className="eyebrow h-[40px] w-full cursor-pointer rounded-[2px] border border-white/25 text-[10.5px] font-medium text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
                      >
                        REQUEST STORE CALLBACK
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
