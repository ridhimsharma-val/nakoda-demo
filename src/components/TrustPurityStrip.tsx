import { Award, RefreshCw, ShieldCheck, Truck } from 'lucide-react';

const PILLARS = [
  {
    icon: Award,
    title: 'BIS Hallmarked',
    copy: '100% certified 24K & 22K purity verified to Indian Assay standards.',
  },
  {
    icon: ShieldCheck,
    title: 'Tamper-Proof CertiCard',
    copy: 'Sealed blister packaging printed with assay details and net fineness.',
  },
  {
    icon: Truck,
    title: 'Insured Delivery',
    copy: '100% transit-insured Pan-India shipping with OTP handoff verification.',
  },
  {
    icon: RefreshCw,
    title: 'Buyback Assurance',
    copy: 'Transparent live-rate buyback at Nakoda Bullion flagship desks.',
  },
] as const;

export function TrustPurityStrip() {
  return (
    <section
      aria-label="Purity and trust standards"
      className="border-y border-white/[0.14] bg-[#0E3E45]/28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 divide-y divide-white/[0.14] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`py-8 sm:px-6 lg:px-8 ${idx === 0 ? 'lg:pl-0' : ''} ${
                  idx === PILLARS.length - 1 ? 'lg:pr-0' : ''
                } ${idx >= 2 ? 'sm:border-t sm:border-white/[0.14] lg:border-t-0' : ''} ${
                  idx % 2 === 1 ? 'sm:border-l sm:border-white/[0.14] lg:border-l' : ''
                }`}
              >
                <Icon size={20} strokeWidth={1.25} className="text-[#D4B675]" />
                <h3 className="font-display mt-4 text-[21px] font-normal leading-snug text-[#F4F3EF]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-[30ch] text-[13px] font-light leading-relaxed text-[#F4F3EF]/66">
                  {item.copy}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
