import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppImportBatchesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase().trim();
  const designation = (user?.designation || '').toLowerCase().trim();
  const isManagerOrAdmin =
    ['admin', 'super_admin', 'superadmin', 'management'].includes(role) ||
    Boolean(user?.isDepartmentHead) ||
    designation.includes('manager') ||
    designation.includes('head');

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getImportBatches({
        search: search.trim() || undefined,
      });
      if (res.data?.success) {
        setBatches(res.data.data || []);
      }
    } catch (e) {
      console.error('Failed to load import batches', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleDeleteBatch = async (batch) => {
    const result = await Swal.fire({
      title: `Delete Batch ${batch.batchId}?`,
      text: `File: ${batch.fileName} (${batch.importedCount} leads imported)`,
      icon: 'warning',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Delete Batch + Its Leads',
      denyButtonText: 'Delete Batch Record Only',
      confirmButtonColor: '#e11d48',
      denyButtonColor: '#f59e0b',
    });

    if (result.isConfirmed || result.isDenied) {
      try {
        await whatsappCampaignsAPI.deleteImportBatch(batch.batchId, result.isConfirmed);
        Swal.fire('Deleted', 'Import batch removed successfully.', 'success');
        fetchBatches();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to delete batch', 'error');
      }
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
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Import Batch History
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                AUDIT TRAIL
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Audit trail of all Excel, CSV, PDF, TXT, and DOCX lead imports with duplicate & invalid summaries.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/whatsapp-campaigns/import-leads')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm transition"
          >
            <UploadCloud size={16} />
            New Import
          </button>
          <button
            onClick={fetchBatches}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchBatches();
        }}
        className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center gap-2"
      >
        <div className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Batch ID, file name, or importer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button type="submit" className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg">
          Search
        </button>
      </form>

      {/* Batches Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Batch ID</th>
                <th className="py-3.5 px-4">File</th>
                <th className="py-3.5 px-4">Uploaded By</th>
                <th className="py-3.5 px-3 text-center">Total</th>
                <th className="py-3.5 px-3 text-center">Imported</th>
                <th className="py-3.5 px-3 text-center">Duplicates</th>
                <th className="py-3.5 px-3 text-center">Invalid</th>
                <th className="py-3.5 px-4">CRM Sync</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    Loading import batches...
                  </td>
                </tr>
              ) : batches.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    No import batches recorded yet.
                  </td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b._id || b.batchId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-700">{b.batchId}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 max-w-[200px] truncate">
                      {b.fileName}
                      <span className="ml-1.5 text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {b.fileType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{b.importedByName || 'Staff'}</td>
                    <td className="py-3.5 px-3 text-center font-semibold">{b.totalRecords}</td>
                    <td className="py-3.5 px-3 text-center font-bold text-indigo-600">{b.importedCount}</td>
                    <td className="py-3.5 px-3 text-center font-semibold text-amber-600">{b.duplicateCount}</td>
                    <td className="py-3.5 px-3 text-center font-semibold text-rose-600">{b.invalidCount}</td>
                    <td className="py-3.5 px-4">
                      {b.savedToCrm ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold text-[11px]">
                          <Database size={11} /> Yes ({b.crmCreatedCount || 0})
                        </span>
                      ) : (
                        <span className="text-slate-400">Separate</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {b.createdAt ? new Date(b.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/whatsapp-campaigns/imported-leads?batchId=${encodeURIComponent(b.batchId)}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold"
                          title="View leads in this batch"
                        >
                          <Eye size={13} />
                          Leads
                        </button>
                        {isManagerOrAdmin && (
                          <button
                            onClick={() => handleDeleteBatch(b)}
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition"
                            title="Delete batch"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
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
