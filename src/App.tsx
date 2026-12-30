import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SilkBackdrop } from './components/SilkBackdrop';
import { SplashScreen } from './components/SplashScreen';
import { TopRateBar } from './components/TopRateBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EditorialSections } from './components/EditorialSections';
import { CartDrawer, SearchOverlay, type CartItem } from './components/Overlays';
import { PlaceholderPage } from './pages/PlaceholderPage';
import {
  calculateEditionPrice,
  type BullionEdition,
  type WeightGrams,
} from './data/catalog';

const SPLASH_SESSION_KEY = 'nakoda_splash_seen';

function shouldShowSplash(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => shouldShowSplash());
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activeSection, setActiveSection] = useState('hero');
  const location = useLocation();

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

  // Scroll to top when navigating between routes
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const handleAddToCart = (edition: BullionEdition, weight: WeightGrams) => {
    const key = `${edition.id}-${weight}`;
    const unitPrice = calculateEditionPrice(weight, edition.rateMultiplier);

    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          key,
          editionId: edition.id,
          title: edition.title,
          purity: edition.purity,
          weight,
          unitPrice,
          quantity: 1,
          image: edition.image,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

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
              <EditorialSections onAddToCart={handleAddToCart} />
            </main>
          }
        />
        <Route path="/rates" element={<PlaceholderPage variant="rates" />} />
        <Route path="/track" element={<PlaceholderPage variant="track" />} />
        <Route path="/admin" element={<PlaceholderPage variant="admin" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
      />
    </div>
  );
}
