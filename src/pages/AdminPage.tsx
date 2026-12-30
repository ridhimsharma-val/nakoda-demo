import { useMemo, useState } from 'react';
import {
  Boxes,
  ExternalLink,
  LogOut,
  Menu,
  MessageSquareWarning,
  ShoppingBag,
  TrendingUp,
  X,
} from 'lucide-react';
import { useBullion } from '../hooks/useLiveGoldRate.js';
import { useOrders } from '../context/OrderContext.jsx';
import { AdminLoginGate } from './admin/AdminLoginGate';
import { OrdersTab } from './admin/OrdersTab';
import { RatesTab } from './admin/RatesTab';
import { ComplaintsInquiriesTab } from './admin/ComplaintsInquiriesTab';
import { InventoryTab } from './admin/InventoryTab';

const ADMIN_AUTH_KEY = 'nakoda_admin_auth_v1';
type AdminTab = 'orders' | 'rates' | 'support' | 'inventory';

function readAuth(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean>(() => readAuth());
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { source } = useBullion();
  const { orders, complaints, inquiries } = useOrders();

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Delivered').length,
    [orders],
  );
  const openSupportCount = useMemo(
    () =>
      complaints.filter((c) => c.status !== 'Resolved').length +
      inquiries.filter((i) => i.status !== 'Resolved').length,
    [complaints, inquiries],
  );

  const handleLogin = () => {
    try {
      window.sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
    } catch {
      // Ignore storage error
    }
    setAuthenticated(true);
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // Ignore storage error
    }
    setAuthenticated(false);
  };

  if (!authenticated) {
    return <AdminLoginGate onSuccess={handleLogin} />;
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof ShoppingBag;
    badge?: number;
  }[] = [
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrdersCount },
    { id: 'rates', label: 'Live Rates & Premiums', icon: TrendingUp },
    {
      id: 'support',
      label: 'Complaints & Inquiries',
      icon: MessageSquareWarning,
      badge: openSupportCount,
    },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
  ];

  const activeTitle = navItems.find((item) => item.id === activeTab)?.label ?? 'Orders';

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand + Live API Indicator */}
        <div className="border-b border-white/[0.08] px-5 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/store-logo.png"
                alt="Nakoda Coins emblem"
                draggable={false}
                className="h-8 w-auto shrink-0 object-contain"
              />
              <p className="text-[13.5px] font-semibold uppercase tracking-[0.2em] text-[#D4B675]">
                ADMIN
              </p>
            </div>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[4px] border border-white/[0.08] text-[#9FB0B5] lg:hidden"
            >
              <X size={14} strokeWidth={1.25} />
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[#8FA1A6]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                source === 'admin-override' ? 'bg-[#D4B675]' : 'bg-emerald-400'
              }`}
            />
            <span>{source === 'admin-override' ? 'Manual Override' : 'Live Feed Active'}</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`relative flex w-full cursor-pointer items-center justify-between rounded-[4px] px-3 py-2.5 text-left text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-[#19282D] text-[#D4B675]'
                    : 'text-[#9FB0B5] hover:bg-white/[0.03] hover:text-[#F1F5F6]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-0 top-1.5 w-[2px] bg-[#D4B675]"
                  />
                )}
                <span className="flex items-center gap-2.5">
                  <Icon size={15} strokeWidth={1.25} />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`tabular-nums rounded-[2px] px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-[#D4B675] text-[#0C1417]'
                        : 'bg-[#0C1417] text-[#CBD6D9] border border-white/[0.08]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="space-y-1 border-t border-white/[0.08] p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-between rounded-[4px] border border-white/[0.08] bg-[#0C1417] px-3 py-2.5 text-[12px] font-medium text-[#CBD6D9] transition-colors hover:border-[#D4B675]/50 hover:text-[#D4B675]"
        >
          <span>View Live Storefront</span>
          <ExternalLink size={13} strokeWidth={1.25} />
        </a>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-[12px] text-[#8FA1A6] transition-colors hover:bg-white/[0.03] hover:text-rose-300"
        >
          <LogOut size={14} strokeWidth={1.25} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-[#0C1417] text-[#F1F5F6]">
      {/* Desktop Slim Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-[248px] shrink-0 border-r border-white/[0.08] bg-[#131E22] lg:block">
        {sidebarBody}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/70 lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[264px] border-r border-white/[0.08] bg-[#131E22]"
          >
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between border-b border-white/[0.08] bg-[#0F181B] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#131E22] text-[#CBD6D9] lg:hidden"
            >
              <Menu size={16} strokeWidth={1.25} />
            </button>
            <h1 className="text-[16px] font-semibold tracking-[0.01em] text-[#F1F5F6]">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-[4px] border border-white/[0.08] bg-[#131E22] px-2.5 py-1 text-[11px] text-[#8FA1A6] sm:inline-flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  source === 'admin-override' ? 'bg-[#D4B675]' : 'bg-emerald-400'
                }`}
              />
              <span>
                {source === 'admin-override' ? 'Manual Override Active' : 'Auto-Feed Synced'}
              </span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'rates' && <RatesTab />}
          {activeTab === 'support' && <ComplaintsInquiriesTab />}
          {activeTab === 'inventory' && <InventoryTab />}
        </main>
      </div>
    </div>
  );
}
