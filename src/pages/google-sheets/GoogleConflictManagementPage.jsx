import React, { useState, useEffect } from 'react';
import { GitCompare, RefreshCw, CheckCircle2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleConflictManagementPage() {
  const [conflicts, setConflicts] = useState([]);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  const loadConflicts = async () => {
    try {
      setLoading(true);
      const res = await googleSheetsAPI.getConflicts({ resolutionStatus: filterStatus });
      if (res.data?.success) setConflicts(res.data.data?.conflicts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConflicts();
  }, [filterStatus]);

  const handleResolve = async (conflict, action) => {
    let manualValue;
    if (action === 'manual') {
      const prompt = await Swal.fire({
        title: `Enter Final Value for "${conflict.fieldName}"`,
        input: 'text',
        inputValue: conflict.crmValue || conflict.googleSheetsValue || '',
        showCancelButton: true,
        confirmButtonColor: '#3452FF',
      });
      if (!prompt.isConfirmed) return;
      manualValue = prompt.value;
    }

    try {
      await googleSheetsAPI.resolveConflict(conflict.conflictId, { action, manualValue });
      Swal.fire('Resolved!', 'Conflict resolved and queued cleanly for sync.', 'success');
      loadConflicts();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to resolve conflict', 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <GitCompare size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Conflict Management</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                COLLISION RESOLUTION
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              When both CRM and Google Sheets modify the same field concurrently, Admin reviews and chooses the winner safely.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white text-slate-800 border border-white/30 rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-sm focus:outline-none"
          >
            <option value="pending">Pending Conflicts</option>
            <option value="all">All Conflict History</option>
          </select>
          <button
            onClick={loadConflicts}
            className="p-2.5 bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl text-white shadow-sm transition"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {conflicts.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center space-y-2 shadow-sm">
          <CheckCircle2 size={32} className="mx-auto text-indigo-500" />
          <p className="text-sm font-bold text-slate-700">No Sync Conflicts Found</p>
          <p className="text-xs text-slate-400">Both CRM and Google Sheets fields are currently aligned cleanly.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {conflicts.map((c) => (
            <div
              key={c._id}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {c.conflictId}
                  </span>
                  <span className="ml-2 text-sm font-bold text-slate-900">
                    {c.crmLeadId} ({c.leadName || 'Lead'}) • Field:{' '}
                    <code className="font-mono text-purple-700">{c.fieldName}</code>
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-50 text-purple-700 border border-purple-200">
                  {c.resolutionStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Last Synced Value</p>
                  <p className="font-medium text-slate-700 mt-1 break-words">
                    {c.previousSyncedValue || '—'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200">
                  <p className="text-[10px] uppercase font-bold text-indigo-700">HiveRift CRM Value</p>
                  <p className="font-bold text-slate-900 mt-1 break-words">{c.crmValue || '—'}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200">
                  <p className="text-[10px] uppercase font-bold text-blue-700">Google Sheets Value</p>
                  <p className="font-bold text-slate-900 mt-1 break-words">
                    {c.googleSheetsValue || '—'}
                  </p>
                </div>
              </div>

              {c.resolutionStatus === 'pending' && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => handleResolve(c, 'accept_crm')}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold"
                  >
                    Accept CRM Value
                  </button>
                  <button
                    onClick={() => handleResolve(c, 'accept_sheets')}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold"
                  >
                    Accept Google Sheets Value
                  </button>
                  <button
                    onClick={() => handleResolve(c, 'manual')}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold"
                  >
                    Resolve Manually
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
