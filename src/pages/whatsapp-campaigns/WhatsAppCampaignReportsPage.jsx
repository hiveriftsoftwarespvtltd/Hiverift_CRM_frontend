import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart3, Download, Search, CheckCircle, Clock, AlertCircle,
  Send, RefreshCw, ChevronLeft, ChevronRight, Filter, Eye, ShieldCheck, User,
  RotateCcw, FileSpreadsheet
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppCampaignReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCampId = searchParams.get('campaignId') || '';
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
  const [selectedCampaignId, setSelectedCampaignId] = useState(urlCampId);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [retrying, setRetrying] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [templates, setTemplates] = useState([]);

  // Active Tab for Separate Lists
  // 'all' | 'sent' | 'delivered' | 'read' | 'failed' | 'pending'
  const [activeTab, setActiveTab] = useState('all');

  // Recipients list
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  // Load sales employees and templates for filters
  useEffect(() => {
    if (isManagerOrAdmin) {
      whatsappCampaignsAPI.getSalesEmployees().then((res) => {
        if (res.data?.success) setEmployees(res.data.data || []);
      }).catch(() => {});
    }
    whatsappCampaignsAPI.getTemplates({ limit: 100 }).then((res) => {
      if (res.data?.success) {
        const list = res.data.data?.templates || (Array.isArray(res.data.data) ? res.data.data : []);
        setTemplates(list);
      }
    }).catch(() => {});
  }, [isManagerOrAdmin]);

  // 1. Load Campaigns Dropdown
  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        const params = { limit: 100 };
        if (isManagerOrAdmin && employeeFilter !== 'all') {
          params.employeeId = employeeFilter;
        }
        if (statusFilter !== 'all') params.status = statusFilter;
        if (templateFilter !== 'all') params.templateId = templateFilter;
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        const res = await whatsappCampaignsAPI.getCampaigns(params);
        if (res.data?.success) {
          const list = res.data.data?.campaigns || (Array.isArray(res.data?.data) ? res.data.data : []);
          setCampaigns(list);
          if (list.length > 0) {
            // Check if current selectedCampaignId is in list
            const found = list.find((c) => c._id === selectedCampaignId);
            if (!found) {
              setSelectedCampaignId(list[0]._id);
            }
          } else {
            setSelectedCampaignId('');
            setSelectedCampaign(null);
            setRecipients([]);
          }
        }
      } catch (e) {
        console.error('Failed to load campaigns list', e);
      }
    };
    loadCampaigns();
  }, [employeeFilter, statusFilter, templateFilter, startDate, endDate]);

  // 2. Load Selected Campaign Details & Recipients
  const fetchReportData = async () => {
    if (!selectedCampaignId) return;

    try {
      setLoading(true);

      // Fetch campaign meta
      const campRes = await whatsappCampaignsAPI.getCampaign(selectedCampaignId);
      if (campRes.data?.success) {
        setSelectedCampaign(campRes.data.data);
      }

      // Fetch recipients for active tab
      const statusParam = activeTab === 'all' ? undefined : activeTab;
      const recRes = await whatsappCampaignsAPI.getCampaignReport(selectedCampaignId, {
        status: statusParam,
        search,
        page,
        limit: 50,
      });

      if (recRes.data?.success) {
        setRecipients(recRes.data.data.recipients || []);
        setTotal(recRes.data.data.total || 0);
      }
    } catch (e) {
      console.error('Failed to load report data', e);
      if (e.response?.status === 403) {
        Swal.fire({
          icon: 'error',
          title: 'Access Denied',
          text: e.response?.data?.message || 'You do not have permission to view reports for this campaign.',
        });
        setSelectedCampaign(null);
        setRecipients([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [selectedCampaignId, activeTab, page]);

  const handleCampaignChange = (id) => {
    setSelectedCampaignId(id);
    setSearchParams({ campaignId: id });
    setPage(1);
  };

  const handleExportCsv = async () => {
    if (!selectedCampaignId) return;
    try {
      const res = await whatsappCampaignsAPI.exportCampaignReport(selectedCampaignId, {
        status: activeTab === 'all' ? undefined : activeTab,
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `whatsapp_report_${selectedCampaign?.campaignId || 'camp'}_${activeTab}_${Date.now()}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      Swal.fire('Export Error', 'Failed to generate CSV export', 'error');
    }
  };

  const handleExportExcel = async () => {
    if (!selectedCampaignId) return;
    try {
      const res = await whatsappCampaignsAPI.exportCampaignReportExcel(selectedCampaignId, {
        status: activeTab === 'all' ? undefined : activeTab,
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `whatsapp_report_${selectedCampaign?.campaignId || 'camp'}_${activeTab}_${Date.now()}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      Swal.fire('Export Error', 'Failed to generate Excel export', 'error');
    }
  };

  const handleRetryFailed = async () => {
    if (!selectedCampaignId) return;
    const confirm = await Swal.fire({
      title: 'Retry Technical Failures?',
      text: 'This will re-queue failed recipients eligible for technical retry (invalid numbers & opt-outs remain skipped).',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Retry Eligible Recipients',
      confirmButtonColor: '#3452FF',
    });
    if (!confirm.isConfirmed) return;

    try {
      setRetrying(true);
      const res = await whatsappCampaignsAPI.retryFailedCampaign(selectedCampaignId);
      if (res.data?.success) {
        const retriedCount = res.data.data?.retriedCount ?? 0;
        Swal.fire(
          retriedCount > 0 ? 'Retry Queued' : 'Nothing Eligible',
          res.data.message || `${retriedCount} failed recipients re-queued for sending.`,
          retriedCount > 0 ? 'success' : 'info'
        );
        fetchReportData();
      }
    } catch (e) {
      Swal.fire('Retry Failed', e.response?.data?.message || 'Could not queue failed recipients', 'error');
    } finally {
      setRetrying(false);
    }
  };

  // Calculations for Rates
  const totalRec = selectedCampaign?.totalRecipients || 0;
  const sent = selectedCampaign?.sentCount || 0;
  const delivered = selectedCampaign?.deliveredCount || 0;
  const read = selectedCampaign?.readCount || 0;
  const failed = selectedCampaign?.failedCount || 0;
  const pending = selectedCampaign?.pendingCount || 0;

  const deliveryRate = sent > 0 ? Math.round((delivered / sent) * 100) : 0;
  const readRate = delivered > 0 ? Math.round((read / delivered) * 100) : 0;
  const failureRate = totalRec > 0 ? Math.round((failed / totalRec) * 100) : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Emerald Hero Banner & Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <BarChart3 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                {isManagerOrAdmin ? 'WhatsApp Campaign Reports' : 'My Campaign Reports'}
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-white/15 text-indigo-50 border border-white/25">
                {!isManagerOrAdmin ? 'My Campaigns Only' : 'Sales Organization View'}
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              {!isManagerOrAdmin
                ? 'Detailed message-level audit logs for campaigns created and executed by you.'
                : 'Detailed message-level audit logs with separate lists for Sent, Delivered, Read, Failed, and Pending recipients.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isManagerOrAdmin && (
            <select
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              className="bg-white text-slate-800 border border-white/30 text-xs px-3 py-2.5 rounded-xl focus:outline-none font-semibold shadow-sm"
            >
              <option value="all">All Employees</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          )}

          <select
            value={selectedCampaignId}
            onChange={(e) => handleCampaignChange(e.target.value)}
            disabled={campaigns.length === 0}
            className="bg-white text-slate-800 border border-white/30 text-xs px-4 py-2.5 rounded-xl focus:outline-none font-semibold min-w-[210px] max-w-[280px] disabled:opacity-75 disabled:cursor-not-allowed shadow-sm"
          >
            {campaigns.length === 0 ? (
              <option value="">No campaigns found</option>
            ) : (
              <>
                <option value="">-- Select Campaign ({campaigns.length}) --</option>
                {campaigns.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.campaignId})
                  </option>
                ))}
              </>
            )}
          </select>

          <button
            onClick={handleExportCsv}
            disabled={!selectedCampaignId}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white hover:bg-indigo-50 disabled:opacity-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm transition"
          >
            <Download size={15} />
            CSV
          </button>

          <button
            onClick={handleExportExcel}
            disabled={!selectedCampaignId}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm transition"
          >
            <FileSpreadsheet size={15} />
            Excel
          </button>

          {failed > 0 && (
            <button
              onClick={handleRetryFailed}
              disabled={retrying || !selectedCampaignId}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-sm transition"
            >
              <RotateCcw size={15} className={retrying ? 'animate-spin' : ''} />
              {retrying ? 'Retrying...' : `Retry Failed (${failed})`}
            </button>
          )}
        </div>
      </div>

      {/* Campaign Filter Bar (Status, Template, Date Range) */}
      <div className="bg-white border border-slate-200/80 px-5 py-3.5 rounded-2xl shadow-sm flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
          <Filter size={14} className="text-indigo-600" />
          <span>Filter Campaigns:</span>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="running">Running</option>
          <option value="scheduled">Scheduled</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
          <option value="stopped">Stopped</option>
        </select>

        <select
          value={templateFilter}
          onChange={(e) => setTemplateFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium max-w-[200px] focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Templates</option>
          {templates.map((tpl) => (
            <option key={tpl._id} value={tpl._id}>
              {tpl.name} ({tpl.language})
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">From:</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">To:</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>

        {(statusFilter !== 'all' || templateFilter !== 'all' || startDate || endDate || employeeFilter !== 'all') && (
          <button
            onClick={() => {
              setStatusFilter('all');
              setTemplateFilter('all');
              setStartDate('');
              setEndDate('');
              setEmployeeFilter('all');
            }}
            className="ml-auto px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-lg font-semibold transition"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* KPI Performance Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200/80 border-t-4 border-t-slate-600 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-slate-500 font-semibold">Total Recipients</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{totalRec}</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-indigo-600 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-indigo-700 font-semibold">Accepted / Sent</span>
          <p className="text-2xl font-extrabold text-indigo-600 mt-1">{sent}</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-blue-600 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-blue-700 font-semibold">Delivered</span>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">{delivered}</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-cyan-500 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-cyan-700 font-semibold">Read Receipts</span>
          <p className="text-2xl font-extrabold text-cyan-600 mt-1">{read}</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-amber-500 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-amber-700 font-semibold">Pending Queue</span>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{pending}</p>
        </div>

        <div className="bg-white border border-slate-200/80 border-t-4 border-t-rose-500 p-4 rounded-xl shadow-sm">
          <span className="text-xs text-rose-700 font-semibold">Failed</span>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{failed}</p>
        </div>
      </div>

      {/* Conversion & Delivery Rates Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/80">
          <span className="text-slate-500 font-medium">Webhook Delivery Rate</span>
          <span className="font-bold text-indigo-600 text-sm">{deliveryRate}%</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/80">
          <span className="text-slate-500 font-medium">Customer Read Rate</span>
          <span className="font-bold text-cyan-600 text-sm">{readRate}%</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/80">
          <span className="text-slate-500 font-medium">Failure / Bounce Rate</span>
          <span className="font-bold text-rose-600 text-sm">{failureRate}%</span>
        </div>
      </div>

      {/* SEPARATE LISTS TAB NAVIGATION */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          {/* Tab buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Recipients', count: totalRec },
              { id: 'sent', label: 'Successfully Sent', count: sent },
              { id: 'delivered', label: 'Delivered', count: delivered },
              { id: 'read', label: 'Read Receipts', count: read },
              { id: 'failed', label: 'Failed Messages', count: failed },
              { id: 'pending', label: 'Pending in Queue', count: pending },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => { setActiveTab(t.id); setPage(1); }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                  activeTab === t.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                  activeTab === t.id ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-200 text-slate-600'
                }`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search in list */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search recipient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchReportData()}
              className="bg-white border border-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={fetchReportData}
              className="p-1.5 bg-white hover:bg-slate-50 text-slate-600 rounded-lg border border-slate-200 transition"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin text-indigo-600' : ''} />
            </button>
          </div>
        </div>

        {/* List Content Table */}
        {loading ? (
          <div className="py-20 text-center text-slate-500 space-y-2">
            <RefreshCw size={26} className="animate-spin mx-auto text-indigo-600" />
            <p className="text-xs font-medium">Loading report records...</p>
          </div>
        ) : recipients.length === 0 ? (
          <div className="py-16 text-center text-slate-400 text-xs font-medium">
            No recipients found under '{activeTab}' list
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Recipient Name</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">WhatsApp Message ID</th>
                  <th className="py-3 px-4">Sent Time</th>
                  {activeTab === 'delivered' || activeTab === 'all' ? (
                    <th className="py-3 px-4">Delivered Time</th>
                  ) : null}
                  {activeTab === 'read' || activeTab === 'all' ? (
                    <th className="py-3 px-4">Read Time</th>
                  ) : null}
                  {activeTab === 'failed' || activeTab === 'all' ? (
                    <th className="py-3 px-4">Failure Reason / Code</th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recipients.map((rec) => {
                  const st = String(rec.status || '').toLowerCase();
                  const badgeColor =
                    st === 'read' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' :
                    st === 'delivered' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    st === 'failed' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    st === 'sent' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                    'bg-amber-50 text-amber-700 border-amber-200';

                  return (
                    <tr key={rec._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        {rec.name}
                        {rec.company && (
                          <span className="block text-[10px] text-slate-400 font-normal">
                            {rec.company}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono font-medium text-indigo-700">
                        {rec.phoneNumber}
                      </td>

                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full uppercase font-bold text-[10px] border ${badgeColor}`}>
                          {rec.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-500 text-[11px] max-w-[140px] truncate">
                        {rec.whatsappMessageId || '—'}
                      </td>

                      <td className="py-3 px-4 text-slate-500 font-mono">
                        {rec.sentAt ? new Date(rec.sentAt).toLocaleTimeString() : '—'}
                      </td>

                      {(activeTab === 'delivered' || activeTab === 'all') && (
                        <td className="py-3 px-4 text-blue-700 font-mono">
                          {rec.deliveredAt ? new Date(rec.deliveredAt).toLocaleTimeString() : '—'}
                        </td>
                      )}

                      {(activeTab === 'read' || activeTab === 'all') && (
                        <td className="py-3 px-4 text-cyan-700 font-mono">
                          {rec.readAt ? new Date(rec.readAt).toLocaleTimeString() : '—'}
                        </td>
                      )}

                      {(activeTab === 'failed' || activeTab === 'all') && (
                        <td className="py-3 px-4 text-rose-600 max-w-[260px]">
                          {rec.errorMessage ? (
                            <div className="space-y-1">
                              {rec.errorCategory && (
                                <span className="inline-block px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-bold uppercase text-[9px]">
                                  {rec.errorCategory.replace(/_/g, ' ')}
                                </span>
                              )}
                              <p className="text-[11px] leading-snug break-words">
                                {rec.errorMessage} {rec.errorCode ? `(#${rec.errorCode})` : ''}
                              </p>
                            </div>
                          ) : '—'}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing {(page - 1) * 50 + 1} to {Math.min(page * 50, total)} of {total} recipients
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1 bg-white hover:bg-slate-100 disabled:opacity-40 rounded border border-slate-200 transition"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 font-medium text-slate-700">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={page * 50 >= total}
              className="p-1 bg-white hover:bg-slate-100 disabled:opacity-40 rounded border border-slate-200 transition"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
