import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Send, Plus, RefreshCw, Search, Play, Pause, Square,
  Activity, BarChart2, CheckCircle2, Clock, AlertCircle, Eye,
  ArrowUpRight, Trash2, Calendar, X, Filter, User
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';
import WhatsAppCampaignWizardModal from './WhatsAppCampaignWizardModal';
import WhatsAppLiveProgressModal from './WhatsAppLiveProgressModal';
import WhatsAppRescheduleModal from './WhatsAppRescheduleModal';

export default function WhatsAppCampaignsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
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

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all'); // all | today | yesterday | tomorrow | this_week | this_month | custom
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [employeeId, setEmployeeId] = useState('all');
  const [employees, setEmployees] = useState([]);

  // Modals
  const [wizardOpen, setWizardOpen] = useState(false);
  const [liveModalId, setLiveModalId] = useState(null);
  const [viewCampaign, setViewCampaign] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  // Load sales employees list for managers/admins
  useEffect(() => {
    if (isManagerOrAdmin) {
      whatsappCampaignsAPI.getSalesEmployees().then((res) => {
        if (res.data?.success) setEmployees(res.data.data || []);
      }).catch(() => {});
    }
  }, [isManagerOrAdmin]);

  // Check if query param ?create=true was passed
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setWizardOpen(true);
    }
  }, [searchParams]);

  const fetchCampaigns = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await whatsappCampaignsAPI.getCampaigns({
        status: statusFilter === 'all' ? undefined : statusFilter,
        dateFilter: dateFilter === 'all' ? undefined : dateFilter,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        employeeId: isManagerOrAdmin && employeeId !== 'all' ? employeeId : undefined,
        search: search.trim() || undefined,
        page,
        limit: 20,
      });
      if (res.data?.success) {
        setCampaigns(res.data.data.campaigns || []);
        setTotal(res.data.data.total || 0);
      }
    } catch (e) {
      console.error('Failed to load campaigns', e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [page, statusFilter, dateFilter, startDate, endDate, employeeId]);

  // Live polling every 3 seconds so running campaigns update progress & status in real-time
  useEffect(() => {
    const interval = setInterval(() => {
      fetchCampaigns(true);
    }, 3000);
    return () => clearInterval(interval);
  }, [page, statusFilter, dateFilter, startDate, endDate, search, employeeId]);

  const handlePause = async (id, name) => {
    try {
      const res = await whatsappCampaignsAPI.pauseCampaign(id);
      Swal.fire({
        icon: 'info',
        title: 'Campaign Paused',
        text: res.data?.message || `Campaign '${name}' is now paused.`,
        timer: 1500,
        showConfirmButton: false,
      });
      fetchCampaigns(true);
    } catch (e) {
      Swal.fire('Notice', e.response?.data?.message || 'Failed to pause campaign', 'info');
      fetchCampaigns(true);
    }
  };

  const handleResume = async (id, name) => {
    try {
      const res = await whatsappCampaignsAPI.resumeCampaign(id);
      Swal.fire({
        icon: 'success',
        title: 'Campaign Resumed',
        text: res.data?.message || `Campaign '${name}' has been resumed.`,
        timer: 1500,
        showConfirmButton: false,
      });
      fetchCampaigns(true);
    } catch (e) {
      Swal.fire('Notice', e.response?.data?.message || 'Failed to resume campaign', 'info');
      fetchCampaigns(true);
    }
  };

  const handleStop = async (id, name) => {
    const confirm = await Swal.fire({
      title: 'Stop Campaign?',
      text: `Are you sure you want to stop '${name}'? Remaining messages will be skipped.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#334155',
      confirmButtonText: 'Yes, Stop',
    });

    if (confirm.isConfirmed) {
      try {
        const res = await whatsappCampaignsAPI.stopCampaign(id);
        Swal.fire({
          icon: 'success',
          title: 'Stopped',
          text: res.data?.message || 'Campaign stopped successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
        fetchCampaigns(true);
      } catch (e) {
        Swal.fire('Notice', e.response?.data?.message || 'Failed to stop campaign', 'info');
        fetchCampaigns(true);
      }
    }
  };

  const handleDeleteCampaign = async (id, name) => {
    const confirm = await Swal.fire({
      title: 'Delete Campaign?',
      text: `Are you sure you want to delete '${name}'? This will permanently remove the campaign and all its recipient records.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete Campaign',
    });

    if (confirm.isConfirmed) {
      try {
        const res = await whatsappCampaignsAPI.deleteCampaign(id);
        Swal.fire({
          icon: 'success',
          title: 'Deleted',
          text: res.data?.message || `Campaign '${name}' deleted successfully.`,
          timer: 1500,
          showConfirmButton: false,
        });
        fetchCampaigns(true);
      } catch (e) {
        Swal.fire('Error', e.response?.data?.message || 'Failed to delete campaign', 'error');
      }
    }
  };

  const getStatusBadge = (status) => {
    const s = String(status || '').toLowerCase();
    if (s === 'running') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
          Running
        </span>
      );
    }
    if (s === 'paused') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          Paused
        </span>
      );
    }
    if (s === 'completed') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          Completed
        </span>
      );
    }
    if (s === 'scheduled') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-50 text-purple-700 border border-purple-200">
          Scheduled
        </span>
      );
    }
    if (s === 'stopped') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">
          Stopped
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200">
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Send size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                {isManagerOrAdmin ? 'WhatsApp Campaigns' : 'My WhatsApp Campaigns'}
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-white/15 text-indigo-50 border border-white/25">
                {!isManagerOrAdmin ? 'My Campaigns Only' : 'Sales Organization View'}
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              {!isManagerOrAdmin
                ? 'Launch, monitor, and manage your personal sequential bulk messaging campaigns.'
                : 'Launch, monitor, and manage sequential bulk messaging campaigns with configurable sending delays.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setWizardOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition"
        >
          <Plus size={16} />
          Create New Campaign
        </button>
      </div>

      {/* Filter & Search Bar with Date Presets */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Box */}
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search campaigns by name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchCampaigns()}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
              />
            </div>
            <button
              onClick={() => fetchCampaigns()}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
            >
              Search
            </button>
          </div>

          {/* Status & Date Filter Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Employee Filter (Managers / Admins only) */}
            {isManagerOrAdmin && (
              <select
                value={employeeId}
                onChange={(e) => { setEmployeeId(e.target.value); setPage(1); }}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
              >
                <option value="all">All Campaign Creators</option>
                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.name} ({emp.role})
                  </option>
                ))}
              </select>
            )}

            {/* Status Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Statuses</option>
              <option value="running">Running</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
              <option value="scheduled">Scheduled</option>
              <option value="stopped">Stopped</option>
            </select>

            {/* Date Presets Dropdown */}
            <select
              value={dateFilter}
              onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="tomorrow">Tomorrow (Scheduled)</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="custom">Custom Date Range...</option>
            </select>

            <button
              onClick={() => fetchCampaigns()}
              title="Refresh"
              className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg transition"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin text-indigo-600' : ''} />
            </button>
          </div>
        </div>

        {/* Custom Date Pickers (Shown if Custom is selected) */}
        {dateFilter === 'custom' && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-slate-500 font-medium flex items-center gap-1">
              <Calendar size={14} className="text-indigo-600" />
              Custom Date Range:
            </span>
            <div className="flex items-center gap-1.5">
              <label className="text-slate-400">From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <label className="text-slate-400">To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
              />
            </div>
            {(startDate || endDate) && (
              <button
                onClick={() => { setStartDate(''); setEndDate(''); }}
                className="text-xs text-rose-500 hover:underline font-medium"
              >
                Clear Dates
              </button>
            )}
          </div>
        )}
      </div>

      {/* Campaigns Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 text-center text-slate-500 space-y-2">
            <RefreshCw size={28} className="animate-spin mx-auto text-indigo-600" />
            <p className="text-sm font-medium">Loading campaigns...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="py-20 text-center text-slate-500 space-y-3">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Send size={24} />
            </div>
            <p className="text-sm font-medium">No campaigns found matching filter</p>
            <button
              onClick={() => setWizardOpen(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold inline-block transition"
            >
              Launch First Campaign
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Campaign & Timing</th>
                  <th className="py-3.5 px-3">Lead Source</th>
                  <th className="py-3.5 px-3">Template</th>
                  <th className="py-3.5 px-3">Interval</th>
                  {isManagerOrAdmin && <th className="py-3.5 px-3">Created By</th>}
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 px-4">Live Progress</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaigns.map((camp) => {
                  const total = camp.totalRecipients || 1;
                  const processed = (camp.sentCount || 0) + (camp.failedCount || 0);
                  const pct = Math.min(100, Math.round((processed / total) * 100));
                  const st = String(camp.status || '').toLowerCase();

                  return (
                    <tr key={camp._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-900">{camp.name}</p>
                        <div className="flex flex-col gap-0.5 mt-0.5">
                          <span className="text-xs font-mono text-slate-400">
                            {camp.campaignId}
                          </span>
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                            <Clock size={11} className="text-slate-400 shrink-0" />
                            <span>
                              {camp.createdAt
                                ? new Date(camp.createdAt).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true,
                                  })
                                : '—'}
                            </span>
                          </div>
                          {camp.scheduledAt && (
                            <span className="text-[10.5px] text-purple-700 font-medium">
                              Scheduled for: {new Date(camp.scheduledAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
                          {camp.leadSource === 'crm_leads' ? 'CRM Leads' : 'Imported Leads'}
                        </span>
                      </td>

                      <td className="py-4 px-3 text-xs text-slate-700 font-medium">
                        {camp.templateId?.displayName || camp.templateSnapshot?.displayName || 'Template'}
                      </td>

                      <td className="py-4 px-3 text-xs font-mono text-slate-500">
                        {camp.delaySeconds || 10}s
                      </td>

                      {isManagerOrAdmin && (
                        <td className="py-4 px-3 text-xs text-slate-700">
                          <span className="font-semibold text-slate-900 block truncate max-w-[120px]">
                            {camp.createdByName || camp.createdBy?.name || 'Self'}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">
                            {camp.createdByRole || camp.createdBy?.role || 'Staff'}
                          </span>
                        </td>
                      )}

                      <td className="py-4 px-3">
                        {getStatusBadge(camp.status)}
                      </td>

                      <td className="py-4 px-4">
                        <div className="w-36 space-y-1">
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>{processed}/{total}</span>
                            <span className="font-semibold text-indigo-600">{pct}%</span>
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Live Monitor */}
                          <button
                            onClick={() => setLiveModalId(camp._id)}
                            title="Open Live Monitor"
                            className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                          >
                            <Activity size={13} />
                            Live
                          </button>

                          {/* View Campaign Overview */}
                          <button
                            onClick={() => setViewCampaign(camp)}
                            title="View Campaign Details"
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-lg transition"
                          >
                            <Eye size={15} />
                          </button>

                          {/* Pause */}
                          {['running', 'scheduled', 'queued'].includes(st) && (
                            <button
                              onClick={() => handlePause(camp._id, camp.name)}
                              title="Pause Campaign"
                              className="p-1.5 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg transition"
                            >
                              <Pause size={15} />
                            </button>
                          )}

                          {/* Resume */}
                          {st === 'paused' && (
                            <button
                              onClick={() => handleResume(camp._id, camp.name)}
                              title="Resume from where it paused"
                              className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-lg transition"
                            >
                              <Play size={15} />
                            </button>
                          )}

                          {/* Stop */}
                          {['running', 'paused', 'scheduled', 'queued'].includes(st) && (
                            <button
                              onClick={() => handleStop(camp._id, camp.name)}
                              title="Stop Campaign"
                              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
                            >
                              <Square size={15} />
                            </button>
                          )}

                          {/* Reschedule Campaign */}
                          {['completed', 'stopped', 'failed', 'scheduled'].includes(st) && (
                            <button
                              onClick={() => setRescheduleTarget(camp)}
                              title="Reschedule Campaign"
                              className="p-1.5 hover:bg-purple-50 text-slate-400 hover:text-purple-600 rounded-lg transition"
                            >
                              <Calendar size={15} />
                            </button>
                          )}

                          {/* Detailed Reports */}
                          <button
                            onClick={() => navigate(`/whatsapp-campaigns/reports?campaignId=${camp._id}`)}
                            title="Detailed Delivery Reports"
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-lg transition"
                          >
                            <ArrowUpRight size={15} />
                          </button>

                          {/* Delete Campaign */}
                          <button
                            onClick={() => handleDeleteCampaign(camp._id, camp.name)}
                            title="Delete Campaign"
                            className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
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
      </div>

      {/* 5-Step Campaign Creation Wizard Modal */}
      {wizardOpen && (
        <WhatsAppCampaignWizardModal
          isOpen={wizardOpen}
          onClose={() => {
            setWizardOpen(false);
            if (searchParams.get('create')) {
              setSearchParams({});
            }
          }}
          onCampaignCreated={(newCamp) => {
            fetchCampaigns();
            if (newCamp?._id) setLiveModalId(newCamp._id);
          }}
        />
      )}

      {/* Live Monitor Popup Modal */}
      {liveModalId && (
        <WhatsAppLiveProgressModal
          campaignId={liveModalId}
          isOpen={!!liveModalId}
          onClose={() => setLiveModalId(null)}
          onStatusChanged={fetchCampaigns}
        />
      )}

      {/* Reschedule Campaign Modal */}
      {rescheduleTarget && (
        <WhatsAppRescheduleModal
          campaign={rescheduleTarget}
          isOpen={!!rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onRescheduled={() => fetchCampaigns(true)}
        />
      )}

      {/* View Campaign Details Modal */}
      {viewCampaign && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 md:p-8 space-y-5 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{viewCampaign.name}</h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {viewCampaign.campaignId}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{viewCampaign.description || 'WhatsApp Broadcast Campaign'}</p>
              </div>
              <button
                onClick={() => setViewCampaign(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Status</span>
                <div className="mt-1">{getStatusBadge(viewCampaign.status)}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Target Audience</span>
                <p className="text-xl font-bold text-slate-900 mt-0.5">{viewCampaign.totalRecipients || 0}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[11px] text-indigo-700 font-medium">Sent Messages</span>
                <p className="text-xl font-bold text-indigo-600 mt-0.5">{viewCampaign.sentCount || 0}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl">
                <span className="text-[11px] text-rose-700 font-medium">Failed</span>
                <p className="text-xl font-bold text-rose-600 mt-0.5">{viewCampaign.failedCount || 0}</p>
              </div>
            </div>

            {/* Timings and Details */}
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 space-y-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600">
                <div>
                  <span className="text-slate-400">Lead Source: </span>
                  <strong className="text-slate-800 uppercase">{viewCampaign.leadSource}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Dispatch Interval: </span>
                  <strong className="text-slate-800">{viewCampaign.delaySeconds || 10} seconds</strong>
                </div>
                <div>
                  <span className="text-slate-400">Created At: </span>
                  <span className="font-mono text-slate-700">
                    {viewCampaign.createdAt
                      ? new Date(viewCampaign.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })
                      : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Completed At: </span>
                  <span className="font-mono text-slate-700">
                    {viewCampaign.completedAt
                      ? new Date(viewCampaign.completedAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })
                      : 'In Progress / Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Template Snapshot */}
            <div className="border border-slate-200 rounded-2xl p-4 bg-white space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                <span>Template: {viewCampaign.templateSnapshot?.displayName || 'Template'}</span>
                <span className="text-[10px] font-mono text-slate-400">
                  Language: {viewCampaign.templateSnapshot?.language || 'en'}
                </span>
              </h4>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed font-sans max-h-36 overflow-y-auto">
                {viewCampaign.templateSnapshot?.body || 'No template preview available'}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  const id = viewCampaign._id;
                  setViewCampaign(null);
                  navigate(`/whatsapp-campaigns/reports?campaignId=${id}`);
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition"
              >
                View Detailed Recipient Delivery Reports
                <ArrowUpRight size={14} />
              </button>
              <button
                onClick={() => setViewCampaign(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
