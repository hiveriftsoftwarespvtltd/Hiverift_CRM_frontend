import { useState, useEffect, useMemo } from 'react';
import { reconciliationAPI, invoicesAPI } from '../../api';
import {
  Scale,
  Plus,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  FileMinus,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ReconciliationPage() {
  const [activeTab, setActiveTab] = useState('ar'); // 'ar' | 'ap' | 'credit-notes'
  const [summary, setSummary] = useState(null);
  const [arAgeing, setArAgeing] = useState(null);
  const [apAgeing, setApAgeing] = useState(null);
  const [creditNotes, setCreditNotes] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal
  const [showCreditNoteModal, setShowCreditNoteModal] = useState(false);
  const [newCreditNote, setNewCreditNote] = useState({
    invoiceId: '',
    amount: '',
    reason: '',
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const unpack = (res) => {
    const raw = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
    return raw;
  };

  const extractInvoices = (res) => {
    const raw = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.invoices)) return raw.invoices;
    if (Array.isArray(raw?.data?.invoices)) return raw.data.invoices;
    if (Array.isArray(raw?.data)) return raw.data;
    return [];
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [sumRes, arRes, apRes] = await Promise.all([
        reconciliationAPI.getSummary(),
        reconciliationAPI.getArAgeing(),
        reconciliationAPI.getApAgeing(),
      ]);
      setSummary(unpack(sumRes));
      setArAgeing(unpack(arRes));
      setApAgeing(unpack(apRes));

      if (activeTab === 'credit-notes') {
        const [cnRes, invRes] = await Promise.all([
          reconciliationAPI.getCreditNotes(),
          invoicesAPI.getAll(),
        ]);
        const cnRaw = unpack(cnRes);
        setCreditNotes(Array.isArray(cnRaw) ? cnRaw : (cnRaw?.creditNotes || cnRaw?.data?.creditNotes || []));
        setInvoices(extractInvoices(invRes));
      }
    } catch (err) {
      console.error('Failed to load reconciliation data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCreditNote = async (e) => {
    e.preventDefault();
    try {
      await reconciliationAPI.createCreditNote({
        invoiceId: newCreditNote.invoiceId,
        amount: Number(newCreditNote.amount),
        reason: newCreditNote.reason,
      });
      Swal.fire('Success', 'Credit Note created. Invoice balance and GL adjusted.', 'success');
      setShowCreditNoteModal(false);
      setNewCreditNote({ invoiceId: '', amount: '', reason: '' });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create credit note', 'error');
    }
  };

  const getBucketAmount = (bucket) => {
    if (!bucket) return 0;
    if (typeof bucket === 'number') return bucket;
    if (typeof bucket === 'object') return Number(bucket.total ?? bucket.amount ?? 0);
    return Number(bucket) || 0;
  };

  const arBuckets = arAgeing?.buckets || {};
  const apBuckets = apAgeing?.buckets || {};

  const arInvoices = useMemo(() => {
    if (Array.isArray(arAgeing?.items) && arAgeing.items.length > 0) {
      return arAgeing.items;
    }
    if (arAgeing?.buckets) {
      const b = arAgeing.buckets;
      return [
        ...(b.current0To30?.invoices || []),
        ...(b.days31To60?.invoices || []),
        ...(b.days61To90?.invoices || []),
        ...(b.over90Days?.invoices || []),
      ];
    }
    return [];
  }, [arAgeing]);

  const apOrders = useMemo(() => {
    if (Array.isArray(apAgeing?.items) && apAgeing.items.length > 0) {
      return apAgeing.items;
    }
    if (apAgeing?.buckets) {
      const b = apAgeing.buckets;
      return [
        ...(b.current0To30?.orders || []),
        ...(b.days31To60?.orders || []),
        ...(b.days61To90?.orders || []),
        ...(b.over90Days?.orders || []),
      ];
    }
    return [];
  }, [apAgeing]);

  const totalAR = summary?.receivables?.totalOutstanding ?? arAgeing?.totalArOutstanding ?? 0;
  const totalAP = summary?.payables?.totalOutstanding ?? apAgeing?.totalApOutstanding ?? 0;
  const netCapital = summary?.netWorkingCapitalPosition ?? (totalAR - totalAP);
  const totalCreditNotes = summary?.receivables?.totalCreditNotesApplied ?? summary?.totalCreditNotes ?? 0;

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              AR/AP Reconciliation &amp; Credit Governance
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
              30 / 60 / 90+ DAY AGEING
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Reconcile client receivables, vendor payables, 30/60/90+ day ageing buckets, and automated Credit Note adjustments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={async () => {
              if (!Array.isArray(invoices) || invoices.length === 0) {
                try {
                  const res = await invoicesAPI.getAll();
                  setInvoices(extractInvoices(res));
                } catch (e) {
                  console.error('Failed to fetch invoices', e);
                }
              }
              setShowCreditNoteModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <Plus size={15} />
            Issue Credit Note
          </button>
        </div>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-indigo-600 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Total Receivables (AR)</p>
          <h3 className="text-2xl font-bold text-indigo-600 mt-1">
            ₹{totalAR.toLocaleString()}
          </h3>
          <p className="text-xs text-gray-400 mt-2">Uncollected client invoices</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-rose-500 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Total Payables (AP)</p>
          <h3 className="text-2xl font-bold text-rose-600 mt-1">
            ₹{totalAP.toLocaleString()}
          </h3>
          <p className="text-xs text-gray-400 mt-2">Pending vendor payments</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-blue-500 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Net Working Capital</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">
            ₹{netCapital.toLocaleString()}
          </h3>
          <p className="text-xs text-gray-400 mt-2">Liquid operating position</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-purple-500 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Credit Notes Issued</p>
          <h3 className="text-2xl font-bold text-indigo-600 mt-1">
            ₹{totalCreditNotes.toLocaleString()}
          </h3>
          <p className="text-xs text-gray-400 mt-2">Revenue write-downs / discounts</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => setActiveTab('ar')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'ar'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ArrowDownRight size={16} />
          Accounts Receivable (AR) Ageing
        </button>

        <button
          onClick={() => setActiveTab('ap')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'ap'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ArrowUpRight size={16} />
          Accounts Payable (AP) Ageing
        </button>

        <button
          onClick={() => setActiveTab('credit-notes')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'credit-notes'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileMinus size={16} />
          Credit Notes Register ({creditNotes.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200/80 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading ageing ledger...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: AR Ageing */}
            {activeTab === 'ar' && (
              <div className="space-y-6">
                {/* Ageing Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                    <p className="text-xs font-semibold text-indigo-800">Current (0 - 30 Days)</p>
                    <p className="text-lg font-bold text-indigo-900 mt-1 font-mono">
                      ₹{getBucketAmount(arBuckets.current0To30 ?? arBuckets.current).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs font-semibold text-blue-800">31 - 60 Days Overdue</p>
                    <p className="text-lg font-bold text-blue-900 mt-1 font-mono">
                      ₹{getBucketAmount(arBuckets.days31To60).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                    <p className="text-xs font-semibold text-amber-800">61 - 90 Days Overdue</p>
                    <p className="text-lg font-bold text-amber-900 mt-1 font-mono">
                      ₹{getBucketAmount(arBuckets.days61To90).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-rose-50 rounded-lg border border-rose-100">
                    <p className="text-xs font-semibold text-rose-800">&gt; 90 Days (Critical)</p>
                    <p className="text-lg font-bold text-rose-900 mt-1 font-mono">
                      ₹{getBucketAmount(arBuckets.over90Days).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Overdue Invoices List */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Invoice #</th>
                        <th className="py-3 px-4 font-semibold">Client</th>
                        <th className="py-3 px-4 font-semibold">Due Date</th>
                        <th className="py-3 px-4 font-semibold text-right">Balance Due</th>
                        <th className="py-3 px-4 font-semibold text-center">Overdue Days</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {arInvoices.map((item, idx) => {
                        const days = item.ageDays ?? item.daysOverdue ?? 0;
                        return (
                          <tr key={idx} className="hover:bg-gray-50/50">
                            <td className="py-3 px-4 font-mono font-medium text-indigo-600">
                              {item.invoiceNumber || item.invoiceNo}
                            </td>
                            <td className="py-3 px-4 font-semibold text-gray-900">
                              {item.client?.name || item.clientName || 'Client'}
                            </td>
                            <td className="py-3 px-4 text-xs text-gray-500">
                              {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : (item.date ? new Date(item.date).toLocaleDateString() : '-')}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                              ₹{(item.balanceDue ?? item.total ?? 0).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                  days > 90
                                    ? 'bg-rose-100 text-rose-800'
                                    : days > 60
                                    ? 'bg-amber-100 text-amber-800'
                                    : days > 30
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-indigo-100 text-indigo-800'
                                }`}
                              >
                                {days} days
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {arInvoices.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center py-8 text-gray-400">
                            All receivables are reconciled and fully settled.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: AP Ageing */}
            {activeTab === 'ap' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                    <p className="text-xs font-semibold text-indigo-800">Current (0 - 30 Days)</p>
                    <p className="text-lg font-bold text-indigo-900 mt-1 font-mono">
                      ₹{getBucketAmount(apBuckets.current0To30 ?? apBuckets.current).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs font-semibold text-blue-800">31 - 60 Days Pending</p>
                    <p className="text-lg font-bold text-blue-900 mt-1 font-mono">
                      ₹{getBucketAmount(apBuckets.days31To60).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
                    <p className="text-xs font-semibold text-amber-800">61 - 90 Days Pending</p>
                    <p className="text-lg font-bold text-amber-900 mt-1 font-mono">
                      ₹{getBucketAmount(apBuckets.days61To90).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-4 bg-rose-50 rounded-lg border border-rose-100">
                    <p className="text-xs font-semibold text-rose-800">&gt; 90 Days (Overdue)</p>
                    <p className="text-lg font-bold text-rose-900 mt-1 font-mono">
                      ₹{getBucketAmount(apBuckets.over90Days).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                      <tr>
                        <th className="py-3 px-4 font-semibold">PO / Bill #</th>
                        <th className="py-3 px-4 font-semibold">Vendor</th>
                        <th className="py-3 px-4 font-semibold text-right">Amount Payable</th>
                        <th className="py-3 px-4 font-semibold text-center">Pending Age</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {apOrders.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-mono font-medium text-indigo-600">{item.poNumber}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">
                            {item.vendor?.name || item.vendorName || 'Vendor'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                            ₹{(item.totalAmount ?? item.amount ?? 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                              {item.ageDays ?? item.daysPending ?? 0} days
                            </span>
                          </td>
                        </tr>
                      ))}
                      {apOrders.length === 0 && (
                        <tr>
                          <td colSpan="4" className="text-center py-8 text-gray-400">
                            No pending vendor liabilities recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: Credit Notes */}
            {activeTab === 'credit-notes' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Credit Note #</th>
                      <th className="py-3 px-4 font-semibold">Invoice Ref</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold">Reason</th>
                      <th className="py-3 px-4 font-semibold text-right">Amount Credited</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(creditNotes) ? creditNotes : []).map((cn) => (
                      <tr key={cn._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{cn.creditNoteNumber}</td>
                        <td className="py-3 px-4 font-mono text-xs text-gray-600">
                          {cn.invoice?.invoiceNo || 'INV-REF'}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {new Date(cn.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-gray-800 text-xs max-w-xs truncate">{cn.reason}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-indigo-700">
                          ₹{(cn.amount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                            Applied
                          </span>
                        </td>
                      </tr>
                    ))}
                    {creditNotes.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400">
                          No credit notes issued.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* CREATE CREDIT NOTE MODAL */}
      {showCreditNoteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Issue Commercial Credit Note</h2>
            <form onSubmit={handleCreateCreditNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Select Invoice</label>
                <select
                  required
                  value={newCreditNote.invoiceId}
                  onChange={(e) => setNewCreditNote({ ...newCreditNote, invoiceId: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                >
                  <option value="">Select Invoice</option>
                  {(Array.isArray(invoices) ? invoices : []).map((inv) => (
                    <option key={inv._id} value={inv._id}>
                      {inv.invoiceNo} - {inv.client?.name || 'Client'} (Due: ₹{(inv.balanceDue || inv.total || 0).toLocaleString()})
                    </option>
                  ))}
                </select>
                {(!Array.isArray(invoices) || invoices.length === 0) && (
                  <p className="text-xs text-gray-400 mt-1">No unpaid invoices available</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Credit Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="e.g. 5000"
                  value={newCreditNote.amount}
                  onChange={(e) => setNewCreditNote({ ...newCreditNote, amount: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Reason for Credit</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scope adjustment or discount"
                  value={newCreditNote.reason}
                  onChange={(e) => setNewCreditNote({ ...newCreditNote, reason: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-800">
                Issuing a Credit Note reduces the client's balance due and automatically creates an offsetting journal entry in the General Ledger.
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCreditNoteModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Issue Credit Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

