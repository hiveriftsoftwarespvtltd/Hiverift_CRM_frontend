import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Filter, Send, UserCheck, ShieldCheck, CheckSquare,
  Square, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, Info, User
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppCrmLeadsPage() {
  const navigate = useNavigate();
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
  const [source, setSource] = useState('all');
  const [assignedTo, setAssignedTo] = useState('all');
  const [employees, setEmployees] = useState([]);

  // Selected lead IDs
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Load sales employees list for managers/admins
  useEffect(() => {
    if (isManagerOrAdmin) {
      whatsappCampaignsAPI.getSalesEmployees().then((res) => {
        if (res.data?.success) setEmployees(res.data.data || []);
      }).catch(() => {});
    }
  }, [isManagerOrAdmin]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getCrmLeads({
        search,
        status: status === 'all' ? undefined : status,
        source: source === 'all' ? undefined : source,
        assignedTo: isManagerOrAdmin && assignedTo !== 'all' ? assignedTo : undefined,
        page,
        limit,
      });

      if (res.data?.success) {
        setLeads(res.data.data.leads || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load CRM leads', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, limit, status, source, assignedTo]);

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

  const handleSelectAllFiltered = () => {
    const allIds = leads.map(l => l._id);
    setSelectedIds(new Set(allIds));
    Swal.fire({
      icon: 'info',
      title: 'Selection Updated',
      text: `Selected all ${allIds.length} visible leads on this page.`,
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const handleCreateCampaignWithSelected = () => {
    if (selectedIds.size === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'No Leads Selected',
        text: 'Please select at least one CRM lead to include in the WhatsApp campaign.',
      });
      return;
    }

    const idsArray = Array.from(selectedIds);
    sessionStorage.setItem('wa_campaign_recipient_ids', JSON.stringify(idsArray));
    sessionStorage.setItem('wa_campaign_lead_source', 'crm_leads');

    navigate('/whatsapp-campaigns/campaigns?create=true&source=crm_leads');
  };

  const isAllPageSelected = leads.length > 0 && leads.every((l) => selectedIds.has(l._id));

  return (
    <div className="space-y-5 min-w-0">
      {/* Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <UserCheck size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">CRM Leads Selection</h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                {!isManagerOrAdmin ? 'My Assigned Leads Only' : 'Sales Organization View'}
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              {!isManagerOrAdmin
                ? 'Viewing only CRM leads assigned to you. Select leads directly for personal WhatsApp broadcasting.'
                : 'Select verified CRM leads across your sales organization for WhatsApp broadcasting without modifying sales pipelines.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCreateCampaignWithSelected}
            disabled={selectedIds.size === 0}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${
              selectedIds.size > 0
                ? 'bg-white hover:bg-indigo-50 text-indigo-900 cursor-pointer active:scale-95'
                : 'bg-white/15 text-indigo-100/60 border border-white/20 cursor-not-allowed'
            }`}
          >
            <Send size={17} />
            Add Selected ({selectedIds.size}) to WhatsApp Campaign
          </button>
        </div>
      </div>

      {/* Safety Notice Banner */}
      <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-blue-900">
        <Info size={20} className="text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed">
          <span className="font-bold text-blue-950">Safe Reference Mode:</span> Selecting CRM leads for campaigns uses their IDs solely as recipient references. It will <span className="underline font-semibold">never</span> create duplicates, will <span className="underline font-semibold">never</span> modify lead statuses, and will <span className="underline font-semibold">never</span> trigger quotation or workflow reassignments.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, phone, email, or company..."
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

        <div className="flex flex-wrap items-center gap-3">
          {isManagerOrAdmin && (
            <select
              value={assignedTo}
              onChange={(e) => { setAssignedTo(e.target.value); setPage(1); }}
              className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
            >
              <option value="all">All Assigned Employees</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          )}

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="all">All Lead Statuses</option>
            <option value="new">New</option>
            <option value="assigned">Assigned</option>
            <option value="contacted">Contacted</option>
            <option value="interested">Interested</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>

          <select
            value={source}
            onChange={(e) => { setSource(e.target.value); setPage(1); }}
            className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
          >
            <option value="all">All Lead Sources</option>
            <option value="facebook">Facebook Ads / Meta</option>
            <option value="google">Google</option>
            <option value="website">Website</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="calling">Calling</option>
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
            <span className="text-slate-300">|</span>
            <button
              onClick={handleSelectAllFiltered}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              Select All Visible
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Total Available: <strong className="text-slate-800">{total}</strong> leads • Selected: <strong className="text-indigo-600">{selectedIds.size}</strong>
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-2">
            <RefreshCw size={28} className="animate-spin mx-auto text-indigo-600" />
            <p className="text-xs font-medium text-slate-500">Fetching CRM leads...</p>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <AlertCircle size={32} className="mx-auto text-slate-300" />
            <p className="text-sm font-medium text-slate-500">No CRM leads found matching your criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-bold">
                <tr>
                  <th className="py-3 px-4 w-10">#</th>
                  <th className="py-3 px-4">Lead Name</th>
                  <th className="py-3 px-4">Phone / WhatsApp</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4 text-right">Created Date</th>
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
                        {lead.leadId && (
                          <span className="block text-[11px] text-slate-400 font-mono font-normal">
                            {lead.leadId}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-indigo-700 font-semibold">
                        {lead.phone}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-xs">
                        {lead.email || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {lead.company || '—'}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {lead.source || 'CRM'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="text-xs px-2.5 py-0.5 rounded-full uppercase font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {lead.assignedTo?.name || 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 text-right">
                        {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : '—'}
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
    </div>
  );
}
