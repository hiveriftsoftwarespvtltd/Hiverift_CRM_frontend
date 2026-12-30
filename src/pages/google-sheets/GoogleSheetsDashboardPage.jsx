import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  Link2,
  CheckCircle2,
  AlertTriangle,
  Columns,
  RefreshCw,
  Play,
  Pause,
  Activity,
  GitCompare,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleSheetsDashboardPage() {
  const navigate = useNavigate();
  const [oauthConfig, setOAuthConfig] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [cfgRes, dashRes] = await Promise.all([
        googleSheetsAPI.getOAuthConfig(),
        googleSheetsAPI.getDashboard(),
      ]);
      if (cfgRes.data?.success) setOAuthConfig(cfgRes.data.data);
      if (dashRes.data?.success) setMetrics(dashRes.data.data);
    } catch (err) {
      console.error('Failed to load Google Sheets dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleSync = async (sheet) => {
    try {
      await googleSheetsAPI.updateSyncSettings(sheet._id, {
        syncEnabled: !sheet.syncEnabled,
      });
      loadData();
    } catch (err) {
      Swal.fire('Cannot Enable Sync', err.response?.data?.message || 'Update failed', 'warning');
    }
  };

  const handleSyncNow = async (sheet) => {
    try {
      setSyncingId(sheet._id);
      const res = await googleSheetsAPI.manualSyncNow(sheet._id);
      Swal.fire('Sync Complete', res.data?.message || 'Reconciliation complete.', 'success');
      loadData();
    } catch (err) {
      Swal.fire('Sync Failed', err.response?.data?.message || 'Failed to sync spreadsheet', 'error');
    } finally {
      setSyncingId('');
    }
  };

  const linkedList = metrics?.linkedSpreadsheets || [];

  return (
    <div className="space-y-6 min-w-0">
      {/* Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
              Google Sheets Two-Way Sync
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-white/15 text-indigo-50 border border-white/25">
                {metrics?.twoWaySyncStatus === 'active' ? 'Sync Active' : 'Paused / Idle'}
              </span>
            </h1>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Live bi-directional synchronization between HiveRift CRM Leads and linked Google Spreadsheets.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/google-sheets/accounts')}
            className="px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm transition"
          >
            {metrics?.connectionStatus === 'connected' ? 'Google Connected' : 'Connect Google'}
          </button>
          <button
            onClick={() => navigate('/google-sheets/settings')}
            className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-xs font-bold shadow-sm transition"
          >
            Sync Settings & Script
          </button>
          <button
            onClick={loadData}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {oauthConfig && !oauthConfig.configured && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Google Cloud OAuth Credentials Missing in Server `.env`</p>
            <p className="mt-0.5">
              Set <code className="font-mono bg-white px-1 rounded">{(oauthConfig.missingEnv || []).join(', ')}</code> in <code className="font-mono">backend-crm/.env</code> and restart backend before connecting a live Google account.
            </p>
          </div>
        </div>
      )}

      {/* Real Database Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/google-sheets/accounts')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-indigo-600 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Google Account</span>
            <Link2 size={15} className="text-indigo-600" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 truncate">
            {metrics?.connectionStatus === 'connected' ? 'Connected' : 'Disconnected'}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {metrics?.connectedAccountEmail || 'Not linked'}
          </p>
        </div>

        <div
          onClick={() => navigate('/google-sheets/spreadsheets')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-blue-500 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Linked Sheets</span>
            <FileSpreadsheet size={15} className="text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            {metrics?.totalLinkedSpreadsheets ?? 0}
          </p>
          <p className="text-[11px] text-slate-500">
            {metrics?.activeTwoWaySyncSheets ?? 0} active sync
          </p>
        </div>

        <div
          onClick={() => navigate('/google-sheets/logs')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-blue-600 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Successful Syncs</span>
            <CheckCircle2 size={15} className="text-indigo-600" />
          </div>
          <p className="text-2xl font-extrabold text-indigo-700">
            {metrics?.successfulSyncCount ?? 0}
          </p>
          <p className="text-[11px] text-slate-500">
            of {metrics?.totalProcessedEvents ?? 0} total events
          </p>
        </div>

        <div
          onClick={() => navigate('/google-sheets/logs')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-amber-500 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Pending Queue</span>
            <Clock size={15} className="text-amber-600" />
          </div>
          <p className="text-2xl font-extrabold text-amber-600">
            {metrics?.pendingSyncCount ?? 0}
          </p>
          <p className="text-[11px] text-slate-500">Background worker 5s</p>
        </div>

        <div
          onClick={() => navigate('/google-sheets/failed')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-rose-500 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Failed / Quarantined</span>
            <AlertTriangle size={15} className="text-rose-600" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600">
            {metrics?.failedSyncCount ?? 0}
          </p>
          <p className="text-[11px] text-rose-600 font-semibold">Click to retry or review</p>
        </div>

        <div
          onClick={() => navigate('/google-sheets/conflicts')}
          className="cursor-pointer bg-white border border-slate-200/80 border-t-4 border-t-purple-500 p-4 rounded-2xl shadow-sm hover:shadow-md transition space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Open Conflicts</span>
            <GitCompare size={15} className="text-purple-600" />
          </div>
          <p className="text-2xl font-extrabold text-purple-700">
            {metrics?.conflictCount ?? 0}
          </p>
          <p className="text-[11px] text-slate-500">Field-level collision review</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-cyan-500 p-4 rounded-2xl shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>Last Successful Sync</span>
            <Activity size={15} className="text-blue-600" />
          </div>
          <p className="text-xs font-bold text-slate-800 pt-1">
            {metrics?.lastSuccessfulSyncAt
              ? new Date(metrics.lastSuccessfulSyncAt).toLocaleString()
              : 'Never synced yet'}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-indigo-700 p-4 rounded-2xl shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
            <span>CRM Auth & 2FA</span>
            <ShieldCheck size={15} className="text-indigo-600" />
          </div>
          <p className="text-sm font-extrabold text-indigo-700 pt-1">Untouched / Protected</p>
        </div>
      </div>

      {/* Linked Spreadsheets Live Controls */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Linked Spreadsheets Control Center</h2>
          <button
            onClick={() => navigate('/google-sheets/spreadsheets')}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            + Link Spreadsheet
          </button>
        </div>

        {linkedList.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No spreadsheets linked yet. Connect a Google account and link a spreadsheet to start syncing.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">Spreadsheet / Tab</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Directions</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Sync</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {linkedList.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{s.spreadsheetName}</p>
                      <p className="text-[11px] font-mono text-slate-400">{s.worksheetName}</p>
                    </td>
                    <td className="py-3 px-4 capitalize">{s.leadScope?.mode || 'all'}</td>
                    <td className="py-3 px-4 space-x-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.crmToSheetsEnabled ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-400'}`}>
                        CRM→Sheet
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.sheetsToCrmEnabled ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                        Sheet→CRM
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${s.syncEnabled ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'}`}>
                        {s.syncEnabled ? s.syncStatus || 'active' : 'paused'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {s.lastSuccessfulSyncAt ? new Date(s.lastSuccessfulSyncAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleSync(s)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border inline-flex items-center gap-1 ${
                          s.syncEnabled
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}
                      >
                        {s.syncEnabled ? <Pause size={12} /> : <Play size={12} />}
                        {s.syncEnabled ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        onClick={() => handleSyncNow(s)}
                        disabled={syncingId === s._id}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <RefreshCw size={12} className={syncingId === s._id ? 'animate-spin' : ''} />
                        Sync Now
                      </button>
                      <button
                        onClick={() => navigate(`/google-sheets/mapping?spreadsheetId=${s._id}`)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Columns size={12} /> Map
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
