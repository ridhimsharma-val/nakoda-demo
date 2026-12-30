import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  ShoppingBag,
  Home,
  Coins,
  TrendingUp,
  Package,
} from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  activeSection: string;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

interface NavItem {
  label: string;
  id: string;
  type: 'scroll' | 'route';
  target: string;
}

const DESKTOP_NAV: NavItem[] = [
  { label: 'GOLD COINS & BARS', id: 'coins-catalog', type: 'scroll', target: 'coins-catalog' },
  { label: 'EXPLORE COLLECTION', id: 'lookbook', type: 'scroll', target: 'lookbook' },
  { label: 'LIVE RATES', id: 'rates', type: 'route', target: '/rates' },
  { label: 'TRACK ORDER', id: 'track', type: 'route', target: '/track' },
  { label: 'VISIT STORE', id: 'visit-store', type: 'scroll', target: 'visit-store' },
];

export function Navbar({ cartCount, activeSection, onOpenSearch, onOpenCart }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleScrollNav = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHomeNav = () => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isNavActive = (item: NavItem) => {
    if (item.type === 'route') {
      if (item.target === '/track') return location.pathname.startsWith('/track');
      return location.pathname === item.target;
    }
    return location.pathname === '/' && activeSection === item.id;
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.14] bg-[#07262B]/72 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:h-[76px] lg:px-10">
          {/* Left: Official monogram + Bodoni Moda wordmark (no box, border, or pill) */}
          <button
            type="button"
            onClick={handleHomeNav}
            className="flex shrink-0 cursor-pointer items-center gap-2 text-left focus:outline-none focus-visible:opacity-80 sm:gap-3"
          >
            <img
              src="/assets/store-logo.png"
              alt="Nakoda Coins emblem"
              draggable={false}
              className="h-9 w-auto shrink-0 object-contain md:h-11"
            />
            <span className="flex flex-col items-start">
              <span className="font-display whitespace-nowrap text-[13px] font-medium leading-none tracking-[0.1em] text-[#D4B675] sm:text-[18px] sm:tracking-[0.14em]">
                NAKODA COINS
              </span>
              <span className="mt-1 whitespace-nowrap text-[7.5px] font-medium uppercase leading-none tracking-[0.2em] text-[#F4F3EF]/70 sm:mt-1.5 sm:text-[9.5px] sm:tracking-[0.28em]">
                NAKODA BULLION
              </span>
            </span>
          </button>

          {/* Center: Desktop navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex xl:gap-8">
            {DESKTOP_NAV.map((item) => {
              const active = isNavActive(item);
              const className = `eyebrow relative whitespace-nowrap leading-normal py-1.5 transition-colors duration-200 focus:outline-none ${
                active ? 'text-[#D4B675]' : 'text-[#F4F3EF]/82 hover:text-[#F4F3EF]'
              }`;

              const underline = active ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-px bg-[#D4B675]"
                />
              ) : null;

              if (item.type === 'route') {
                return (
                  <Link key={item.id} to={item.target} className={className}>
                    {item.label}
                    {underline}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleScrollNav(item.target)}
                  className={`${className} cursor-pointer`}
                >
                  {item.label}
                  {underline}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Admin quick-link, minimal Cart button */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search collection"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] text-[#F4F3EF]/80 transition-colors duration-200 hover:bg-white/[0.06] hover:text-[#F4F3EF] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B675] sm:h-9 sm:w-9"
            >
              <Search size={16} strokeWidth={1.25} />
            </button>

            <Link
              to="/admin"
              aria-label="Admin console"
              title="Owner Admin Console"
              className={`flex h-8 w-8 items-center justify-center rounded-[2px] transition-colors duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D4B675] sm:h-9 sm:w-9 ${
                location.pathname === '/admin'
                  ? 'text-[#D4B675]'
                  : 'text-[#F4F3EF]/82 hover:bg-white/[0.06] hover:text-[#F4F3EF]'
              }`}
            >
              <User size={17} strokeWidth={1.25} />
            </Link>

            <span aria-hidden="true" className="hidden h-4 w-px bg-white/[0.14] sm:inline-block" />

            <button
              type="button"
              onClick={onOpenCart}
              className="eyebrow tabular-nums flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-white/[0.14] px-2.5 text-[10px] tracking-[0.12em] text-[#F4F3EF] transition-colors duration-200 hover:border-white/30 hover:bg-white/[0.05] focus:outline-none focus-visible:border-[#D4B675] sm:h-9 sm:gap-2 sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]"
            >
              <span>CART ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile thumb-friendly bottom glass tab bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.14] bg-[#0E3E45]/82 backdrop-blur-md lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="grid h-16 grid-cols-5">
          <button
            type="button"
            onClick={handleHomeNav}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              location.pathname === '/' && activeSection === 'hero'
                ? 'text-[#D4B675]'
                : 'text-[#F4F3EF]/70'
            }`}
          >
            {location.pathname === '/' && activeSection === 'hero' && (
              <span className="absolute top-0 h-[1.5px] w-7 bg-[#D4B675]" />
            )}
            <Home size={18} strokeWidth={1.25} />
            <span className="text-[9.5px] font-medium uppercase tracking-[0.12em]">Home</span>
          </button>

          <button
            type="button"
            onClick={() => handleScrollNav('coins-catalog')}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              location.pathname === '/' && activeSection === 'coins-catalog'
                ? 'text-[#D4B675]'
                : 'text-[#F4F3EF]/70'
            }`}
          >
            {location.pathname === '/' && activeSection === 'coins-catalog' && (
              <span className="absolute top-0 h-[1.5px] w-7 bg-[#D4B675]" />
            )}
            <Coins size={18} strokeWidth={1.25} />
            <span className="text-[9.5px] font-medium uppercase tracking-[0.12em]">Coins</span>
          </button>

          <Link
            to="/rates"
            className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
              location.pathname === '/rates' ? 'text-[#D4B675]' : 'text-[#F4F3EF]/70'
            }`}
          >
            {location.pathname === '/rates' && (
              <span className="absolute top-0 h-[1.5px] w-7 bg-[#D4B675]" />
            )}
            <TrendingUp size={18} strokeWidth={1.25} />
            <span className="text-[9.5px] font-medium uppercase tracking-[0.12em]">Rates</span>
          </Link>

          <Link
            to="/track"
            className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
              location.pathname.startsWith('/track') ? 'text-[#D4B675]' : 'text-[#F4F3EF]/70'
            }`}
          >
            {location.pathname.startsWith('/track') && (
              <span className="absolute top-0 h-[1.5px] w-7 bg-[#D4B675]" />
            )}
            <Package size={18} strokeWidth={1.25} />
            <span className="text-[9.5px] font-medium uppercase tracking-[0.12em]">Track</span>
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex cursor-pointer flex-col items-center justify-center gap-1 text-[#F4F3EF]/70 transition-colors hover:text-[#F4F3EF]"
          >
            <div className="relative">
              <ShoppingBag size={18} strokeWidth={1.25} />
              {cartCount > 0 && (
                <span className="tabular-nums absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4B675] px-1 text-[9px] font-semibold text-[#0E3E45]">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[9.5px] font-medium uppercase tracking-[0.12em]">Cart</span>
          </button>
        </div>
      </nav>
    </>
  );
}
