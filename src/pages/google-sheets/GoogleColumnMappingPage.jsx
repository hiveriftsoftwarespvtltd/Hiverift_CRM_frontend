import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Columns,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Save,
  Eye,
  PlusCircle,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleColumnMappingPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('spreadsheetId') || '';

  const [spreadsheets, setSpreadsheets] = useState([]);
  const [selectedId, setSelectedId] = useState(initialId);
  const [crmFields, setCrmFields] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mappingMap, setMappingMap] = useState({}); // crmField -> sheetColumn
  const [hasIdCol, setHasIdCol] = useState(false);
  const [validation, setValidation] = useState(null);
  const [previewRows, setPreviewRows] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadBase = async () => {
    try {
      setLoading(true);
      const [sheetsRes, fieldsRes] = await Promise.all([
        googleSheetsAPI.getLinkedSpreadsheets(),
        googleSheetsAPI.getCrmFields(),
      ]);
      const list = sheetsRes.data?.data || [];
      setSpreadsheets(list);
      setCrmFields(fieldsRes.data?.data || []);
      if (list.length > 0 && (!selectedId || !list.some((s) => s._id === selectedId))) {
        setSelectedId(list[0]._id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBase();
  }, []);

  const currentSheet = spreadsheets.find((s) => s._id === selectedId);

  const loadHeadersAndMapping = async (sheet) => {
    if (!sheet) return;
    const mapObj = {};
    (sheet.mappingConfiguration || []).forEach((m) => {
      mapObj[m.crmField] = m.sheetColumn;
    });
    setMappingMap(mapObj);
    setValidation(null);
    setPreviewRows(null);

    try {
      const connId = sheet.connectionId?._id || sheet.connectionId;
      const hdrRes = await googleSheetsAPI.getWorksheetHeaders(
        sheet.spreadsheetId,
        connId,
        sheet.worksheetName,
      );
      setHeaders(hdrRes.data?.data?.headers || []);
      setHasIdCol(Boolean(hdrRes.data?.data?.hasCrmLeadIdColumn));
    } catch {
      setHeaders(sheet.headersSnapshot || []);
    }
  };

  useEffect(() => {
    if (currentSheet) loadHeadersAndMapping(currentSheet);
  }, [selectedId, spreadsheets]);

  const buildPayload = () => {
    return Object.entries(mappingMap)
      .filter(([, sheetColumn]) => Boolean(String(sheetColumn || '').trim()))
      .map(([crmField, sheetColumn]) => ({
        crmField,
        sheetColumn: String(sheetColumn).trim(),
      }));
  };

  const handleValidate = async () => {
    if (!selectedId) return;
    try {
      const res = await googleSheetsAPI.validateMapping(selectedId, {
        mappingConfiguration: buildPayload(),
        headersSnapshot: headers,
      });
      setValidation(res.data?.data);
    } catch (err) {
      Swal.fire('Validation Error', err.response?.data?.message || 'Failed to validate mapping', 'error');
    }
  };

  const handleSave = async () => {
    if (!selectedId) return;
    try {
      setSaving(true);
      const res = await googleSheetsAPI.saveMapping(selectedId, {
        mappingConfiguration: buildPayload(),
        headersSnapshot: headers,
      });
      setValidation(res.data?.data?.validation);
      Swal.fire('Saved!', 'Column mapping validated and saved.', 'success');
      loadBase();
    } catch (err) {
      Swal.fire('Invalid Mapping', err.response?.data?.message || 'Could not save mapping', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = async () => {
    if (!selectedId) return;
    try {
      const res = await googleSheetsAPI.previewMapping(selectedId);
      setPreviewRows(res.data?.data?.previewRows || []);
    } catch (err) {
      Swal.fire('Preview Error', err.response?.data?.message || 'Could not load preview', 'error');
    }
  };

  const handleCreateIdCol = async () => {
    if (!selectedId) return;
    const ok = await Swal.fire({
      title: 'Add crm_lead_id Column?',
      text: 'This appends "crm_lead_id" to Row 1 of your worksheet safely.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
    });
    if (!ok.isConfirmed) return;
    try {
      const res = await googleSheetsAPI.ensureCrmLeadIdColumn(selectedId);
      const updatedHeaders = res.data?.data?.headers || headers;
      setHeaders(updatedHeaders);
      setHasIdCol(true);
      setMappingMap((prev) => ({ ...prev, crm_lead_id: 'crm_lead_id' }));
      Swal.fire('Created!', res.data?.data?.message || 'Added crm_lead_id header.', 'success');
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Could not add column', 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Columns size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Column Mapping</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                FIELD SCHEMA MAPPER
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Map HiveRift CRM Lead fields to Google Sheet columns. Permanent <code className="font-mono bg-white/15 px-1.5 py-0.5 rounded text-white">crm_lead_id</code> is mandatory.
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

      {!currentSheet && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center text-xs text-slate-500 shadow-sm">
          No spreadsheets linked yet. First connect Google under <strong>Connected Accounts</strong> and link a sheet under <strong>Linked Spreadsheets</strong>, then map your columns here.
        </div>
      )}

      {!hasIdCol && currentSheet && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle size={16} className="text-amber-600" />
            <span>
              Column <code>crm_lead_id</code> was not detected in Row 1 of "{currentSheet.worksheetName}".
            </span>
          </div>
          <button
            onClick={handleCreateIdCol}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold flex items-center gap-1"
          >
            <PlusCircle size={14} /> Add crm_lead_id Column Safely
          </button>
        </div>
      )}

      {currentSheet && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              Field Mapping Matrix ({headers.length} Sheet Headers Loaded)
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleValidate}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold"
              >
                Validate Mapping
              </button>
              <button
                onClick={handlePreview}
                className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold flex items-center gap-1"
              >
                <Eye size={14} /> Preview Rows
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Save size={14} /> {saving ? 'Saving...' : 'Save Mapping'}
              </button>
            </div>
          </div>

          {validation && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                validation.valid
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <p className="font-bold flex items-center gap-1.5">
                {validation.valid ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                {validation.valid
                  ? `Valid Mapping (${validation.mappedCount} fields mapped)`
                  : 'Validation Errors Detected'}
              </p>
              {(validation.errors || []).map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
              {(validation.warnings || []).map((w, i) => (
                <p key={i} className="text-amber-700">
                  Warning: {w}
                </p>
              ))}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="py-3 px-4">CRM Lead Field</th>
                  <th className="py-3 px-4">Rule</th>
                  <th className="py-3 px-4">Google Sheet Column</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {crmFields.map((field) => (
                  <tr key={field.crmField} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {field.label}{' '}
                      <span className="font-mono text-[10px] text-slate-400 block">
                        {field.crmField}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {field.required ? (
                        <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                          Required
                        </span>
                      ) : field.systemManaged ? (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold">
                          System Managed
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">Optional</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={mappingMap[field.crmField] || ''}
                        onChange={(e) =>
                          setMappingMap((prev) => ({ ...prev, [field.crmField]: e.target.value }))
                        }
                        className="w-full max-w-[230px] bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="">-- Not Mapped --</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                        {mappingMap[field.crmField] &&
                          !headers.includes(mappingMap[field.crmField]) && (
                            <option value={mappingMap[field.crmField]}>
                              {mappingMap[field.crmField]} (Custom)
                            </option>
                          )}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{field.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {previewRows && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold text-slate-800 uppercase">
                Live Sheet Mapping Preview (First {previewRows.length} Sample Rows)
              </h3>
              {previewRows.length === 0 ? (
                <p className="text-xs text-slate-400">No data rows found in worksheet yet.</p>
              ) : (
                <div className="overflow-x-auto bg-slate-50 rounded-xl border border-slate-200 p-3">
                  <pre className="text-[11px] font-mono text-slate-700 whitespace-pre-wrap">
                    {JSON.stringify(previewRows, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
