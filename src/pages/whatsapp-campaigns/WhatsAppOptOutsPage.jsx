import React, { useState, useEffect } from 'react';
import {
  ShieldOff,
  Search,
  RefreshCw,
  Plus,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppOptOutsPage() {
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase().trim();
  const designation = (user?.designation || '').toLowerCase().trim();
  const isManagerOrAdmin =
    ['admin', 'super_admin', 'superadmin', 'management'].includes(role) ||
    Boolean(user?.isDepartmentHead) ||
    designation.includes('manager') ||
    designation.includes('head');

  const [optOuts, setOptOuts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [resubscribedCount, setResubscribedCount] = useState(0);
  const [status, setStatus] = useState('active'); // 'active' | 'resubscribed' | 'all'
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 25;

  const [showAddModal, setShowAddModal] = useState(false);
  const [addPhone, setAddPhone] = useState('');
  const [addName, setAddName] = useState('');
  const [addReason, setAddReason] = useState('manual');
  const [submitting, setSubmitting] = useState(false);

  const fetchOptOuts = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getOptOuts({
        status,
        search: search.trim() || undefined,
        page,
        limit,
      });
      if (res.data?.success) {
        const d = res.data.data;
        setOptOuts(d.optOuts || []);
        setTotal(d.total || 0);
        setActiveCount(d.activeCount || 0);
        setResubscribedCount(d.resubscribedCount || 0);
      }
    } catch (e) {
      console.error('Failed to load opt-outs', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptOuts();
  }, [status, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOptOuts();
  };

  const handleAddOptOut = async (e) => {
    e.preventDefault();
    const digits = addPhone.replace(/\D/g, '').slice(-10);
    if (digits.length < 7) {
      Swal.fire('Invalid Phone', 'Enter a valid mobile number.', 'warning');
      return;
    }
    try {
      setSubmitting(true);
      await whatsappCampaignsAPI.addOptOut({
        phoneNumber: digits,
        contactName: addName.trim(),
        reason: addReason,
      });
      Swal.fire('Suppressed', 'Contact added to WhatsApp opt-out list.', 'success');
      setShowAddModal(false);
      setAddPhone('');
      setAddName('');
      fetchOptOuts();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add opt-out', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResubscribe = async (item) => {
    const { value: reason } = await Swal.fire({
      title: `Re-subscribe ${item.contactName || item.phoneNumber}?`,
      text: 'Only re-subscribe if explicit fresh customer consent has been obtained. Enter consent reference:',
      input: 'text',
      inputPlaceholder: 'e.g. Customer replied YES on WhatsApp / Written consent on call',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
      confirmButtonText: 'Confirm Re-subscribe',
      inputValidator: (val) => (!val || val.trim().length < 3 ? 'Consent reason is required (min 3 chars)' : null),
    });

    if (reason) {
      try {
        await whatsappCampaignsAPI.resubscribeOptOut(item._id, reason.trim());
        Swal.fire('Re-subscribed', 'Contact can receive campaigns again.', 'success');
        fetchOptOuts();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to re-subscribe contact', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Emerald Hero Header */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <ShieldOff size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Opt-Out & Suppression Management
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                COMPLIANCE GUARD
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Contacts replying STOP, UNSUBSCRIBE, or NOT INTERESTED are automatically suppressed from marketing campaigns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isManagerOrAdmin && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-rose-50 text-rose-700 rounded-xl text-xs font-bold shadow-sm transition"
            >
              <Plus size={16} />
              Add Opt-Out
            </button>
          )}
          <button
            onClick={fetchOptOuts}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
            title="Refresh list"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 border-t-4 border-t-rose-500 p-4 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500">Active Suppressed Contacts</span>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white border border-slate-200/80 border-t-4 border-t-indigo-600 p-4 rounded-xl shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-500">Re-Subscribed (With Consent)</span>
          <p className="text-2xl font-extrabold text-indigo-600 mt-1">{resubscribedCount}</p>
        </div>
        <div className="bg-white border border-slate-200/80 border-t-4 border-t-amber-500 p-4 rounded-xl shadow-sm flex items-center gap-3">
          <AlertTriangle size={22} className="text-amber-500 flex-shrink-0" />
          <p className="text-xs text-slate-600 leading-relaxed">
            Queue workers re-verify this list right before sending every campaign message to prevent unwanted broadcasts.
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { id: 'active', label: `Suppressed (${activeCount})` },
            { id: 'resubscribed', label: `Re-subscribed (${resubscribedCount})` },
            { id: 'all', label: 'All History' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatus(tab.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                status === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search phone, name, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button type="submit" className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg">
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Source</th>
                <th className="py-3.5 px-4">Reason / Message</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Opted Out Date</th>
                {isManagerOrAdmin && <th className="py-3.5 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading opt-out records...
                  </td>
                </tr>
              ) : optOuts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <CheckCircle2 size={28} className="mx-auto mb-2 text-indigo-500" />
                    No contacts found in this view.
                  </td>
                </tr>
              ) : (
                optOuts.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {item.contactName || 'WhatsApp Contact'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 font-semibold">
                      +91 {item.phoneNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                        {item.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="font-semibold uppercase text-[11px]">{item.reason}</span>
                      {item.triggerMessage && (
                        <span className="block text-[11px] text-slate-400 truncate max-w-[220px]">
                          "{item.triggerMessage}"
                        </span>
                      )}
                      {!item.isActive && item.reSubscribedReason && (
                        <span className="block text-[11px] text-indigo-600">
                          Re-subscribed: {item.reSubscribedReason} ({item.reSubscribedByName || 'Admin'})
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.isActive ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          Suppressed
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Re-subscribed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {item.optedOutAt ? new Date(item.optedOutAt).toLocaleString() : '—'}
                    </td>
                    {isManagerOrAdmin && (
                      <td className="py-3.5 px-4 text-right">
                        {item.isActive && (
                          <button
                            onClick={() => handleResubscribe(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold transition"
                          >
                            <UserCheck size={13} />
                            Re-subscribe
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Total: {total} record(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-slate-200 bg-white disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>
            <span>Page {page}</span>
            <button
              disabled={page * limit >= total}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded border border-slate-200 bg-white disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Add Opt-Out Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddOptOut} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add Contact to Suppression List</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number *</label>
              <input
                type="text"
                required
                placeholder="10-digit mobile number"
                value={addPhone}
                onChange={(e) => setAddPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Contact Name (optional)</label>
              <input
                type="text"
                placeholder="Customer Name"
                value={addName}
                onChange={(e) => setAddName(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-rose-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Reason</label>
              <select
                value={addReason}
                onChange={(e) => setAddReason(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              >
                <option value="manual">Manual Admin Suppression</option>
                <option value="stop">Customer Requested STOP</option>
                <option value="not_interested">Not Interested</option>
                <option value="unsubscribe">Unsubscribed</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Suppress Contact'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
