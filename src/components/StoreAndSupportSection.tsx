import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { STORE_CONFIG } from '../data/storeConfig';
import { useOrders } from '../context/OrderContext.jsx';
import { useBullion } from '../hooks/useLiveGoldRate.js';

const ISSUE_CATEGORIES = [
  'Order Delay',
  'Packaging/Purity Query',
  'Payment',
  'Other',
] as const;

export function StoreAndSupportSection() {
  const { addComplaint } = useOrders();
  const { showToast } = useBullion();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderId, setOrderId] = useState('');
  const [category, setCategory] = useState<string>(ISSUE_CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Please share a brief description of your concern.');
      return;
    }

    setError('');
    const record = addComplaint({
      name: fullName.trim(),
      phone: cleanPhone,
      orderId: orderId.trim() || undefined,
      category,
      message: message.trim(),
    });

    setTicketId(record.id);
    setFullName('');
    setPhone('');
    setOrderId('');
    setMessage('');
    showToast(`Support ticket ${record.id} submitted to Nakoda Bullion.`);
  };

  const whatsappDirectUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${STORE_CONFIG.parentBrand}, I would like to connect with the showroom desk.`,
  )}`;

  return (
    <>
      <section id="visit-store" className="scroll-mt-24 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Visit Our Store (Frosted-Teal Panel) */}
            <div className="rounded-md border border-white/15 bg-[#08272C]/60 p-6 backdrop-blur-md sm:p-8 lg:col-span-6">
              <p className="eyebrow font-medium text-[#D4B675]">FLAGSHIP SHOWROOM</p>
              <h2 className="font-display mt-3 text-3xl font-normal leading-[1.15] text-[#F4F3EF]">
                {STORE_CONFIG.showroomHeading}
              </h2>
              <p className="mt-4 max-w-[46ch] text-[14px] font-light leading-relaxed text-[#F4F3EF]/72">
                Inspect hallmarked 24K CertiCard bullion editions and our signature 22K mangalsutra
                collection in person with transparent assay verification.
              </p>

              <dl className="mt-8 space-y-5 border-t border-white/[0.14] pt-7 text-[13.5px]">
                <div className="flex items-start gap-3">
                  <MapPin size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                  <div>
                    <dt className="eyebrow text-[10px] text-[#F4F3EF]/50">Address</dt>
                    <dd className="mt-1 space-y-0.5 font-light text-[#F4F3EF]/82">
                      {STORE_CONFIG.addressLines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                  <div>
                    <dt className="eyebrow text-[10px] text-[#F4F3EF]/50">Opening Hours</dt>
                    <dd className="mt-1 space-y-0.5 font-light text-[#F4F3EF]/82">
                      {STORE_CONFIG.openingHours.map((slot) => (
                        <p key={slot.days}>
                          <span className="text-[#F4F3EF]">{slot.days}:</span> {slot.time}
                        </p>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                  <div>
                    <dt className="eyebrow text-[10px] text-[#F4F3EF]/50">Phone</dt>
                    <dd className="tabular-nums mt-1 flex flex-wrap gap-x-4 gap-y-1 font-light text-[#F4F3EF]/82">
                      {STORE_CONFIG.phones.map((num) => (
                        <a
                          key={num}
                          href={`tel:${num.replace(/\s+/g, '')}`}
                          className="transition-colors hover:text-[#D4B675]"
                        >
                          {num}
                        </a>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail size={16} strokeWidth={1.25} className="mt-0.5 shrink-0 text-[#D4B675]" />
                  <div>
                    <dt className="eyebrow text-[10px] text-[#F4F3EF]/50">Email</dt>
                    <dd className="mt-1 font-light text-[#F4F3EF]/82">
                      <a
                        href={`mailto:${STORE_CONFIG.email}`}
                        className="transition-colors hover:text-[#D4B675]"
                      >
                        {STORE_CONFIG.email}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <a
                  href={STORE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow group inline-flex h-[46px] items-center justify-center gap-2 rounded-[2px] border border-white/25 px-6 font-medium text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
                >
                  <span>VIEW ON GOOGLE MAPS</span>
                  <ArrowRight
                    size={14}
                    strokeWidth={1.25}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow inline-flex h-[46px] items-center justify-center gap-2 rounded-[2px] border border-white/[0.16] px-6 font-medium text-[#F4F3EF]/82 transition-colors hover:border-white/40 hover:text-[#F4F3EF]"
                >
                  <MessageCircle size={15} strokeWidth={1.25} />
                  <span>WHATSAPP</span>
                </a>
              </div>
            </div>

            {/* Right Column: Customer Support & Complaints (Frosted-Teal Panel) */}
            <div className="rounded-md border border-white/15 bg-[#08272C]/60 p-6 backdrop-blur-md sm:p-8 lg:col-span-6">
              <p className="eyebrow font-medium text-[#D4B675]">CUSTOMER CARE DESK</p>
              <h2 className="font-display mt-3 text-3xl font-normal leading-[1.15] text-[#F4F3EF]">
                Customer Support &amp; Complaints
              </h2>
              <p className="mt-4 max-w-[48ch] text-[14px] font-light leading-relaxed text-[#F4F3EF]/72">
                Raise a delivery, packaging, purity, or payment concern directly with the owner’s
                desk. Tickets sync live into our Operations Console.
              </p>

              {ticketId ? (
                <div className="mt-8 rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/55 p-7">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#D4B675]/55 bg-[#D4B675]/10 px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#D4B675]">
                    <Check size={13} strokeWidth={1.5} />
                    <span>Ticket Logged</span>
                  </span>
                  <h3 className="mt-4 font-sans text-[22px] font-semibold text-white">
                    Complaint registered successfully.
                  </h3>
                  <p className="mt-2 text-[13.5px] font-light leading-relaxed text-[#F4F3EF]/74">
                    Your reference ticket number is{' '}
                    <span className="tabular-nums font-semibold text-[#D4B675]">{ticketId}</span>.
                    Our bullion desk has received it in the live Complaints queue and will follow up
                    on your mobile number.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketId(null)}
                    className="eyebrow mt-6 cursor-pointer border-b border-white/30 pb-1 text-[10.5px] text-[#F4F3EF]/82 transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
                  >
                    SUBMIT ANOTHER REQUEST
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cmp-name"
                        className="eyebrow mb-1.5 block text-[10px] text-[#F4F3EF]/58"
                      >
                        Full Name
                      </label>
                      <input
                        id="cmp-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Your name"
                        className="h-[44px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[13.5px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cmp-phone"
                        className="eyebrow mb-1.5 block text-[10px] text-[#F4F3EF]/58"
                      >
                        Phone Number
                      </label>
                      <input
                        id="cmp-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, ''));
                          if (error) setError('');
                        }}
                        placeholder="10-digit mobile"
                        className="tabular-nums h-[44px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[13.5px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cmp-order"
                        className="eyebrow mb-1.5 block text-[10px] text-[#F4F3EF]/58"
                      >
                        Order ID (Optional)
                      </label>
                      <input
                        id="cmp-order"
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        placeholder="#NK-2048"
                        className="tabular-nums h-[44px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 text-[13.5px] uppercase text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 placeholder:normal-case focus:border-[#D4B675] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cmp-category"
                        className="eyebrow mb-1.5 block text-[10px] text-[#F4F3EF]/58"
                      >
                        Issue Category
                      </label>
                      <select
                        id="cmp-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="h-[44px] w-full rounded-[2px] border border-white/[0.16] bg-[#0E3E45] px-3.5 text-[13.5px] text-[#F4F3EF] focus:border-[#D4B675] focus:outline-none"
                      >
                        {ISSUE_CATEGORIES.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#0E3E45] text-[#F4F3EF]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cmp-message"
                      className="eyebrow mb-1.5 block text-[10px] text-[#F4F3EF]/58"
                    >
                      Message
                    </label>
                    <textarea
                      id="cmp-message"
                      rows={4}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Describe your order, seal, purity, or payment concern..."
                      className="w-full resize-none rounded-[2px] border border-white/[0.16] bg-[#0E3E45]/45 px-3.5 py-3 text-[13.5px] text-[#F4F3EF] placeholder:text-[#F4F3EF]/35 focus:border-[#D4B675] focus:outline-none"
                    />
                  </div>

                  {error && <p className="text-[12px] text-rose-300">{error}</p>}

                  <button
                    type="submit"
                    className="eyebrow h-[48px] w-full cursor-pointer rounded-[2px] bg-[#D4B675] font-semibold text-[#0E3E45] transition-colors hover:bg-[#DFC487]"
                  >
                    SUBMIT COMPLAINT
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Luxury Footer */}
      <footer className="border-t border-white/15 bg-[#07262B]/72 py-10 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/[0.12] pb-8 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <img
                src="/assets/store-logo.png"
                alt="Nakoda Coins emblem"
                draggable={false}
                className="h-9 w-auto shrink-0 object-contain"
              />
              <div>
                <p className="font-display text-[20px] font-medium leading-none tracking-[0.14em] text-[#D4B675]">
                  NAKODA COINS
                </p>
                <p className="mt-1.5 text-[9.5px] uppercase leading-none tracking-[0.28em] text-[#F4F3EF]/62">
                  {STORE_CONFIG.parentBrand}
                </p>
              </div>
            </div>

            <nav aria-label="Footer quick links" className="flex flex-wrap gap-x-6 gap-y-2.5 text-[11px] uppercase tracking-[0.15em] text-[#F4F3EF]/72">
              <a href="#coins-catalog" className="transition-colors hover:text-[#F4F3EF]">
                Gold Coins &amp; Bars
              </a>
              <a href="#lookbook" className="transition-colors hover:text-[#F4F3EF]">
                Explore Collection
              </a>
              <Link to="/rates" className="transition-colors hover:text-[#F4F3EF]">
                Live Rates
              </Link>
              <Link to="/track" className="transition-colors hover:text-[#F4F3EF]">
                Track Order
              </Link>
              <Link
                to="/admin"
                className="text-[#F4F3EF]/50 transition-colors hover:text-[#D4B675]"
              >
                Owner Portal
              </Link>
            </nav>
          </div>

          <div className="flex flex-col items-start justify-between gap-3 pt-6 text-[11px] tracking-[0.08em] text-[#F4F3EF]/50 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {STORE_CONFIG.parentBrand} · {STORE_CONFIG.website}
            </p>
            <p className="inline-flex items-center gap-2">
              <ShieldCheck size={14} strokeWidth={1.25} className="text-[#F4F3EF]/52" />
              <span>BIS Hallmarked · Tamper-Evident CertiCard Assurance</span>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
