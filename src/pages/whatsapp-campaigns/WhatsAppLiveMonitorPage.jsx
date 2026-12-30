import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Pause,
  Play,
  Square,
  RefreshCw,
  Eye,
  RotateCcw,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';
import WhatsAppLiveProgressModal from './WhatsAppLiveProgressModal';
import WhatsAppRescheduleModal from './WhatsAppRescheduleModal';

export default function WhatsAppLiveMonitorPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLiveId, setSelectedLiveId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  const fetchCampaigns = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await whatsappCampaignsAPI.getCampaigns({ limit: 50 });
      if (res.data?.success) {
        const list = res.data.data?.campaigns || [];
        // Prioritize running, paused, scheduled, then recent completed/stopped
        const order = { running: 0, paused: 1, scheduled: 2, queued: 3, completed: 4, stopped: 5, failed: 6 };
        list.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
        setCampaigns(list);
      }
    } catch (e) {
      console.error('Failed to load monitor campaigns', e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    const interval = setInterval(() => fetchCampaigns(true), 3000);
    return () => clearInterval(interval);
  }, []);

  const handleControl = async (action, camp) => {
    try {
      if (action === 'pause') await whatsappCampaignsAPI.pauseCampaign(camp._id);
      else if (action === 'resume') await whatsappCampaignsAPI.resumeCampaign(camp._id);
      else if (action === 'stop') {
        const ok = await Swal.fire({
          title: `Stop ${camp.name}?`,
          text: 'Remaining pending recipients will be marked as Skipped.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#e11d48',
        });
        if (!ok.isConfirmed) return;
        await whatsappCampaignsAPI.stopCampaign(camp._id);
      } else if (action === 'retry') {
        const res = await whatsappCampaignsAPI.retryFailedCampaign(camp._id);
        Swal.fire('Retry Status', res.data?.message || 'Checked failed recipients.', 'info');
      }
      fetchCampaigns(true);
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || `Failed to ${action} campaign`, 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
              Live Campaign Monitor
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-300 animate-pulse" />
                Live Polling (3s)
              </span>
            </h1>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Real-time queue worker monitor for sequential campaign dispatch, Pause/Resume/Stop controls & failure recovery.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/whatsapp-campaigns/campaigns?create=true')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm transition"
          >
            <Plus size={16} />
            New Campaign
          </button>
          <button
            onClick={() => fetchCampaigns()}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-400">
          Loading campaign queue monitor...
        </div>
      ) : campaigns.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
          No campaigns found yet. Create a campaign to monitor live dispatch progress here.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {campaigns.map((camp) => {
            const total = camp.totalRecipients || 0;
            const sent = camp.sentCount || 0;
            const failed = camp.failedCount || 0;
            const skipped = camp.skippedCount || 0;
            const pending = camp.pendingCount || 0;
            const processed = total > 0 ? Math.min(total, Math.max(0, total - pending)) : sent + failed + skipped;
            const pct = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;

            return (
              <div key={camp._id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-900 truncate">{camp.name}</h3>
                      <span className="text-[11px] font-mono text-slate-400">{camp.campaignId}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Template: <span className="font-semibold text-slate-700">{camp.templateId?.displayName || camp.templateSnapshot?.name || 'Template'}</span> • Delay: {camp.delaySeconds || 10}s
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                      camp.status === 'running'
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : camp.status === 'paused'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : camp.status === 'scheduled'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : camp.status === 'completed'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {camp.status}
                  </span>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">
                      Processed {processed} / {total}
                    </span>
                    <span className="font-bold text-indigo-700">{pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        camp.status === 'stopped' ? 'bg-rose-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Stage Counters */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center text-[11px]">
                  <div className="bg-slate-50 p-2 rounded-lg">
                    <div className="text-slate-400">Pending</div>
                    <div className="font-bold text-slate-800">{camp.pendingCount || 0}</div>
                  </div>
                  <div className="bg-indigo-50 p-2 rounded-lg">
                    <div className="text-indigo-700">Sent</div>
                    <div className="font-bold text-indigo-800">{sent}</div>
                  </div>
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <div className="text-blue-700">Delivered</div>
                    <div className="font-bold text-blue-800">{camp.deliveredCount || 0}</div>
                  </div>
                  <div className="bg-indigo-50 p-2 rounded-lg">
                    <div className="text-indigo-700">Read</div>
                    <div className="font-bold text-indigo-800">{camp.readCount || 0}</div>
                  </div>
                  <div className="bg-rose-50 p-2 rounded-lg">
                    <div className="text-rose-700">Failed</div>
                    <div className="font-bold text-rose-800">{failed}</div>
                  </div>
                  <div className="bg-amber-50 p-2 rounded-lg">
                    <div className="text-amber-700">Skipped</div>
                    <div className="font-bold text-amber-800">{skipped}</div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['running', 'scheduled', 'queued'].includes(camp.status) && (
                      <button
                        onClick={() => handleControl('pause', camp)}
                        className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Pause size={13} /> Pause
                      </button>
                    )}
                    {camp.status === 'paused' && (
                      <button
                        onClick={() => handleControl('resume', camp)}
                        className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Play size={13} /> Resume
                      </button>
                    )}
                    {['running', 'paused', 'scheduled', 'queued'].includes(camp.status) && (
                      <button
                        onClick={() => handleControl('stop', camp)}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Square size={13} /> Stop
                      </button>
                    )}
                    {['completed', 'stopped', 'failed', 'scheduled'].includes(camp.status) && (
                      <button
                        onClick={() => setRescheduleTarget(camp)}
                        className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold flex items-center gap-1"
                        title="Reschedule or re-run this campaign"
                      >
                        <Calendar size={13} /> Reschedule
                      </button>
                    )}
                    {failed > 0 && (
                      <button
                        onClick={() => handleControl('retry', camp)}
                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1"
                        title="Retry transient technical failures only"
                      >
                        <RotateCcw size={13} /> Retry Technical
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedLiveId(camp._id)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Eye size={13} /> Live Modal
                    </button>
                    <button
                      onClick={() => navigate(`/whatsapp-campaigns/reports?campaignId=${camp._id}`)}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold"
                    >
                      Report
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedLiveId && (
        <WhatsAppLiveProgressModal
          campaignId={selectedLiveId}
          isOpen={!!selectedLiveId}
          onClose={() => setSelectedLiveId(null)}
          onStatusChanged={() => fetchCampaigns(true)}
        />
      )}

      {rescheduleTarget && (
        <WhatsAppRescheduleModal
          campaign={rescheduleTarget}
          isOpen={!!rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onRescheduled={() => fetchCampaigns(true)}
        />
      )}
    </div>
  );
}
