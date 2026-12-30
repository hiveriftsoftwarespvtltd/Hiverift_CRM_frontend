import React, { useState, useEffect } from 'react';
import { Activity, RefreshCw, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { googleSheetsAPI } from '../../api';

export default function GoogleSyncLogsPage() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [sourceSystem, setSourceSystem] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const res = await googleSheetsAPI.getEvents({
        status: status === 'all' ? undefined : status,
        sourceSystem: sourceSystem === 'all' ? undefined : sourceSystem,
        search: search.trim() || undefined,
        page,
        limit: 30,
      });
      if (res.data?.success) {
        setEvents(res.data.data?.events || []);
        setTotal(res.data.data?.total || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [page, status, sourceSystem]);

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Activity size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Sync Activity & Audit Logs</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                BI-DIRECTIONAL AUDIT
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Complete directional audit trail across CRM → Google Sheets and Google Sheets → CRM events.
            </p>
          </div>
        </div>
        <button
          onClick={loadEvents}
          className="p-2.5 bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl text-white shadow-sm transition self-start md:self-auto"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm flex flex-wrap items-center gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (setPage(1), loadEvents())}
            placeholder="Search Event ID, Lead ID, Name, Spreadsheet..."
            className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>

        <select
          value={sourceSystem}
          onChange={(e) => { setSourceSystem(e.target.value); setPage(1); }}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
        >
          <option value="all">All Directions</option>
          <option value="crm">CRM → Google Sheets</option>
          <option value="google_sheets">Google Sheets → CRM</option>
        </select>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="conflict">Conflict</option>
          <option value="skipped">Skipped</option>
          <option value="quarantined">Quarantined</option>
        </select>

        <button
          onClick={() => { setPage(1); loadEvents(); }}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold"
        >
          Apply
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Lead ID / Name</th>
                <th className="py-3 px-4">Direction</th>
                <th className="py-3 px-4">Operation</th>
                <th className="py-3 px-4">Spreadsheet</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Message / Error</th>
                <th className="py-3 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No synchronization events recorded yet.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900">{ev.crmLeadId || 'NEW'}</span>
                      <span className="block text-[11px] text-slate-500">{ev.leadName || '—'}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {ev.sourceSystem === 'crm' ? 'CRM → Sheets' : 'Sheets → CRM'}
                    </td>
                    <td className="py-3 px-4 uppercase font-mono text-[11px]">{ev.operation}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{ev.spreadsheetName || ev.spreadsheetId}</p>
                      <p className="text-[10px] text-slate-400">{ev.worksheetName}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ev.status === 'success'
                            ? 'bg-indigo-50 text-indigo-700'
                            : ev.status === 'failed' || ev.status === 'quarantined'
                            ? 'bg-rose-50 text-rose-700'
                            : ev.status === 'conflict'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-[240px] truncate text-rose-600">
                      {ev.errorMessage || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Total: {total} event(s)</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1 bg-white border border-slate-200 rounded disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>
            <span>Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page * 30 >= total}
              className="p-1 bg-white border border-slate-200 rounded disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
