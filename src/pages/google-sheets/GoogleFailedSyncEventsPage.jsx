import React, { useState, useEffect } from 'react';
import { AlertTriangle, RotateCcw, RefreshCw, Archive } from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleFailedSyncEventsPage() {
  const [events, setEvents] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const loadFailed = async () => {
    try {
      setLoading(true);
      const res = await googleSheetsAPI.getFailedEvents({ limit: 50 });
      if (res.data?.success) {
        setEvents(res.data.data?.events || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFailed();
  }, []);

  const handleRetry = async (ids) => {
    try {
      setRetrying(true);
      const res = await googleSheetsAPI.retryEvents(ids);
      Swal.fire('Retry Queued', res.data?.data?.message || 'Checked eligible events.', 'info');
      setSelectedIds([]);
      loadFailed();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Retry failed', 'error');
    } finally {
      setRetrying(false);
    }
  };

  const handleArchiveLead = async (crmLeadId) => {
    const ok = await Swal.fire({
      title: `Archive Lead ${crmLeadId}?`,
      text: 'This safely soft-archives the CRM Lead because its Google Sheet row disappeared (preserves history & permanent ID).',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
    });
    if (!ok.isConfirmed) return;
    try {
      const res = await googleSheetsAPI.archiveLead(crmLeadId);
      Swal.fire('Archived', res.data?.message || 'Lead safely archived.', 'success');
      loadFailed();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Could not archive lead', 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Failed & Quarantined Events</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                ERROR RECOVERY QUEUE
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Inspect synchronization errors, safely retry transient API failures, or archive missing-row leads.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              onClick={() => handleRetry(selectedIds)}
              disabled={retrying}
              className="px-4 py-2.5 bg-white hover:bg-amber-50 text-amber-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <RotateCcw size={14} /> Retry Selected ({selectedIds.length})
            </button>
          )}
          <button
            onClick={loadFailed}
            className="p-2.5 bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl text-white shadow-sm transition"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Sel</th>
                <th className="py-3 px-4">Lead ID</th>
                <th className="py-3 px-4">Direction / Op</th>
                <th className="py-3 px-4">Status / Retries</th>
                <th className="py-3 px-4">Error Details</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Zero failed or quarantined sync events!
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(ev.eventId)}
                        onChange={(e) => {
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, ev.eventId]
                              : prev.filter((id) => id !== ev.eventId),
                          );
                        }}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {ev.crmLeadId || '—'}
                      <span className="block font-sans text-[11px] font-normal text-slate-500">
                        {ev.leadName || ''}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {ev.sourceSystem === 'crm' ? 'CRM → Sheets' : 'Sheets → CRM'}
                      <span className="block font-mono text-[10px] text-slate-400">{ev.operation}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px] uppercase">
                        {ev.status}
                      </span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">
                        Retries: {ev.retryCount || 0}/{ev.maxRetries || 5}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-rose-700 max-w-md">{ev.errorMessage}</td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {ev.status === 'failed' && ev.sourceSystem === 'crm' && (
                        <button
                          onClick={() => handleRetry([ev.eventId])}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <RotateCcw size={12} /> Retry
                        </button>
                      )}
                      {ev.operation === 'row_missing' && ev.crmLeadId && (
                        <button
                          onClick={() => handleArchiveLead(ev.crmLeadId)}
                          className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Archive size={12} /> Safe Archive Lead
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
