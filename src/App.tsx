import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BullionProvider, useBullion } from './hooks/useLiveGoldRate.js';
import { OrderProvider } from './context/OrderContext.jsx';
import { SilkBackdrop } from './components/SilkBackdrop';
import { SplashScreen } from './components/SplashScreen';
import { TopRateBar } from './components/TopRateBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EditorialSections } from './components/EditorialSections';
import { CartDrawer, SearchOverlay } from './components/Overlays';
import { ToastNoticeBanner } from './components/Toast';
import { RatesPage } from './pages/RatesPage';
import { CoinDetailPage } from './pages/CoinDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AdminPage } from './pages/AdminPage';

const SPLASH_SESSION_KEY = 'nakoda_splash_seen';

function shouldShowSplash(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

function AppShell() {
  const [showSplash, setShowSplash] = useState<boolean>(() => shouldShowSplash());
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const { cartCount } = useBullion();

  const handleSplashComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
    setShowSplash(false);
  }, []);

  // Deterministic scroll-spy tracking the section crossing the upper-middle viewport line
  useEffect(() => {
    if (location.pathname !== '/') return;

    const sectionIds = ['hero', 'coins-catalog', 'lookbook', 'visit-store'];

    const updateActiveSection = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 48) {
        setActiveSection('visit-store');
        return;
      }

      const triggerY = Math.max(160, window.innerHeight * 0.36);
      let current = 'hero';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [location.pathname]);

  // Scroll instantly to top when navigating between routes (overriding smooth scroll CSS)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  // Complete visual isolation for /admin — crisp flat dark-slate utility interface
  if (isAdminRoute) {
    return (
      <div className="min-h-svh bg-[#0C1417] text-[#F1F5F6]">
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
        <ToastNoticeBanner flat />
      </div>
    );
  }

  return (
    <div className="relative min-h-svh text-[#F4F3EF]">
      <SilkBackdrop />
      <SplashScreen visible={showSplash} onComplete={handleSplashComplete} />

      <TopRateBar />
      <Navbar
        cartCount={cartCount}
        activeSection={activeSection}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <HeroSection ready={!showSplash} />
              <EditorialSections onOpenCart={() => setCartOpen(true)} />
            </main>
          }
        />
        <Route path="/rates" element={<RatesPage />} />
        <Route path="/coins/:id" element={<CoinDetailPage onOpenCart={() => setCartOpen(true)} />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/track/:orderId" element={<TrackOrderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <ToastNoticeBanner />
    </div>
  );
}

export default function App() {
  return (
    <BullionProvider>
      <OrderProvider>
        <AppShell />
      </OrderProvider>
    </BullionProvider>
  );
}
