import { useState } from 'react';
import { useOrders, type TicketStatus } from '../../context/OrderContext.jsx';
import { useBullion } from '../../hooks/useLiveGoldRate.js';

const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Resolved'];

function normalizeTicketStatus(status: string): TicketStatus {
  if (status === 'In Progress' || status === 'Resolved') return status;
  return 'Open';
}

function ticketBadgeTone(status: TicketStatus): string {
  switch (status) {
    case 'Open':
      return 'border-amber-400/30 bg-amber-400/10 text-amber-300';
    case 'In Progress':
      return 'border-sky-400/30 bg-sky-400/10 text-sky-300';
    case 'Resolved':
      return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
}

function formatDate(iso: string): string {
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

export function ComplaintsInquiriesTab() {
  const { complaints, inquiries, updateComplaintStatus, updateInquiryStatus } = useOrders();
  const { showToast } = useBullion();
  const [subTab, setSubTab] = useState<'complaints' | 'inquiries'>('complaints');

  const openComplaints = complaints.filter(
    (c) => normalizeTicketStatus(c.status) !== 'Resolved',
  ).length;
  const openInquiries = inquiries.filter(
    (i) => normalizeTicketStatus(i.status) !== 'Resolved',
  ).length;

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
        <button
          type="button"
          onClick={() => setSubTab('complaints')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-[4px] border px-4 py-2 text-[12px] font-medium transition-colors ${
            subTab === 'complaints'
              ? 'border-[#D4B675] bg-[#D4B675]/12 text-[#D4B675]'
              : 'border-white/[0.08] bg-[#131E22] text-[#9FB0B5] hover:text-[#F1F5F6]'
          }`}
        >
          <span>Support Complaints</span>
          <span className="tabular-nums rounded-[2px] bg-[#0C1417] px-1.5 py-0.5 text-[10.5px] text-[#E3EAEC]">
            {openComplaints}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('inquiries')}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-[4px] border px-4 py-2 text-[12px] font-medium transition-colors ${
            subTab === 'inquiries'
              ? 'border-[#D4B675] bg-[#D4B675]/12 text-[#D4B675]'
              : 'border-white/[0.08] bg-[#131E22] text-[#9FB0B5] hover:text-[#F1F5F6]'
          }`}
        >
          <span>Jewellery Inquiries</span>
          <span className="tabular-nums rounded-[2px] bg-[#0C1417] px-1.5 py-0.5 text-[10.5px] text-[#E3EAEC]">
            {openInquiries}
          </span>
        </button>
      </div>

      {/* Support Complaints Table */}
      {subTab === 'complaints' && (
        <div className="overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#131E22]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0F181B] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
                  <th className="px-4 py-3.5">Ticket</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Category / Order</th>
                  <th className="px-4 py-3.5">Message</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[13px]">
                {complaints.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-[#7D9095]">
                      No complaints logged yet.
                    </td>
                  </tr>
                ) : (
                  complaints.map((ticket) => {
                    const status = normalizeTicketStatus(ticket.status);
                    return (
                      <tr key={ticket.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-4">
                          <p className="tabular-nums font-semibold text-[#D4B675]">{ticket.id}</p>
                          <p className="tabular-nums mt-0.5 text-[11px] text-[#6E8288]">
                            {formatDate(ticket.createdAt)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-[#F1F5F6]">{ticket.name || 'Guest'}</p>
                          <p className="tabular-nums mt-0.5 text-[11.5px] text-[#7D9095]">
                            +91 {ticket.phone || '—'}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-[#E3EAEC]">{ticket.category || 'General'}</p>
                          {ticket.orderId && (
                            <p className="tabular-nums mt-0.5 text-[11px] text-[#7D9095]">
                              Ref: {ticket.orderId}
                            </p>
                          )}
                        </td>
                        <td className="max-w-[340px] px-4 py-4 text-[12.5px] text-[#CBD6D9]">
                          {ticket.message}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            aria-label={`Status for ${ticket.id}`}
                            value={status}
                            onChange={(e) => {
                              const next = e.target.value as TicketStatus;
                              updateComplaintStatus(ticket.id, next);
                              showToast(`Complaint ${ticket.id} marked ${next}`);
                            }}
                            className={`h-[34px] cursor-pointer rounded-[4px] border px-2.5 text-[12px] font-medium focus:outline-none ${ticketBadgeTone(
                              status,
                            )}`}
                          >
                            {TICKET_STATUSES.map((st) => (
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Jewellery Inquiries Table */}
      {subTab === 'inquiries' && (
        <div className="overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#131E22]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0F181B] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
                  <th className="px-4 py-3.5">Inquiry ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Jewellery Piece</th>
                  <th className="px-4 py-3.5">Callback Note</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[13px]">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-[#7D9095]">
                      No jewellery callback inquiries yet.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => {
                    const status = normalizeTicketStatus(inq.status);
                    return (
                      <tr key={inq.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-4">
                          <p className="tabular-nums font-semibold text-[#D4B675]">{inq.id}</p>
                          <p className="tabular-nums mt-0.5 text-[11px] text-[#6E8288]">
                            {formatDate(inq.createdAt)}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-[#F1F5F6]">{inq.name || 'Guest'}</p>
                          <p className="tabular-nums mt-0.5 text-[11.5px] text-[#7D9095]">
                            +91 {inq.phone || '—'}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-[#E3EAEC]">{inq.pieceTitle || inq.pieceCode || '—'}</p>
                          <p className="tabular-nums mt-0.5 text-[11px] text-[#7D9095]">
                            {[inq.pieceCode, inq.netWeight].filter(Boolean).join(' · ')}
                          </p>
                        </td>
                        <td className="max-w-[320px] px-4 py-4 text-[12.5px] text-[#CBD6D9]">
                          {inq.message}
                        </td>
                        <td className="px-4 py-4">
                          <select
                            aria-label={`Status for ${inq.id}`}
                            value={status}
                            onChange={(e) => {
                              const next = e.target.value as TicketStatus;
                              updateInquiryStatus(inq.id, next);
                              showToast(`Inquiry ${inq.id} marked ${next}`);
                            }}
                            className={`h-[34px] cursor-pointer rounded-[4px] border px-2.5 text-[12px] font-medium focus:outline-none ${ticketBadgeTone(
                              status,
                            )}`}
                          >
                            {TICKET_STATUSES.map((st) => (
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
