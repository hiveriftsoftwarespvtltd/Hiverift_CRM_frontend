import React, { useState, useEffect } from 'react';
import { Layers, RefreshCw, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleWorksheetManagementPage() {
  const [linkedSheets, setLinkedSheets] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [remoteTabs, setRemoteTabs] = useState([]);
  const [headersData, setHeadersData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creatingCol, setCreatingCol] = useState(false);

  const loadSheets = async () => {
    try {
      setLoading(true);
      const res = await googleSheetsAPI.getLinkedSpreadsheets();
      const list = res.data?.data || [];
      setLinkedSheets(list);
      if (list.length > 0 && !selectedId) setSelectedId(list[0]._id);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSheets();
  }, []);

  const currentSheet = linkedSheets.find((s) => s._id === selectedId);

  const loadWorksheetDetails = async (sheet) => {
    if (!sheet?.connectionId?._id && !sheet?.connectionId) return;
    const connId = sheet.connectionId?._id || sheet.connectionId;
    try {
      const [tabsRes, hdrRes] = await Promise.all([
        googleSheetsAPI.listRemoteWorksheets(sheet.spreadsheetId, connId),
        googleSheetsAPI.getWorksheetHeaders(sheet.spreadsheetId, connId, sheet.worksheetName),
      ]);
      setRemoteTabs(tabsRes.data?.data?.worksheets || []);
      setHeadersData(hdrRes.data?.data || null);
    } catch (err) {
      Swal.fire('Google Sheets Error', err.response?.data?.message || 'Failed to read worksheet details', 'error');
    }
  };

  useEffect(() => {
    if (currentSheet) loadWorksheetDetails(currentSheet);
  }, [selectedId, linkedSheets]);

  const handleSwitchWorksheet = async (tab) => {
    if (!currentSheet) return;
    try {
      await googleSheetsAPI.updateWorksheet(currentSheet._id, {
        worksheetId: tab.worksheetId,
        worksheetName: tab.worksheetName,
      });
      Swal.fire('Worksheet Updated', `Switched active tab to "${tab.worksheetName}".`, 'success');
      loadSheets();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to switch worksheet', 'error');
    }
  };

  const handleCreateIdColumn = async () => {
    if (!currentSheet) return;
    const confirm = await Swal.fire({
      title: 'Create crm_lead_id Column?',
      text: `This will safely append "crm_lead_id" to Row 1 of "${currentSheet.worksheetName}".`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
      confirmButtonText: 'Yes, Add Header Column',
    });
    if (!confirm.isConfirmed) return;

    try {
      setCreatingCol(true);
      const res = await googleSheetsAPI.ensureCrmLeadIdColumn(currentSheet._id);
      Swal.fire('Done', res.data?.data?.message || 'crm_lead_id column verified.', 'success');
      loadWorksheetDetails(currentSheet);
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add crm_lead_id header', 'error');
    } finally {
      setCreatingCol(false);
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Layers size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Worksheet Management</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                TAB & SCHEMA INSPECTOR
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Inspect worksheet tabs, preview header row & sample data, and verify the mandatory crm_lead_id column.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bg-white text-slate-800 border border-white/30 rounded-xl px-3.5 py-2.5 text-xs font-semibold min-w-[220px] shadow-sm focus:outline-none"
          >
            {linkedSheets.length === 0 ? (
              <option value="">No linked spreadsheets</option>
            ) : (
              linkedSheets.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.spreadsheetName} ({s.worksheetName})
                </option>
              ))
            )}
          </select>
          <button
            onClick={loadSheets}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {!currentSheet && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center text-xs text-slate-500 shadow-sm">
          No spreadsheets linked yet. Connect a Google account under <strong>Connected Accounts</strong> and link a spreadsheet under <strong>Linked Spreadsheets</strong> first.
        </div>
      )}

      {currentSheet && (
        <>
          {/* Available Worksheet Tabs */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Worksheets in "{currentSheet.spreadsheetName}"
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {remoteTabs.map((tab) => {
                const isActive = tab.worksheetName === currentSheet.worksheetName;
                return (
                  <div
                    key={tab.worksheetId}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      isActive ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{tab.worksheetName}</span>
                      {isActive && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-slate-500">
                      Tab ID: {tab.worksheetId} • {tab.rowCount}×{tab.columnCount}
                    </p>
                    {!isActive && (
                      <button
                        onClick={() => handleSwitchWorksheet(tab)}
                        className="w-full py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700"
                      >
                        Set Active Worksheet
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mandatory crm_lead_id Check & Row 1 Headers */}
          {headersData && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {headersData.hasCrmLeadIdColumn ? (
                    <CheckCircle2 size={18} className="text-indigo-600" />
                  ) : (
                    <AlertCircle size={18} className="text-amber-600" />
                  )}
                  <h2 className="text-sm font-bold text-slate-900">
                    Header Columns ({headersData.headers.length})
                  </h2>
                </div>

                {!headersData.hasCrmLeadIdColumn && (
                  <button
                    onClick={handleCreateIdColumn}
                    disabled={creatingCol}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                  >
                    <PlusCircle size={14} />
                    {creatingCol ? 'Adding...' : 'Create Mandatory crm_lead_id Column'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {headersData.headers.map((h, i) => (
                  <span
                    key={`${h}-${i}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border ${
                      h.toLowerCase() === 'crm_lead_id'
                        ? 'bg-indigo-50 text-indigo-800 border-indigo-300 font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {h || `(Empty Col ${i + 1})`}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
