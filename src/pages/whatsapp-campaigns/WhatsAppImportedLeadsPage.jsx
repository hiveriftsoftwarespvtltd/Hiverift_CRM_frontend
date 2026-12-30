import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Users, Search, Plus, Trash2, Edit3, Download, Send, CheckSquare,
  Square, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, X, ShieldAlert, User, MessageSquare, Eye
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppImportedLeadsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialBatchParam = searchParams.get('batchId') || 'all';
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase().trim();
  const designation = (user?.designation || '').toLowerCase().trim();
  const isManagerOrAdmin =
    ['admin', 'super_admin', 'superadmin', 'management'].includes(role) ||
    Boolean(user?.isDepartmentHead) ||
    designation.includes('manager') ||
    designation.includes('head') ||
    designation.includes('lead');

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [employeeId, setEmployeeId] = useState('all');
  const [employees, setEmployees] = useState([]);
  const [batchId, setBatchId] = useState(initialBatchParam);
  const [batches, setBatches] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [viewingLead, setViewingLead] = useState(null);

  // Selected lead IDs for bulk actions
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Manual Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    email: '',
    company: '',
    countryCode: '91',
    whatsappOptIn: true,
  });

  // Load sales employees & import batches list
  useEffect(() => {
    if (isManagerOrAdmin) {
      whatsappCampaignsAPI.getSalesEmployees().then((res) => {
        if (res.data?.success) setEmployees(res.data.data || []);
      }).catch(() => {});
    }
    whatsappCampaignsAPI.getImportBatches().then((res) => {
      if (res.data?.success) setBatches(res.data.data || []);
    }).catch(() => {});
  }, [isManagerOrAdmin]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getImportedLeads({
        search,
        status: status === 'all' ? undefined : status,
        batchId: batchId === 'all' ? undefined : batchId,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        employeeId: isManagerOrAdmin && employeeId !== 'all' ? employeeId : undefined,
        page,
        limit,
      });

      if (res.data?.success) {
        setLeads(res.data.data.leads || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load imported WhatsApp leads', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, limit, status, employeeId, batchId, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const toggleSelectOne = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAllPage = () => {
    const pageIds = leads.map((l) => l._id);
    const allSelected = pageIds.every((id) => selectedIds.has(id));
    const next = new Set(selectedIds);

    if (allSelected) {
      pageIds.forEach((id) => next.delete(id));
    } else {
      pageIds.forEach((id) => next.add(id));
    }
    setSelectedIds(next);
  };

  const openAddModal = () => {
    setEditingLead(null);
    setFormData({
      name: '',
      phoneNumber: '',
      email: '',
      company: '',
      countryCode: '91',
      whatsappOptIn: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name || '',
      phoneNumber: lead.phoneNumber || '',
      email: lead.email || '',
      company: lead.company || '',
      countryCode: lead.countryCode || '91',
      whatsappOptIn: lead.whatsappOptIn !== false,
    });
    setModalOpen(true);
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    try {
      if (editingLead) {
        await whatsappCampaignsAPI.updateImportedLead(editingLead._id, formData);
        Swal.fire('Updated!', 'Imported lead updated successfully', 'success');
      } else {
        await whatsappCampaignsAPI.createImportedLead(formData);
        Swal.fire('Saved!', 'New lead added to WhatsApp database', 'success');
      }
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to save lead', 'error');
    }
  };

  const handleDeleteOne = async (id, name) => {
    const confirm = await Swal.fire({
      title: 'Delete Imported Lead?',
      text: `Are you sure you want to delete ${name}? This will remove it from the WhatsApp database.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });

    if (confirm.isConfirmed) {
      try {
        await whatsappCampaignsAPI.deleteImportedLead(id);
        Swal.fire('Deleted', 'Lead removed successfully', 'success');
        fetchLeads();
      } catch (err) {
        Swal.fire('Error', 'Failed to delete lead', 'error');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;

    const confirm = await Swal.fire({
      title: `Delete ${selectedIds.size} Leads?`,
      text: 'This action is irreversible and will permanently delete the selected imported leads.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete All Selected',
    });

    if (confirm.isConfirmed) {
      try {
        await whatsappCampaignsAPI.bulkDeleteImportedLeads(Array.from(selectedIds));
        Swal.fire('Deleted!', `${selectedIds.size} leads deleted successfully.`, 'success');
        setSelectedIds(new Set());
        fetchLeads();
      } catch (err) {
        Swal.fire('Error', 'Bulk deletion failed', 'error');
      }
    }
  };

  const handleExportCsv = async () => {
    try {
      const ids = selectedIds.size > 0 ? Array.from(selectedIds) : undefined;
      const res = await whatsappCampaignsAPI.exportImportedLeads(ids);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `whatsapp_imported_leads_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      Swal.fire('Export Failed', 'Could not export leads CSV', 'error');
    }
  };

  const handleQuickWhatsApp = (lead, e) => {
    e?.stopPropagation();
    const phone = lead?.phoneNumber || lead?.phone || '';
    const importedLeadId = lead?._id || '';
    const name = lead?.name || '';
    if (importedLeadId || phone) {
      const q = new URLSearchParams();
      if (importedLeadId) q.set('importedLeadId', importedLeadId);
      if (phone) q.set('phone', phone);
      if (name) q.set('name', name);
      navigate(`/whatsapp-inbox?${q.toString()}`);
    } else {
      navigate('/whatsapp-inbox');
    }
  };

  const handleCreateCampaignWithSelected = () => {
    if (selectedIds.size === 0) {
      Swal.fire('No Leads Selected', 'Please select imported leads to start a campaign.', 'warning');
      return;
    }

    sessionStorage.setItem('wa_campaign_recipient_ids', JSON.stringify(Array.from(selectedIds)));
    sessionStorage.setItem('wa_campaign_lead_source', 'imported_leads');
    navigate('/whatsapp-campaigns/campaigns?create=true&source=imported_leads');
  };

  const isAllPageSelected = leads.length > 0 && leads.every((l) => selectedIds.has(l._id));

  return (
    <div className="space-y-5 min-w-0">
      {/* Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Users size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {isManagerOrAdmin ? 'Imported WhatsApp Leads' : 'My Imported WhatsApp Leads'}
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                {!isManagerOrAdmin ? 'My Owned Leads Only' : 'Sales Organization View'}
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              {!isManagerOrAdmin
                ? 'Targeted WhatsApp leads imported and owned by you. Only you can broadcast to or manage these leads.'
                : 'Targeted audience saved exclusively for WhatsApp campaigns. Completely separate from primary CRM sales leads.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleCreateCampaignWithSelected}
            disabled={selectedIds.size === 0}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${
              selectedIds.size > 0
                ? 'bg-white hover:bg-indigo-50 text-indigo-900 cursor-pointer active:scale-95'
                : 'bg-white/15 text-indigo-100/60 border border-white/20 cursor-not-allowed'
            }`}
          >
            <Send size={17} />
            Campaign ({selectedIds.size})
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            <Plus size={17} />
            Add Lead
          </button>
          <button
            onClick={() => navigate('/whatsapp-campaigns/import-leads')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            Import File
          </button>
          <button
            onClick={handleExportCsv}
            title="Export CSV"
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl transition shadow-sm"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone number, email or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-lg focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold"
            >
              <Trash2 size={15} />
              Delete Selected ({selectedIds.size})
            </button>
          )}

          {isManagerOrAdmin && (
            <select
              value={employeeId}
              onChange={(e) => { setEmployeeId(e.target.value); setPage(1); }}
              className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
            >
              <option value="all">All Importers</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          )}

          <select
            value={batchId}
            onChange={(e) => { setBatchId(e.target.value); setPage(1); }}
            className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm max-w-[170px]"
          >
            <option value="all">All Batches</option>
            {batches.map((b) => (
              <option key={b._id || b.batchId} value={b.batchId}>
                {b.batchId}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
            title="Start date"
            className="bg-white border border-slate-200 text-slate-700 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
            title="End date"
            className="bg-white border border-slate-200 text-slate-700 text-xs px-2.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
          />

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="unsubscribed">Unsubscribed</option>
            <option value="bounced">Bounced</option>
          </select>

          <select
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
            className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
            title="Rows per page"
          >
            <option value={25}>25 / page</option>
            <option value={100}>100 / page</option>
            <option value={500}>500 / page</option>
            <option value={1000}>1000 / page</option>
          </select>

          <button
            onClick={fetchLeads}
            title="Refresh Leads"
            className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-lg shadow-sm"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin text-indigo-600' : ''} />
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSelectAllPage}
              className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-900"
            >
              {isAllPageSelected ? (
                <CheckSquare size={16} className="text-indigo-600" />
              ) : (
                <Square size={16} className="text-slate-400" />
              )}
              Select Page ({leads.length})
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Total In Database: <strong className="text-slate-900">{total}</strong> leads • Selected: <strong className="text-indigo-600">{selectedIds.size}</strong>
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <RefreshCw size={28} className="animate-spin mx-auto text-indigo-600" />
            <p className="text-xs font-medium text-slate-500">Loading imported WhatsApp leads...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Users size={32} className="mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-500">No imported WhatsApp leads found</p>
            <button
              onClick={() => navigate('/whatsapp-campaigns/import-leads')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold inline-block mt-2 shadow-sm"
            >
              Upload Leads File
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-bold">
                <tr>
                  <th className="py-3 px-4 w-10">#</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-3">Source / Batch</th>
                  <th className="py-3 px-3">Opt-In</th>
                  {isManagerOrAdmin && <th className="py-3 px-3">Imported By</th>}
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => {
                  const isSelected = selectedIds.has(lead._id);
                  return (
                    <tr
                      key={lead._id}
                      onClick={() => toggleSelectOne(lead._id)}
                      className={`hover:bg-slate-50/80 cursor-pointer transition ${
                        isSelected ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleSelectOne(lead._id)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          {isSelected ? (
                            <CheckSquare size={17} className="text-indigo-600" />
                          ) : (
                            <Square size={17} className="text-slate-400" />
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {lead.name}
                        {lead.crmLeadId && (
                          <span className="block text-[10px] text-blue-600 font-medium">
                            Synced to CRM Lead
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-indigo-700 font-semibold">
                        +{lead.countryCode || '91'} {lead.phoneNumber}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {lead.email || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {lead.company || '—'}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {lead.source || 'file'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        {lead.whatsappOptIn !== false ? (
                          <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                            Yes
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400">No</span>
                        )}
                      </td>
                      {isManagerOrAdmin && (
                        <td className="py-3.5 px-3 text-xs text-slate-700">
                          <span className="font-medium text-slate-900 block truncate max-w-[120px]">
                            {lead.createdByName || lead.createdBy?.name || 'Self'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">
                            {lead.createdByRole || lead.createdBy?.role || 'Staff'}
                          </span>
                        </td>
                      )}
                      <td className="py-3.5 px-3">
                        <span className="text-xs px-2.5 py-0.5 rounded-full uppercase font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={(e) => handleQuickWhatsApp(lead, e)}
                            title="Chat on WhatsApp"
                            className="p-1.5 hover:bg-indigo-50 text-indigo-600 rounded transition"
                          >
                            <MessageSquare size={15} />
                          </button>
                          <button
                            onClick={() => setViewingLead(lead)}
                            title="View Lead Details"
                            className="p-1.5 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded transition"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => openEditModal(lead)}
                            title="Edit Lead"
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded transition"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDeleteOne(lead._id, lead.name)}
                            title="Delete Lead"
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} leads
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 bg-white hover:bg-slate-50 disabled:opacity-40 rounded border border-slate-200 shadow-sm"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 font-semibold text-slate-700">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page * limit >= total}
              className="p-1.5 bg-white hover:bg-slate-50 disabled:opacity-40 rounded border border-slate-200 shadow-sm"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Manual Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingLead ? 'Edit Imported WhatsApp Lead' : 'Add Lead to WhatsApp Database'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveLead} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Lead Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  10-Digit Mobile / WhatsApp Number <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-2 bg-slate-100 border border-slate-200 text-slate-600 text-sm rounded-lg font-mono font-medium">
                    +91
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value.replace(/\D/g, '') })}
                    placeholder="9876543210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 font-mono font-medium focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. contact@example.com"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Company / Organization
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. Acme Corp"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  {editingLead ? 'Save Changes' : 'Add to WhatsApp DB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Imported Lead Details Modal */}
      {viewingLead && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Imported Lead Details</h3>
              <button onClick={() => setViewingLead(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-slate-400 block">Name</span><strong className="text-slate-900">{viewingLead.name}</strong></div>
              <div><span className="text-slate-400 block">Phone</span><strong className="font-mono text-indigo-700">+{viewingLead.countryCode || '91'} {viewingLead.phoneNumber}</strong></div>
              <div><span className="text-slate-400 block">Email</span><span className="text-slate-800">{viewingLead.email || '—'}</span></div>
              <div><span className="text-slate-400 block">Company</span><span className="text-slate-800">{viewingLead.company || '—'}</span></div>
              <div><span className="text-slate-400 block">Batch ID</span><span className="font-mono text-slate-700">{viewingLead.importBatchId || 'Manual'}</span></div>
              <div><span className="text-slate-400 block">Source</span><span className="text-slate-700">{viewingLead.source || 'manual'}</span></div>
              <div><span className="text-slate-400 block">Opt-In Status</span><span className="font-semibold text-slate-800">{viewingLead.whatsappOptIn !== false ? 'Opted In' : 'Opted Out'}</span></div>
              <div><span className="text-slate-400 block">Record Status</span><span className="uppercase font-bold text-slate-800">{viewingLead.status}</span></div>
              <div><span className="text-slate-400 block">Imported By</span><span className="text-slate-700">{viewingLead.createdByName || viewingLead.createdBy?.name || 'Staff'}</span></div>
              <div><span className="text-slate-400 block">Created Date</span><span className="text-slate-700">{viewingLead.createdAt ? new Date(viewingLead.createdAt).toLocaleString() : '—'}</span></div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button onClick={() => setViewingLead(null)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold">Close</button>
              <button
                onClick={(e) => {
                  const target = viewingLead;
                  setViewingLead(null);
                  handleQuickWhatsApp(target, e);
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <MessageSquare size={14} /> Chat on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
