import { useMemo, useState } from 'react';
import { ExternalLink, Eye, Save, Search, X } from 'lucide-react';
import { formatINR } from '../../data/catalog';
import {
  ORDER_STATUSES,
  useOrders,
  type OrderRecord,
  type OrderStatus,
} from '../../context/OrderContext.jsx';
import { useBullion } from '../../hooks/useLiveGoldRate.js';

const FILTER_TABS: { id: 'All' | OrderStatus; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Order Placed', label: 'Order Placed' },
  { id: 'Payment Verified', label: 'Payment Verified' },
  { id: 'Packed (CertiCard)', label: 'Packed' },
  { id: 'Out for Delivery', label: 'Out for Delivery' },
  { id: 'Delivered', label: 'Delivered' },
];

function statusTone(status: OrderStatus): string {
  switch (status) {
    case 'Order Placed':
      return 'border-amber-400/30 bg-amber-400/10 text-amber-300';
    case 'Payment Verified':
      return 'border-sky-400/30 bg-sky-400/10 text-sky-300';
    case 'Packed (CertiCard)':
      return 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300';
    case 'Out for Delivery':
      return 'border-[#D4B675]/40 bg-[#D4B675]/10 text-[#D4B675]';
    case 'Delivered':
      return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
}

function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function isSameLocalDay(iso: string): boolean {
  try {
    const a = new Date(iso);
    const b = new Date();
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  } catch {
    return false;
  }
}

export function OrdersTab() {
  const { orders, updateOrderStatus, updateOrderNote } = useOrders();
  const { showToast } = useBullion();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [drawerAwb, setDrawerAwb] = useState('');
  const [drawerNote, setDrawerNote] = useState('');

  const kpis = useMemo(() => {
    const todaysOrders = orders.filter((o) => isSameLocalDay(o.createdAt)).length;
    const pendingProcessing = orders.filter((o) => o.status !== 'Delivered').length;
    const totalGramsSold = orders.reduce((sum, o) => sum + (o.totals?.totalWeight ?? 0), 0);
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totals?.total ?? 0), 0);
    return { todaysOrders, pendingProcessing, totalGramsSold, totalRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customer.name.toLowerCase().includes(q) ||
        order.customer.phone.toLowerCase().includes(q) ||
        (order.awb || '').toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter]);

  const selectedOrder: OrderRecord | undefined = orders.find((o) => o.id === selectedOrderId);

  const openDrawer = (order: OrderRecord) => {
    setSelectedOrderId(order.id);
    setDrawerAwb(order.awb || '');
    setDrawerNote(order.latestNote || '');
  };

  const handleStatusChange = (order: OrderRecord, nextStatus: OrderStatus) => {
    const pendingNote = draftNotes[order.id];
    updateOrderStatus(order.id, nextStatus, pendingNote, order.awb);
    showToast(`Order ${order.id} updated — synced live to customer screen`);
  };

  const handleSaveInlineNote = (order: OrderRecord) => {
    const noteValue = draftNotes[order.id] ?? order.latestNote;
    updateOrderNote(order.id, noteValue, order.awb);
    showToast(`Order ${order.id} updated — synced live to customer screen`);
  };

  const handleSaveDrawer = () => {
    if (!selectedOrder) return;
    updateOrderNote(selectedOrder.id, drawerNote, drawerAwb);
    setDraftNotes((prev) => ({ ...prev, [selectedOrder.id]: drawerNote }));
    showToast(`Order ${selectedOrder.id} updated — synced live to customer screen`);
  };

  return (
    <div className="space-y-6">
      {/* 4 Sharp KPI Cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
            Today&apos;s Orders
          </p>
          <p className="tabular-nums mt-2.5 text-[28px] font-semibold leading-none text-[#F1F5F6]">
            {kpis.todaysOrders}
          </p>
          <p className="mt-2 text-[11.5px] text-[#6E8288]">{orders.length} total in ledger</p>
        </div>

        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
            Pending Processing
          </p>
          <p className="tabular-nums mt-2.5 text-[28px] font-semibold leading-none text-[#D4B675]">
            {kpis.pendingProcessing}
          </p>
          <p className="mt-2 text-[11.5px] text-[#6E8288]">Awaiting delivery completion</p>
        </div>

        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
            Total Grams Sold
          </p>
          <p className="tabular-nums mt-2.5 text-[28px] font-semibold leading-none text-[#F1F5F6]">
            {kpis.totalGramsSold}g
          </p>
          <p className="mt-2 text-[11.5px] text-[#6E8288]">24K 995 &amp; 999.9 bullion</p>
        </div>

        <div className="rounded-[4px] border border-white/[0.08] bg-[#131E22] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
            Total Revenue
          </p>
          <p className="tabular-nums mt-2.5 text-[28px] font-semibold leading-none text-[#F1F5F6]">
            {formatINR(kpis.totalRevenue)}
          </p>
          <p className="mt-2 text-[11.5px] text-[#6E8288]">Inclusive of making &amp; 3% GST</p>
        </div>
      </div>

      {/* Search + Status Filter Tabs */}
      <div className="flex flex-col gap-4 rounded-[4px] border border-white/[0.08] bg-[#131E22] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`cursor-pointer rounded-[2px] border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#D4B675] bg-[#D4B675]/15 text-[#D4B675]'
                    : 'border-white/[0.08] bg-[#0C1417] text-[#9FB0B5] hover:border-white/20 hover:text-[#F1F5F6]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex h-[36px] w-full items-center rounded-[4px] border border-white/[0.08] bg-[#0C1417] px-3 focus-within:border-[#D4B675] lg:w-[280px]">
          <Search size={14} strokeWidth={1.25} className="mr-2 shrink-0 text-[#6E8288]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, name, phone, AWB..."
            className="h-full w-full bg-transparent text-[12.5px] text-[#F1F5F6] placeholder:text-[#5E7177] focus:outline-none"
          />
        </div>
      </div>

      {/* Orders Utility Table */}
      <div className="overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#131E22]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#0F181B] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Item(s) &amp; Wt</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5">Status (Live Sync)</th>
                <th className="px-4 py-3.5">AWB / Courier Note</th>
                <th className="px-4 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13px]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-[#7D9095]">
                    No orders match your current filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const noteValue = draftNotes[order.id] ?? order.latestNote ?? '';
                  const noteDirty = noteValue !== (order.latestNote ?? '');

                  return (
                    <tr
                      key={order.id}
                      className="align-middle transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => openDrawer(order)}
                          className="tabular-nums cursor-pointer font-semibold text-[#D4B675] hover:underline"
                        >
                          {order.id}
                        </button>
                        <p className="tabular-nums mt-0.5 text-[11px] text-[#6E8288]">
                          {formatDateShort(order.createdAt)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#F1F5F6]">{order.customer.name}</p>
                        <p className="tabular-nums mt-0.5 text-[11.5px] text-[#7D9095]">
                          +91 {order.customer.phone}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="text-[#E3EAEC]">
                          {order.items[0]?.title}
                          {order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}
                        </p>
                        <p className="tabular-nums mt-0.5 text-[11.5px] text-[#7D9095]">
                          {order.totals.totalWeight}g ·{' '}
                          {order.fulfillment.method === 'pickup' ? 'In-Store Pickup' : 'Delivery'}
                        </p>
                      </td>

                      <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-[#F1F5F6]">
                        {formatINR(order.totals.total)}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Order status for ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order, e.target.value as OrderStatus)
                          }
                          className={`h-[34px] w-[170px] cursor-pointer rounded-[4px] border px-2.5 text-[12px] font-medium focus:outline-none ${statusTone(
                            order.status,
                          )}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-[#131E22] text-[#F1F5F6]"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            aria-label={`Courier note for ${order.id}`}
                            value={noteValue}
                            onChange={(e) =>
                              setDraftNotes((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            placeholder="AWB or dispatch note..."
                            className="h-[34px] w-[220px] rounded-[4px] border border-white/[0.08] bg-[#0C1417] px-2.5 text-[12px] text-[#E3EAEC] placeholder:text-[#55686E] focus:border-[#D4B675] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveInlineNote(order)}
                            className={`inline-flex h-[34px] cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 text-[11px] font-medium transition-colors ${
                              noteDirty
                                ? 'border-[#D4B675] bg-[#D4B675] text-[#0C1417]'
                                : 'border-white/[0.1] bg-[#0C1417] text-[#9FB0B5] hover:border-white/25 hover:text-[#F1F5F6]'
                            }`}
                          >
                            <Save size={12} strokeWidth={1.5} />
                            <span>Save</span>
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openDrawer(order)}
                          className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-white/[0.08] bg-[#0C1417] px-3 text-[11.5px] text-[#9FB0B5] transition-colors hover:border-white/25 hover:text-[#F1F5F6]"
                        >
                          <Eye size={13} strokeWidth={1.25} />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Solid Dark-Slate Slide-Over Order Details Drawer (NO backdrop blur) */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.id} details`}
          onClick={() => setSelectedOrderId(null)}
          className="fixed inset-0 z-50 flex justify-end bg-black/65"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[460px] flex-col border-l border-white/[0.08] bg-[#131E22]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#8FA1A6]">
                  Order Details
                </p>
                <p className="tabular-nums mt-0.5 text-[20px] font-semibold text-[#D4B675]">
                  {selectedOrder.id}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close order drawer"
                onClick={() => setSelectedOrderId(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#0C1417] text-[#9FB0B5] hover:text-[#F1F5F6]"
              >
                <X size={15} strokeWidth={1.25} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 text-[13px]">
              {/* Status & Quick Link */}
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-flex rounded-[2px] border px-2.5 py-1 text-[11px] font-medium ${statusTone(
                    selectedOrder.status,
                  )}`}
                >
                  {selectedOrder.status}
                </span>
                <a
                  href={`/track/${selectedOrder.id.replace('#', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11.5px] text-[#D4B675] hover:underline"
                >
                  <span>Open /track view</span>
                  <ExternalLink size={12} strokeWidth={1.25} />
                </a>
              </div>

              {/* Customer & Address */}
              <div className="rounded-[4px] border border-white/[0.08] bg-[#0C1417] p-4">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#7D9095]">
                  Customer &amp; Fulfillment
                </p>
                <p className="mt-2 font-medium text-[#F1F5F6]">{selectedOrder.customer.name}</p>
                <p className="tabular-nums text-[#9FB0B5]">+91 {selectedOrder.customer.phone}</p>
                <p className="mt-2 text-[#CBD6D9]">
                  {selectedOrder.fulfillment.address}, {selectedOrder.fulfillment.city} —{' '}
                  {selectedOrder.fulfillment.pincode}
                </p>
                {selectedOrder.fulfillment.pickupSlot && (
                  <p className="mt-1.5 text-[12px] text-[#D4B675]">
                    Slot: {selectedOrder.fulfillment.pickupSlot}
                  </p>
                )}
                <p className="mt-2 text-[11.5px] text-[#7D9095]">
                  Payment: {selectedOrder.paymentMethod}
                </p>
              </div>

              {/* Ordered Items */}
              <div>
                <p className="mb-2.5 text-[10.5px] uppercase tracking-[0.14em] text-[#7D9095]">
                  Items ({selectedOrder.totals.totalWeight}g total)
                </p>
                <ul className="divide-y divide-white/[0.06] rounded-[4px] border border-white/[0.08] bg-[#0C1417]">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={`${item.productId}-${idx}`} className="flex items-center gap-3 p-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-10 w-16 shrink-0 rounded-[2px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#F1F5F6]">{item.title}</p>
                        <p className="tabular-nums text-[11px] text-[#7D9095]">
                          Qty {item.quantity} · Locked {formatINR(item.ratePerGram)}/g
                        </p>
                      </div>
                      <span className="tabular-nums font-medium text-[#F1F5F6]">
                        {formatINR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-3 text-[12.5px]">
                  <div className="flex justify-between text-[#8FA1A6]">
                    <span>Base Gold</span>
                    <span className="tabular-nums text-[#E3EAEC]">
                      {formatINR(selectedOrder.totals.baseGold)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#8FA1A6]">
                    <span>Making Charges</span>
                    <span className="tabular-nums text-[#E3EAEC]">
                      {formatINR(selectedOrder.totals.making)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#8FA1A6]">
                    <span>GST (3%)</span>
                    <span className="tabular-nums text-[#E3EAEC]">
                      {formatINR(selectedOrder.totals.gst)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/[0.08] pt-2 text-[14px] font-semibold text-[#F1F5F6]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">{formatINR(selectedOrder.totals.total)}</span>
                  </div>
                </div>
              </div>

              {/* Editable AWB + Live Courier Note */}
              <div className="space-y-3 border-t border-white/[0.08] pt-4">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#7D9095]">
                  Dispatch &amp; Courier Sync
                </p>
                <div>
                  <label className="mb-1 block text-[11px] text-[#8FA1A6]">
                    AWB / Pickup Reference
                  </label>
                  <input
                    type="text"
                    value={drawerAwb}
                    onChange={(e) => setDrawerAwb(e.target.value)}
                    placeholder="SQ-884120934IN"
                    className="tabular-nums h-[38px] w-full rounded-[4px] border border-white/[0.1] bg-[#0C1417] px-3 text-[12.5px] text-[#F1F5F6] focus:border-[#D4B675] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-[#8FA1A6]">
                    Customer-Visible Status Note
                  </label>
                  <textarea
                    rows={3}
                    value={drawerNote}
                    onChange={(e) => setDrawerNote(e.target.value)}
                    className="w-full resize-none rounded-[4px] border border-white/[0.1] bg-[#0C1417] px-3 py-2 text-[12.5px] text-[#F1F5F6] focus:border-[#D4B675] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveDrawer}
                  className="flex h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-[4px] bg-[#D4B675] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0C1417] hover:bg-[#DFC487]"
                >
                  <Save size={14} strokeWidth={1.5} />
                  <span>Save &amp; Sync to Customer</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
