import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud, FileText, CheckCircle2, AlertCircle, ArrowRight,
  ShieldCheck, RefreshCw, FileSpreadsheet, Eye, Database, Sparkles, Check,
  AlertTriangle, Info, Download
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppImportLeadsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Role check: Only Super Admin can toggle CRM sync
  const userRole = (user?.role || '').toLowerCase().trim();
  const isSuperAdmin = ['super_admin', 'superadmin', 'admin'].includes(userRole);

  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  // Column Mapping
  const [fieldMapping, setFieldMapping] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
  });

  // Super Admin CRM Option (Default: NO)
  const [saveToCrm, setSaveToCrm] = useState(false);

  // Import Execution & Final Report
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState(null);

  // Batch History
  const [batches, setBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  const fetchBatches = async () => {
    try {
      setLoadingBatches(true);
      const res = await whatsappCampaignsAPI.getImportBatches();
      if (res.data?.success) {
        setBatches(res.data.data || []);
      }
    } catch (e) {
      console.error('Failed to load import batches', e);
    } finally {
      setLoadingBatches(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setImportReport(null);
    setParsedData(null);

    // Auto-parse on upload
    const formData = new FormData();
    formData.append('file', selected);

    try {
      setParsing(true);
      const res = await whatsappCampaignsAPI.parseFile(formData);
      if (res.data?.success) {
        const d = res.data.data;
        setParsedData(d);
        setFieldMapping({
          name: d.suggestedMapping?.name || d.headers?.find(h => /name/i.test(h)) || '',
          phone: d.suggestedMapping?.phone || d.headers?.find(h => /phone|mobile|contact/i.test(h)) || '',
          email: d.suggestedMapping?.email || d.headers?.find(h => /email|mail/i.test(h)) || '',
          company: d.suggestedMapping?.company || d.headers?.find(h => /company|org/i.test(h)) || '',
        });
      }
    } catch (err) {
      Swal.fire('File Parse Error', err.response?.data?.message || 'Failed to extract records from file', 'error');
      setFile(null);
    } finally {
      setParsing(false);
    }
  };

  const handleExecuteImport = async () => {
    if (!parsedData || !parsedData.allRecords || parsedData.allRecords.length === 0) {
      Swal.fire('No Data', 'No records detected to import', 'warning');
      return;
    }

    if (!fieldMapping.phone) {
      Swal.fire('Missing Phone Mapping', 'Please map a phone number column before importing.', 'warning');
      return;
    }

    try {
      setImporting(true);
      const payload = {
        fileName: parsedData.fileName,
        fileType: parsedData.fileType,
        records: parsedData.allRecords,
        fieldMapping,
        saveToCrm: isSuperAdmin ? saveToCrm : false,
      };

      const res = await whatsappCampaignsAPI.importLeads(payload);
      if (res.data?.success) {
        setImportReport(res.data.data);
        fetchBatches();
        Swal.fire({
          icon: 'success',
          title: 'Import Complete!',
          text: `Successfully imported ${res.data.data.report?.successfullyImported || 0} leads into WhatsApp database.`,
        });
      }
    } catch (err) {
      Swal.fire('Import Error', err.response?.data?.message || 'Failed to execute import', 'error');
    } finally {
      setImporting(false);
    }
  };

  const resetImport = () => {
    setFile(null);
    setParsedData(null);
    setImportReport(null);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <UploadCloud size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">Multi-File Lead Importer</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                CSV • EXCEL • PDF • TXT • DOCX
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Import audience from CSV, Excel (XLSX, XLS), PDF, TXT, or DOCX into your dedicated WhatsApp lead database.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/whatsapp-campaigns/imported-leads')}
          className="px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-sm font-bold transition shadow-sm"
        >
          View All Imported Leads &rarr;
        </button>
      </div>

      {/* Main Flow: Upload or Preview or Report */}
      {!parsedData && !importReport ? (
        /* STEP 1: Upload Dropzone */
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center space-y-6 shadow-sm">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-20 h-20 bg-indigo-50 border-2 border-dashed border-indigo-300 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto transition-transform hover:scale-105">
              <UploadCloud size={38} className={parsing ? 'animate-bounce' : ''} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">Choose or Drop Leads File</h3>
              <p className="text-xs text-slate-500 mt-1">
                Supports CSV, Excel (.xlsx, .xls), PDF, Text (.txt), and Word (.docx).
              </p>
            </div>

            <label className="inline-block cursor-pointer">
              <span className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition shadow-sm inline-flex items-center gap-2">
                <FileSpreadsheet size={18} />
                Browse File
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls,.pdf,.txt,.docx"
                onChange={handleFileChange}
                disabled={parsing}
                className="hidden"
              />
            </label>

            {parsing && (
              <div className="flex items-center justify-center gap-2 text-xs text-indigo-600 font-semibold">
                <RefreshCw size={14} className="animate-spin" />
                Extracting and validating contacts from file...
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-100 grid grid-cols-2 md:grid-cols-5 gap-3 text-xs text-slate-500">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
              <p className="font-bold text-slate-900 mb-0.5">CSV File</p>
              <span>Auto column detect</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
              <p className="font-bold text-slate-900 mb-0.5">Excel Sheets</p>
              <span>.xlsx & .xls supported</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
              <p className="font-bold text-slate-900 mb-0.5">PDF Documents</p>
              <span>Text & phone extraction</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
              <p className="font-bold text-slate-900 mb-0.5">Notepad / TXT</p>
              <span>Plain text lists</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
              <p className="font-bold text-slate-900 mb-0.5">Word (.docx)</p>
              <span>Doc extraction</span>
            </div>
          </div>
        </div>
      ) : parsedData && !importReport ? (
        /* STEP 2: Preview, Field Mapping & Super Admin Option */
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet size={20} className="text-indigo-600" />
                Import Preview & Mapping
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                {parsedData.fileName} • {parsedData.totalRowsDetected} rows detected
              </p>
            </div>
            <button
              onClick={resetImport}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Choose Different File
            </button>
          </div>

          {/* Validation Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <span className="text-xs text-slate-500 font-medium">Total Rows Detected</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{parsedData.totalRowsDetected}</p>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl">
              <span className="text-xs text-indigo-700 font-bold">Valid Phone Numbers</span>
              <p className="text-2xl font-extrabold text-indigo-700 mt-1">{parsedData.validCount}</p>
            </div>
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl">
              <span className="text-xs text-rose-700 font-bold">Invalid / Missing Phone</span>
              <p className="text-2xl font-extrabold text-rose-700 mt-1">{parsedData.invalidCount}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <span className="text-xs text-slate-500 font-medium">Detected Format</span>
              <p className="text-2xl font-extrabold uppercase text-slate-700 mt-1">{parsedData.fileType}</p>
            </div>
          </div>

          {/* Column Mapping Section */}
          <div className="bg-slate-50/70 border border-slate-200 p-5 rounded-xl space-y-4">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Map File Columns to Database Fields</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Phone Number Field <span className="text-rose-500">*</span>
                </label>
                <select
                  value={fieldMapping.phone}
                  onChange={(e) => setFieldMapping({ ...fieldMapping, phone: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-slate-800 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm"
                >
                  <option value="">-- Select Phone Column --</option>
                  {parsedData.headers?.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Lead Name Field
                </label>
                <select
                  value={fieldMapping.name}
                  onChange={(e) => setFieldMapping({ ...fieldMapping, name: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-slate-800 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm"
                >
                  <option value="">-- Select Name Column --</option>
                  {parsedData.headers?.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Email Address Field
                </label>
                <select
                  value={fieldMapping.email}
                  onChange={(e) => setFieldMapping({ ...fieldMapping, email: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-slate-800 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm"
                >
                  <option value="">-- Optional: Select Email --</option>
                  {parsedData.headers?.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Company / Organization Field
                </label>
                <select
                  value={fieldMapping.company}
                  onChange={(e) => setFieldMapping({ ...fieldMapping, company: e.target.value })}
                  className="w-full bg-white border border-slate-300 text-slate-800 p-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm"
                >
                  <option value="">-- Optional: Select Company --</option>
                  {parsedData.headers?.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* SUPER ADMIN ONLY: Save to CRM Option */}
          {isSuperAdmin ? (
            <div className="bg-amber-50/60 border border-amber-200/80 p-5 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={20} className="text-amber-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Super Admin Setting: Save Imported Leads to Main CRM Leads?
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                    Super Admin Exclusive
                  </span>
                </div>

                <div className="flex items-center gap-2 bg-white border border-slate-200 p-1 rounded-xl shadow-xs">
                  <button
                    type="button"
                    onClick={() => setSaveToCrm(false)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      !saveToCrm
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    NO (Keep Separate)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaveToCrm(true)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      saveToCrm
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    YES (Sync to CRM)
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {saveToCrm ? (
                  <span className="text-amber-900 font-medium flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                    <span><strong>YES Selected:</strong> These leads will be saved into the separate WhatsApp collection AND also created as formal CRM leads in your sales pipeline using existing validation and duplicate prevention rules.</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-indigo-600 shrink-0" />
                    <span><strong>NO Selected (Default & Recommended):</strong> Records will strictly be saved ONLY in the WhatsApp Imported Leads database. They will NOT touch or modify your existing CRM leads pipeline.</span>
                  </span>
                )}
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs text-slate-500 flex items-center gap-1.5">
              <Info size={14} className="text-blue-500 shrink-0" />
              <span>Imported records will be stored exclusively in your WhatsApp leads database without modifying existing CRM leads.</span>
            </div>
          )}

          {/* Sample Records Table Preview */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Sample Records Preview (First {parsedData.sampleRecords?.length || 0})
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-600 uppercase font-bold">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Mapped Name</th>
                    <th className="py-2.5 px-3">Mapped Phone</th>
                    <th className="py-2.5 px-3">Mapped Email</th>
                    <th className="py-2.5 px-3">Mapped Company</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {parsedData.sampleRecords?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold text-slate-900">
                        {row[fieldMapping.name] || row.name || '—'}
                      </td>
                      <td className="py-2 px-3 font-mono text-indigo-700 font-semibold">
                        {row[fieldMapping.phone] || row.phone || row.phoneNumber || '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-500">
                        {row[fieldMapping.email] || row.email || '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        {row[fieldMapping.company] || row.company || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={resetImport}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleExecuteImport}
              disabled={importing}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm active:scale-95 disabled:opacity-50"
            >
              {importing ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Importing Records...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Confirm & Import Leads
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* STEP 3: Final Import Report */
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 space-y-6 shadow-sm">
          <div className="text-center max-w-lg mx-auto space-y-2">
            <div className="w-16 h-16 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">Import Complete!</h3>
            <p className="text-xs text-slate-500 font-mono">
              Batch ID: {importReport.batchId}
            </p>
          </div>

          {/* Report KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-center">
              <span className="text-xs text-slate-500 font-medium">Total in File</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {importReport.report?.totalRecords ?? 0}
              </p>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-center">
              <span className="text-xs text-indigo-700 font-bold">Successfully Saved</span>
              <p className="text-2xl font-extrabold text-indigo-700 mt-1">
                {importReport.report?.successfullyImported ?? 0}
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-center">
              <span className="text-xs text-amber-700 font-bold">Duplicates Skipped</span>
              <p className="text-2xl font-extrabold text-amber-700 mt-1">
                {importReport.report?.duplicateRecords ?? 0}
              </p>
            </div>
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl text-center">
              <span className="text-xs text-rose-700 font-bold">Invalid Records</span>
              <p className="text-2xl font-extrabold text-rose-700 mt-1">
                {importReport.report?.invalidRecords ?? 0}
              </p>
            </div>
          </div>

          {importReport.report?.savedToCrm && (
            <div className="max-w-md mx-auto bg-blue-50 border border-blue-200 p-4 rounded-xl text-center text-xs text-blue-800 font-medium flex items-center justify-center gap-1.5">
              <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
              <span><strong>{importReport.report?.crmCreatedCount ?? 0}</strong> CRM Leads also created in Main Pipeline.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            {importReport.report?.errorRows?.length > 0 && (
              <button
                onClick={() => {
                  const rows = importReport.report.errorRows;
                  const csvContent = [
                    'Name,Phone,Email,Company,Reason',
                    ...rows.map((r) =>
                      [r.name, r.phone, r.email, r.company, r.reason]
                        .map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
                        .join(',')
                    ),
                  ].join('\n');
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `import_errors_${importReport.batchId}.csv`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-sm font-semibold"
              >
                <Download size={16} />
                Download Error Report ({importReport.report.errorRows.length})
              </button>
            )}
            <button
              onClick={resetImport}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold"
            >
              Import Another File
            </button>
            <button
              onClick={() => navigate(`/whatsapp-campaigns/imported-leads?batchId=${encodeURIComponent(importReport.batchId || '')}`)}
              className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-sm font-semibold shadow-sm"
            >
              View Imported Leads &rarr;
            </button>
            {importReport.batchId && (importReport.report?.successfullyImported ?? 0) > 0 && (
              <button
                onClick={() => {
                  sessionStorage.setItem('wa_campaign_lead_source', 'imported_leads');
                  sessionStorage.setItem('wa_campaign_batch_id', importReport.batchId);
                  sessionStorage.setItem('wa_campaign_auto_select_batch', 'true');
                  navigate('/whatsapp-campaigns/campaigns?create=true&source=imported_leads');
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm"
              >
                Launch Campaign ({importReport.report?.successfullyImported} Leads) &rarr;
              </button>
            )}
          </div>
        </div>
      )}

      {/* Batch Import History Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Database size={18} className="text-indigo-600" />
            Previous Import Audit Batches
          </h3>
          <button
            onClick={fetchBatches}
            title="Refresh History"
            className="p-1.5 bg-white hover:bg-slate-50 text-slate-500 rounded-lg border border-slate-200 shadow-sm"
          >
            <RefreshCw size={15} className={loadingBatches ? 'animate-spin text-indigo-600' : ''} />
          </button>
        </div>

        {batches.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">No previous import batches recorded</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="py-2.5 px-3">Batch ID</th>
                  <th className="py-2.5 px-3">File Name</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3 text-indigo-700">Imported</th>
                  <th className="py-2.5 px-3 text-amber-700">Duplicates</th>
                  <th className="py-2.5 px-3 text-rose-700">Invalid</th>
                  <th className="py-2.5 px-3">Synced to CRM</th>
                  <th className="py-2.5 px-3">Imported By</th>
                  <th className="py-2.5 px-3 text-right">Date & Time</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{b.batchId}</td>
                    <td className="py-2.5 px-3 font-medium">{b.fileName}</td>
                    <td className="py-2.5 px-3">{b.totalRecords}</td>
                    <td className="py-2.5 px-3 font-bold text-indigo-700">{b.importedCount}</td>
                    <td className="py-2.5 px-3 text-amber-700">{b.duplicateCount}</td>
                    <td className="py-2.5 px-3 text-rose-700">{b.invalidCount}</td>
                    <td className="py-2.5 px-3">
                      {b.savedToCrm ? (
                        <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          Yes ({b.crmCreatedCount || 0})
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">No</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{b.importedByName || 'Super Admin'}</td>
                    <td className="py-2.5 px-3 text-slate-400 text-right">
                      {b.createdAt ? new Date(b.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {b.importedCount > 0 && (
                        <button
                          onClick={() => {
                            sessionStorage.setItem('wa_campaign_lead_source', 'imported_leads');
                            sessionStorage.setItem('wa_campaign_batch_id', b.batchId);
                            sessionStorage.setItem('wa_campaign_auto_select_batch', 'true');
                            navigate('/whatsapp-campaigns/campaigns?create=true&source=imported_leads');
                          }}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold"
                        >
                          Launch ({b.importedCount})
                        </button>
                      )}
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
