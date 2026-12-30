import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  Plus,
  Trash2,
  Columns,
  Layers,
  ExternalLink,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleLinkedSpreadsheetsPage() {
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);
  const [selectedConnId, setSelectedConnId] = useState('');
  const [remoteSheets, setRemoteSheets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [manualSheetUrlOrId, setManualSheetUrlOrId] = useState('');
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [driveError, setDriveError] = useState('');

  const [selectedRemote, setSelectedRemote] = useState(null);
  const [worksheets, setWorksheets] = useState([]);
  const [selectedWorksheetId, setSelectedWorksheetId] = useState('');
  const [scopeMode, setScopeMode] = useState('all');
  const [linking, setLinking] = useState(false);

  const [linkedSheets, setLinkedSheets] = useState([]);
  const [loadingLinked, setLoadingLinked] = useState(true);

  const loadInitial = async () => {
    try {
      setLoadingLinked(true);
      const [connRes, linkedRes] = await Promise.all([
        googleSheetsAPI.getConnections(),
        googleSheetsAPI.getLinkedSpreadsheets(),
      ]);
      const active = (connRes.data?.data || []).filter((c) => c.connectionStatus === 'connected');
      setConnections(active);
      if (active.length > 0 && !selectedConnId) {
        setSelectedConnId(active[0]._id);
      }
      if (linkedRes.data?.success) setLinkedSheets(linkedRes.data.data || []);
    } catch (e) {
      console.error('Failed loading linked spreadsheets', e);
    } finally {
      setLoadingLinked(false);
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const fetchRemoteSpreadsheets = async () => {
    if (!selectedConnId) return;
    try {
      setLoadingRemote(true);
      setDriveError('');
      const res = await googleSheetsAPI.listRemoteSpreadsheets(selectedConnId, searchTerm);
      if (res.data?.success) setRemoteSheets(res.data.data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fetch spreadsheets';
      setDriveError(msg);
      Swal.fire('Google Drive Error', msg, 'error');
    } finally {
      setLoadingRemote(false);
    }
  };

  useEffect(() => {
    if (selectedConnId) fetchRemoteSpreadsheets();
  }, [selectedConnId]);

  const handleSelectRemoteSpreadsheet = async (sheet) => {
    setSelectedRemote(sheet);
    setWorksheets([]);
    setSelectedWorksheetId('');
    try {
      const res = await googleSheetsAPI.listRemoteWorksheets(sheet.spreadsheetId, selectedConnId);
      const data = res.data?.data;
      const tabs = data?.worksheets || [];
      if (data?.spreadsheetName) {
        setSelectedRemote((prev) => ({
          ...(prev || sheet),
          spreadsheetName: data.spreadsheetName,
          spreadsheetUrl: data.spreadsheetUrl || sheet.spreadsheetUrl,
        }));
      }
      setWorksheets(tabs);
      if (tabs.length > 0) setSelectedWorksheetId(tabs[0].worksheetId);
    } catch (err) {
      Swal.fire('Worksheet Load Error', err.response?.data?.message || 'Failed to list tabs', 'error');
    }
  };

  const handleLoadManualSheet = async () => {
    const raw = manualSheetUrlOrId.trim();
    if (!raw) return;
    const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    const extractedId = match ? match[1] : raw;
    await handleSelectRemoteSpreadsheet({
      spreadsheetId: extractedId,
      spreadsheetName: extractedId,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${extractedId}/edit`,
    });
  };

  const handleConnectSpreadsheet = async () => {
    if (!selectedConnId || !selectedRemote || !selectedWorksheetId) return;
    const tab = worksheets.find((w) => w.worksheetId === selectedWorksheetId);
    if (!tab) return;

    try {
      setLinking(true);
      const res = await googleSheetsAPI.connectSpreadsheet({
        connectionId: selectedConnId,
        spreadsheetId: selectedRemote.spreadsheetId,
        spreadsheetName: selectedRemote.spreadsheetName,
        spreadsheetUrl: selectedRemote.spreadsheetUrl,
        worksheetId: tab.worksheetId,
        worksheetName: tab.worksheetName,
        leadScope: { mode: scopeMode },
      });
      if (res.data?.success) {
        Swal.fire('Linked!', `${selectedRemote.spreadsheetName} (${tab.worksheetName}) linked.`, 'success');
        setSelectedRemote(null);
        loadInitial();
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to link spreadsheet', 'error');
    } finally {
      setLinking(false);
    }
  };

  const handleDisconnect = async (sheet) => {
    const ok = await Swal.fire({
      title: `Disconnect ${sheet.spreadsheetName}?`,
      text: `Worksheet: ${sheet.worksheetName}. Historical CRM leads remain completely untouched.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
    });
    if (!ok.isConfirmed) return;

    try {
      await googleSheetsAPI.disconnectSpreadsheet(sheet._id);
      loadInitial();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to disconnect', 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <FileSpreadsheet size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Linked Spreadsheets</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                GOOGLE DRIVE PICKER
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Select spreadsheets & worksheets from your connected Google account and define explicit lead sync scopes.
            </p>
          </div>
        </div>
        <button
          onClick={loadInitial}
          className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition self-start md:self-auto"
        >
          <RefreshCw size={16} className={loadingLinked ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Picker from Connected Google Drive */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Select Spreadsheet from Google Drive</h2>
          {connections.length > 0 && (
            <select
              value={selectedConnId}
              onChange={(e) => setSelectedConnId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              {connections.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.googleAccountEmail}
                </option>
              ))}
            </select>
          )}
        </div>

        {connections.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No active Google account connected. Go to{' '}
            <button
              onClick={() => navigate('/google-sheets/accounts')}
              className="text-indigo-600 font-bold underline"
            >
              Connected Accounts
            </button>{' '}
            first.
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchRemoteSpreadsheets()}
                  placeholder="Search Google Spreadsheets by name..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <button
                onClick={fetchRemoteSpreadsheets}
                disabled={loadingRemote}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                {loadingRemote ? 'Searching...' : 'Refresh List'}
              </button>
            </div>

            {remoteSheets.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
                {remoteSheets.map((s) => (
                  <button
                    key={s.spreadsheetId}
                    type="button"
                    onClick={() => handleSelectRemoteSpreadsheet(s)}
                    className={`p-3 rounded-xl border text-left transition ${
                      selectedRemote?.spreadsheetId === s.spreadsheetId
                        ? 'bg-indigo-50 border-indigo-400'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900 truncate">{s.spreadsheetName}</p>
                    <p className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                      ID: {s.spreadsheetId}
                    </p>
                  </button>
                ))}
              </div>
            ) : driveError ? (
              <div className="p-4 rounded-xl bg-rose-50/80 border border-rose-200 text-xs text-rose-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-bold text-rose-800">Google Drive Connection Needs Attention</p>
                  <p className="text-[11px] text-rose-700 leading-relaxed">{driveError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/google-sheets/accounts')}
                  className="shrink-0 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                >
                  Open Connected Accounts
                </button>
              </div>
            ) : !loadingRemote && (
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-2">
                <p className="font-bold">
                  No Google Spreadsheets found in {connections.find((c) => c._id === selectedConnId)?.googleAccountEmail || 'this Google Drive'}.
                </p>
                <p className="text-[11px] leading-relaxed">
                  1. Open{' '}
                  <a
                    href="https://sheets.google.com/create"
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-700 font-bold underline"
                  >
                    sheets.google.com
                  </a>{' '}
                  logged in as <strong>{connections.find((c) => c._id === selectedConnId)?.googleAccountEmail}</strong> and create a Google Sheet (or share an existing Google Sheet with this email as <strong>Editor</strong>), then click <strong>Refresh List</strong>.
                </p>
              </div>
            )}

            {/* Direct Spreadsheet URL / ID Fallback */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={manualSheetUrlOrId}
                onChange={(e) => setManualSheetUrlOrId(e.target.value)}
                placeholder="Or paste full Google Sheet URL / Spreadsheet ID directly..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={handleLoadManualSheet}
                disabled={!manualSheetUrlOrId.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold"
              >
                Load Sheet by URL / ID
              </button>
            </div>

            {selectedRemote && (
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-3">
                <p className="text-xs font-bold text-indigo-900">
                  Configure Linking for: {selectedRemote.spreadsheetName}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Worksheet / Tab
                    </label>
                    <select
                      value={selectedWorksheetId}
                      onChange={(e) => setSelectedWorksheetId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold"
                    >
                      {worksheets.map((w) => (
                        <option key={w.worksheetId} value={w.worksheetId}>
                          {w.worksheetName} ({w.rowCount} rows)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      CRM Lead Sync Scope
                    </label>
                    <select
                      value={scopeMode}
                      onChange={(e) => setScopeMode(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold"
                    >
                      <option value="all">All CRM Leads</option>
                      <option value="by_source">Filter by Lead Source</option>
                      <option value="by_status">Filter by Lead Status</option>
                      <option value="by_assigned">Filter by Assigned Employee</option>
                      <option value="manual">Manual Explicit Scope Only</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleConnectSpreadsheet}
                      disabled={linking || !selectedWorksheetId}
                      className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Plus size={14} /> {linking ? 'Linking...' : 'Connect Spreadsheet'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Currently Linked Spreadsheets */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Layers size={16} className="text-indigo-600" />
          Connected Spreadsheets ({linkedSheets.length})
        </h2>

        {linkedSheets.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">No spreadsheets connected yet.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {linkedSheets.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {item.spreadsheetName}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      Sheet ID: {item.spreadsheetId}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Worksheet: <strong>{item.worksheetName}</strong> (Tab ID: {item.worksheetId}) • Scope:{' '}
                      <strong className="capitalize">{item.leadScope?.mode || 'all'}</strong>
                    </p>
                  </div>
                  {item.spreadsheetUrl && (
                    <a
                      href={item.spreadsheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600"
                      title="Open in Google Sheets"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                  <span className="text-[11px] text-slate-500">
                    {item.mappingValidated
                      ? `Mapping Validated (${item.mappingConfiguration?.length || 0} fields)`
                      : 'Column mapping pending'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/google-sheets/mapping?spreadsheetId=${item._id}`)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Columns size={13} /> Column Mapping
                    </button>
                    <button
                      onClick={() => handleDisconnect(item)}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Disconnect
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
