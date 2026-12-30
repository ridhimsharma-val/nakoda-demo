import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface PlaceholderPageProps {
  variant: 'admin';
}

const CONTENT = {
  admin: {
    eyebrow: 'INTERNAL ACCESS · PHASE 5',
    title: 'Nakoda Bullion Console',
    description:
      'Live rate overrides, making-charge configuration, stock availability toggles, and order status controls arrive here in Phase 5.',
  },
} as const;

export function PlaceholderPage({ variant }: PlaceholderPageProps) {
  const copy = CONTENT[variant];

  return (
    <main className="relative z-10 flex min-h-[calc(100svh-120px)] items-center py-20 pb-28 lg:pb-20">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl border-t border-white/[0.14] pt-10">
          <p className="eyebrow font-medium text-[#D4B675]">{copy.eyebrow}</p>
          <h1 className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.06] text-[#F4F3EF]">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-[54ch] text-[15px] font-light leading-relaxed text-[#F4F3EF]/76">
            {copy.description}
          </p>

          <Link
            to="/"
            className="eyebrow mt-10 inline-flex h-[46px] items-center gap-2.5 rounded-[2px] border border-white/25 px-6 text-[#F4F3EF] transition-colors hover:border-[#D4B675] hover:text-[#D4B675]"
          >
            <ArrowLeft size={14} strokeWidth={1.25} />
            <span>RETURN TO SHOWCASE</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
