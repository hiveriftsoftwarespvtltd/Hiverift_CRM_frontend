import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Send, Users, UserCheck, MessageSquare, CheckCircle, Clock,
  AlertCircle, UploadCloud, RefreshCw, BarChart2, Plus, Play, Pause,
  TrendingUp, Shield, ExternalLink, Activity, Calendar, Ban, MessageCircle
} from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getDashboardStats();
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load WhatsApp dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = (status) => {
    const s = String(status || '').toLowerCase();
    if (s === 'running') {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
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
    return (
      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 border border-white/25 rounded-xl text-indigo-100 backdrop-blur-xs">
            <MessageSquare size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                WhatsApp Campaigns Dashboard
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                {stats?.isSalesEmployee ? `Sales Workspace • ${stats?.scopeName || 'My Leads'}` : 'Sales Organization View'}
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              {stats?.isSalesEmployee
                ? 'Manage your assigned CRM leads, personal imported contacts, campaigns, and delivery metrics.'
                : 'Manage official WhatsApp bulk messaging, team lead pools, templates and organizational delivery reports.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => navigate('/whatsapp-campaigns/campaigns?create=true')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95"
          >
            <Plus size={18} />
            Create Campaign
          </button>
          <button
            onClick={() => navigate('/whatsapp-campaigns/import-leads')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <UploadCloud size={18} className="text-indigo-200" />
            Import Leads
          </button>
          <button
            onClick={fetchStats}
            title="Refresh statistics"
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl transition-all shadow-sm"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin text-indigo-200' : ''} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total CRM Leads */}
        <div
          onClick={() => navigate('/whatsapp-campaigns/crm-leads')}
          className="bg-white border border-slate-200/80 border-t-4 border-t-blue-500 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {stats?.isSalesEmployee ? 'My Assigned Leads' : 'Total CRM Leads'}
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-105 transition border border-blue-100">
              <UserCheck size={18} />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">
            {stats?.totalCrmLeads?.toLocaleString() ?? 0}
          </p>
          <span className="text-xs text-blue-600 mt-2 inline-flex items-center gap-1 font-semibold group-hover:underline">
            {stats?.isSalesEmployee ? 'Assigned Exclusively to You →' : 'Main CRM Pipeline Leads →'}
          </span>
        </div>

        {/* Total Imported Leads */}
        <div
          onClick={() => navigate('/whatsapp-campaigns/imported-leads')}
          className="bg-white border border-slate-200/80 border-t-4 border-t-indigo-600 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {stats?.isSalesEmployee ? 'My Imported Leads' : 'Total Imported Leads'}
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-105 transition border border-indigo-100">
              <Users size={18} />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-indigo-600 mt-3">
            {stats?.totalImportedLeads?.toLocaleString() ?? 0}
          </p>
          <span className="text-xs text-indigo-600 mt-2 inline-flex items-center gap-1 font-semibold group-hover:underline">
            {stats?.isSalesEmployee ? 'Imported by You →' : 'Separate DB Collection →'}
          </span>
        </div>

        {/* Total Campaigns */}
        <div
          onClick={() => navigate('/whatsapp-campaigns/campaigns')}
          className="bg-white border border-slate-200/80 border-t-4 border-t-purple-500 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {stats?.isSalesEmployee ? 'My Campaigns' : 'Total Campaigns'}
            </span>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl group-hover:scale-105 transition border border-purple-100">
              <Send size={18} />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-purple-600 mt-3">
            {stats?.totalCampaigns?.toLocaleString() ?? 0}
          </p>
          <span className="text-xs text-purple-600 mt-2 inline-flex items-center gap-1 font-semibold group-hover:underline">
            {stats?.isSalesEmployee ? 'Your Outbound Campaigns →' : 'Broadcast & Outreach →'}
          </span>
        </div>

        {/* Messages Delivered */}
        <div
          onClick={() => navigate('/whatsapp-campaigns/reports')}
          className="bg-white border border-slate-200/80 border-t-4 border-t-blue-600 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {stats?.isSalesEmployee ? 'My Messages Delivered' : 'Delivered Messages'}
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-105 transition border border-blue-100">
              <CheckCircle size={18} />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-blue-600 mt-3">
            {stats?.totalMessagesDelivered?.toLocaleString() ?? 0}
          </p>
          <span className="text-xs text-blue-600 mt-2 inline-flex items-center gap-1 font-semibold group-hover:underline">
            {stats?.isSalesEmployee ? 'Delivered Outbound →' : 'Confirmed by Webhooks →'}
          </span>
        </div>
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Send size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Messages Sent</p>
            <p className="text-xl font-bold text-slate-900">{stats?.totalMessagesSent ?? 0}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-50 text-cyan-600 border border-cyan-100">
            <CheckCircle size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Read Receipts</p>
            <p className="text-xl font-bold text-slate-900">{stats?.totalMessagesRead ?? 0}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Pending in Queue</p>
            <p className="text-xl font-bold text-slate-900">{stats?.totalPendingMessages ?? 0}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
            <AlertCircle size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Failed Messages</p>
            <p className="text-xl font-bold text-rose-600">{stats?.totalFailedMessages ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Campaign Status Breakdown & Engagement Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div
          onClick={() => navigate('/whatsapp-campaigns/monitor')}
          className="cursor-pointer bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-indigo-300 transition flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Running</p>
            <p className="text-2xl font-extrabold text-indigo-600 mt-0.5">{stats?.runningCampaigns ?? 0}</p>
          </div>
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Play size={16} />
          </div>
        </div>

        <div
          onClick={() => navigate('/whatsapp-campaigns/campaigns')}
          className="cursor-pointer bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-amber-300 transition flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scheduled</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-0.5">{stats?.scheduledCampaigns ?? 0}</p>
          </div>
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
            <Calendar size={16} />
          </div>
        </div>

        <div
          onClick={() => navigate('/whatsapp-campaigns/reports')}
          className="cursor-pointer bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-blue-300 transition flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Completed</p>
            <p className="text-2xl font-extrabold text-blue-600 mt-0.5">{stats?.completedCampaigns ?? 0}</p>
          </div>
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            <CheckCircle size={16} />
          </div>
        </div>

        <div
          onClick={() => navigate('/whatsapp/inbox')}
          className="cursor-pointer bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-blue-300 transition flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Chats</p>
            <p className="text-2xl font-extrabold text-blue-600 mt-0.5">{stats?.activeConversations ?? 0}</p>
          </div>
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            <MessageCircle size={16} />
          </div>
        </div>

        <div
          onClick={() => navigate('/whatsapp-campaigns/opt-outs')}
          className="cursor-pointer bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm hover:border-rose-300 transition flex items-center justify-between col-span-2 md:col-span-1"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Unsubscribed</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-0.5">{stats?.unsubscribedContacts ?? 0}</p>
          </div>
          <div className="p-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
            <Ban size={16} />
          </div>
        </div>
      </div>

      {/* 7-Day Real Campaign Performance Chart */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart2 size={18} className="text-indigo-600" />
              7-Day Messaging Performance
            </h2>
            <p className="text-xs text-slate-500">Real daily outbound volume aggregated from campaign recipients</p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-indigo-700"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block" /> Sent</span>
            <span className="flex items-center gap-1.5 text-blue-700"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" /> Delivered</span>
            <span className="flex items-center gap-1.5 text-cyan-700"><span className="w-2.5 h-2.5 rounded-sm bg-cyan-500 inline-block" /> Read</span>
            <span className="flex items-center gap-1.5 text-rose-700"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Failed</span>
          </div>
        </div>

        {(() => {
          const chart = Array.isArray(stats?.dailyChart) ? stats.dailyChart : [];
          const maxVal = Math.max(
            1,
            ...chart.map((d) => Math.max(d.sent || 0, d.delivered || 0, d.read || 0, d.failed || 0))
          );
          if (chart.length === 0) {
            return (
              <div className="py-8 text-center text-xs text-slate-400">
                No messaging trend data available yet.
              </div>
            );
          }
          return (
            <div className="grid grid-cols-7 gap-2 md:gap-4 items-end h-44 pt-4 px-1">
              {chart.map((day) => {
                const hSent = Math.round(((day.sent || 0) / maxVal) * 100);
                const hDel = Math.round(((day.delivered || 0) / maxVal) * 100);
                const hRead = Math.round(((day.read || 0) / maxVal) * 100);
                const hFail = Math.round(((day.failed || 0) / maxVal) * 100);
                return (
                  <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="w-full flex items-end justify-center gap-1 h-32 border-b border-slate-100 pb-1">
                      <div
                        title={`Sent: ${day.sent || 0}`}
                        style={{ height: `${day.sent ? Math.max(6, hSent) : 2}%` }}
                        className="w-2.5 md:w-3.5 bg-indigo-500 rounded-t transition-all duration-300"
                      />
                      <div
                        title={`Delivered: ${day.delivered || 0}`}
                        style={{ height: `${day.delivered ? Math.max(6, hDel) : 2}%` }}
                        className="w-2.5 md:w-3.5 bg-blue-500 rounded-t transition-all duration-300"
                      />
                      <div
                        title={`Read: ${day.read || 0}`}
                        style={{ height: `${day.read ? Math.max(6, hRead) : 2}%` }}
                        className="w-2.5 md:w-3.5 bg-cyan-500 rounded-t transition-all duration-300"
                      />
                      <div
                        title={`Failed: ${day.failed || 0}`}
                        style={{ height: `${day.failed ? Math.max(6, hFail) : 2}%` }}
                        className="w-2.5 md:w-3.5 bg-rose-500 rounded-t transition-all duration-300"
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-[11px] font-semibold text-slate-600">{day.label || day.date}</p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {(day.sent || 0) + (day.failed || 0)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Main Content: Recent Campaigns & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Campaigns (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-600" />
              Recent Campaigns
            </h2>
            <button
              onClick={() => navigate('/whatsapp-campaigns/campaigns')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
            >
              View All &rarr;
            </button>
          </div>

          {!stats?.recentCampaigns || stats.recentCampaigns.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl text-slate-400 space-y-3">
              <MessageSquare size={36} className="mx-auto text-slate-300" />
              <p className="text-sm font-medium text-slate-500">No campaigns created yet</p>
              <button
                onClick={() => navigate('/whatsapp-campaigns/campaigns?create=true')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
              >
                Create First Campaign
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-bold">
                  <tr>
                    <th className="py-3 px-4 rounded-l-lg">Campaign</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Progress</th>
                    <th className="py-3 px-3">Recipients</th>
                    <th className="py-3 px-3 text-right rounded-r-lg">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentCampaigns.map((camp) => {
                    const total = camp.totalRecipients || 1;
                    const sent = (camp.sentCount || 0) + (camp.failedCount || 0);
                    const pct = Math.min(100, Math.round((sent / total) * 100));

                    return (
                      <tr key={camp._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{camp.name}</p>
                          <p className="text-xs text-slate-400 font-mono">
                            {camp.campaignId} • {camp.leadSource?.replace('_', ' ')}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          {getStatusBadge(camp.status)}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="w-28 space-y-1">
                            <div className="flex justify-between text-xs text-slate-500">
                              <span>{sent}/{total}</span>
                              <span className="font-semibold text-indigo-600">{pct}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-semibold text-slate-900">
                          {camp.totalRecipients}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            onClick={() => navigate(`/whatsapp-campaigns/reports?campaignId=${camp._id}`)}
                            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition shadow-sm"
                          >
                            Report
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Messaging Activity (1 col) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity size={18} className="text-indigo-600" />
              Live Activity
            </h2>
            <span className="text-xs text-slate-400 font-medium">Real-time status</span>
          </div>

          {!stats?.recentActivity || stats.recentActivity.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl text-slate-400">
              <Clock size={28} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs text-slate-500">No recent message events recorded yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
              {stats.recentActivity.map((act) => {
                const st = String(act.status || '').toLowerCase();
                const iconColor =
                  st === 'read' ? 'text-cyan-700 bg-cyan-50 border-cyan-200' :
                  st === 'delivered' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                  st === 'failed' ? 'text-rose-700 bg-rose-50 border-rose-200' :
                  'text-indigo-700 bg-indigo-50 border-indigo-200';

                return (
                  <div key={act._id} className="p-3 bg-slate-50/70 rounded-xl border border-slate-100 flex items-start gap-3">
                    <div className={`p-2 rounded-lg border ${iconColor} mt-0.5`}>
                      {st === 'read' ? <CheckCircle size={15} /> :
                       st === 'delivered' ? <CheckCircle size={15} /> :
                       st === 'failed' ? <AlertCircle size={15} /> : <Send size={15} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-900 truncate">{act.name}</p>
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-semibold">
                          {act.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">{act.phoneNumber}</p>
                      {act.errorMessage && (
                        <p className="text-[10px] text-rose-600 truncate mt-0.5">{act.errorMessage}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Customer Replies & Recent Failed Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle size={18} className="text-blue-600" />
              Recent Customer Replies
            </h2>
            <button
              onClick={() => navigate('/whatsapp/inbox')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Open Inbox &rarr;
            </button>
          </div>

          {!stats?.recentReplies || stats.recentReplies.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
              No recent customer replies recorded yet
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {stats.recentReplies.map((rep) => (
                <div key={rep._id} className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {rep.conversationId?.contactName || 'WhatsApp Contact'}
                      </p>
                      <span className="text-[11px] font-mono text-slate-500">
                        +{rep.conversationId?.phoneNumber || ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{rep.messageContent || 'Media / Reply'}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 whitespace-nowrap">
                    {rep.timestamp ? new Date(rep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertCircle size={18} className="text-rose-600" />
              Recent Failed Messages
            </h2>
            <button
              onClick={() => navigate('/whatsapp-campaigns/reports')}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              Inspect Reports &rarr;
            </button>
          </div>

          {!stats?.recentFailedMessages || stats.recentFailedMessages.length === 0 ? (
            <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
              Zero recent delivery failures recorded
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {stats.recentFailedMessages.map((fail) => (
                <div key={fail._id} className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {fail.name || 'Recipient'} <span className="font-mono text-slate-500 font-normal">({fail.phoneNumber})</span>
                    </p>
                    {fail.campaignId?.name && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-rose-200 text-rose-700 font-semibold truncate max-w-[140px]">
                        {fail.campaignId.name}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-rose-700">
                    {fail.errorMessage || 'Delivery failed'} {fail.errorCode ? `(Meta #${fail.errorCode})` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
