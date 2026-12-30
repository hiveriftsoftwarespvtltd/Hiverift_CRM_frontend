import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  Copy,
  Check,
  Code2,
  Play,
  Save,
  Download,
  ChevronDown,
  ChevronUp,
  Webhook,
  ShieldCheck,
  Link2,
  FileSpreadsheet,
  ArrowRight,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleSyncSettingsPage() {
  const navigate = useNavigate();
  const [spreadsheets, setSpreadsheets] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [crmToSheets, setCrmToSheets] = useState(true);
  const [sheetsToCrm, setSheetsToCrm] = useState(true);
  const [scopeMode, setScopeMode] = useState('all');
  const [scopeSources, setScopeSources] = useState('');
  const [scopeStatuses, setScopeStatuses] = useState('');
  const [appsScriptData, setAppsScriptData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showScriptSource, setShowScriptSource] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const loadData = async () => {
    const [sheetsRes, scriptRes] = await Promise.all([
      googleSheetsAPI.getLinkedSpreadsheets(),
      googleSheetsAPI.getAppsScript(),
    ]);
    const list = sheetsRes.data?.data || [];
    setSpreadsheets(list);
    if (list.length > 0 && !selectedId) setSelectedId(list[0]._id);
    if (scriptRes.data?.success) setAppsScriptData(scriptRes.data.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const current = spreadsheets.find((s) => s._id === selectedId);

  useEffect(() => {
    if (!current) return;
    setSyncEnabled(Boolean(current.syncEnabled));
    setCrmToSheets(Boolean(current.crmToSheetsEnabled));
    setSheetsToCrm(Boolean(current.sheetsToCrmEnabled));
    setScopeMode(current.leadScope?.mode || 'all');
    setScopeSources((current.leadScope?.sources || []).join(', '));
    setScopeStatuses((current.leadScope?.statuses || []).join(', '));
  }, [selectedId, spreadsheets]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    try {
      setSaving(true);
      await googleSheetsAPI.updateSyncSettings(selectedId, {
        syncEnabled,
        crmToSheetsEnabled: crmToSheets,
        sheetsToCrmEnabled: sheetsToCrm,
        leadScope: {
          mode: scopeMode,
          sources: scopeSources.split(',').map((s) => s.trim()).filter(Boolean),
          statuses: scopeStatuses.split(',').map((s) => s.trim()).filter(Boolean),
        },
      });
      Swal.fire('Saved!', 'Synchronization settings updated.', 'success');
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to save sync settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleManualSync = async () => {
    if (!selectedId) return;
    try {
      setSyncing(true);
      const res = await googleSheetsAPI.manualSyncNow(selectedId);
      Swal.fire('Reconciliation Complete', res.data?.message || 'Manual sync finished.', 'success');
      loadData();
    } catch (err) {
      Swal.fire('Sync Failed', err.response?.data?.message || 'Failed manual sync', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const copyScript = () => {
    if (!appsScriptData?.code) return;
    navigator.clipboard.writeText(appsScriptData.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyWebhookUrl = () => {
    if (!appsScriptData?.webhookUrl) return;
    navigator.clipboard.writeText(appsScriptData.webhookUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const downloadScript = () => {
    if (!appsScriptData?.code) return;
    const blob = new Blob([appsScriptData.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HiveRiftSync_Code.gs';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Settings size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Synchronization Settings</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                APPS SCRIPT & WEBHOOKS
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Enable two-way directions, configure lead scope, run manual reconciliation, and deploy Google Apps Script.
            </p>
          </div>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="bg-white text-slate-800 border border-white/30 rounded-xl px-3.5 py-2.5 text-xs font-semibold min-w-[230px] shadow-sm focus:outline-none"
        >
          {spreadsheets.length === 0 ? (
            <option value="">No linked spreadsheets</option>
          ) : (
            spreadsheets.map((s) => (
              <option key={s._id} value={s._id}>
                {s.spreadsheetName} ({s.worksheetName})
              </option>
            ))
          )}
        </select>
      </div>

      {!current && (
        <div className="bg-white border border-amber-200/90 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Quick Setup Required
              </span>
              <h2 className="text-base font-bold text-slate-900">
                Link a Google Spreadsheet to Enable Two-Way Sync Controls
              </h2>
              <p className="text-xs text-slate-600 max-w-2xl">
                Connect your Google account and link at least one spreadsheet &amp; worksheet first. Once linked, your directional sync toggles, lead scope filters, and manual reconciliation controls will appear automatically here.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/google-sheets/accounts')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Link2 size={14} /> 1. Connected Accounts
              </button>
              <button
                type="button"
                onClick={() => navigate('/google-sheets/spreadsheets')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <FileSpreadsheet size={14} /> 2. Link Spreadsheet <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {current && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={syncEnabled}
                onChange={(e) => setSyncEnabled(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">Master Two-Way Sync</p>
                <p className="text-[11px] text-slate-500">Enable / Pause sync for this sheet</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={crmToSheets}
                onChange={(e) => setCrmToSheets(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">CRM → Google Sheets</p>
                <p className="text-[11px] text-slate-500">Push CRM lead creates & updates</p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={sheetsToCrm}
                onChange={(e) => setSheetsToCrm(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">Google Sheets → CRM</p>
                <p className="text-[11px] text-slate-500">Accept Apps Script webhook edits</p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Lead Sync Scope</label>
              <select
                value={scopeMode}
                onChange={(e) => setScopeMode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All CRM Leads</option>
                <option value="by_source">Filter by Lead Source</option>
                <option value="by_status">Filter by Lead Status</option>
                <option value="by_assigned">Assigned Employees</option>
                <option value="manual">Manual Explicit Scope</option>
              </select>
            </div>

            {scopeMode === 'by_source' && (
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Allowed Sources (comma-separated)
                </label>
                <input
                  type="text"
                  value={scopeSources}
                  onChange={(e) => setScopeSources(e.target.value)}
                  placeholder="website, facebook, google, whatsapp"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            )}

            {scopeMode === 'by_status' && (
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Allowed Lead Statuses (comma-separated)
                </label>
                <input
                  type="text"
                  value={scopeStatuses}
                  onChange={(e) => setScopeStatuses(e.target.value)}
                  placeholder="new, assigned, interested, won"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Play size={14} /> {syncing ? 'Running Sync & Reconciliation...' : 'Manual Sync Now & Reconcile'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Save size={14} /> {saving ? 'Saving...' : 'Save Sync Settings'}
            </button>
          </div>
        </form>
      )}

      {/* Google Apps Script Connector & Deployment Guide */}
      {appsScriptData && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-xl shrink-0">
                <Webhook size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-slate-900">
                    Google Sheet Real-Time Connector (Apps Script)
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <ShieldCheck size={11} /> HMAC-SHA256 Signed
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Install the HiveRift connector inside your Google Sheet so live cell edits and bulk pastes sync back to CRM automatically.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={copyScript}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied Script!' : 'Copy Code.gs'}
              </button>
              <button
                type="button"
                onClick={downloadScript}
                className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Download size={14} /> Download .gs
              </button>
              <button
                type="button"
                onClick={() => setShowScriptSource((prev) => !prev)}
                className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Code2 size={14} />
                {showScriptSource ? 'Hide Source' : 'View Source'}
                {showScriptSource ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
            </div>
          </div>

          {/* Webhook Endpoint Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Webhook Endpoint URL
              </p>
              <p className="text-xs font-mono text-indigo-700 truncate mt-0.5">
                {appsScriptData.webhookUrl}
              </p>
            </div>
            <button
              type="button"
              onClick={copyWebhookUrl}
              className="shrink-0 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5"
            >
              {copiedUrl ? <Check size={13} className="text-indigo-600" /> : <Copy size={13} />}
              {copiedUrl ? 'Copied URL' : 'Copy URL'}
            </button>
          </div>

          {/* Clean 3-Step Visual Deployment Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                1
              </span>
              <p className="text-xs font-bold text-slate-900">Install Connector Script</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Open your Google Sheet → <strong>Extensions → Apps Script</strong>, paste the copied{' '}
                <code className="font-mono text-slate-800">Code.gs</code>, and click <strong>Save</strong>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                2
              </span>
              <p className="text-xs font-bold text-slate-900">Authorize Webhook Secret</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Reload your Sheet, open top menu <strong>HiveRift Sync → 1. Configure Script Properties</strong>, and paste your server{' '}
                <code className="font-mono text-slate-800">GOOGLE_WEBHOOK_SECRET</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-[11px] font-bold">
                3
              </span>
              <p className="text-xs font-bold text-slate-900">Activate Live Edit Trigger</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Click <strong>HiveRift Sync → 2. Install Edit Trigger</strong> once to authorize instant row edits and bulk 100+ paste sync.
              </p>
            </div>
          </div>

          {/* Optional Collapsible Script Source (Hidden by Default) */}
          {showScriptSource && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold">Code.gs Source Preview (Read-only)</span>
                <span>Use "Copy Code.gs" or "Download .gs" above</span>
              </div>
              <pre className="max-h-72 overflow-auto p-4 bg-slate-900 text-slate-100 rounded-xl text-[11px] font-mono leading-relaxed border border-slate-800">
                {appsScriptData.code}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
