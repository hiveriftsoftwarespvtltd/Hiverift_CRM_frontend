import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X, RefreshCw, Play, Pause, Square, CheckCircle, AlertCircle,
  Clock, Send, BarChart2, Activity, ArrowUpRight
} from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppLiveProgressModal({ campaignId, isOpen, onClose, onStatusChanged }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchLive = async () => {
    if (!campaignId) return;
    try {
      const res = await whatsappCampaignsAPI.getLiveProgress(campaignId);
      if (res.data?.success) {
        setData(res.data.data);
      }
    } catch (e) {
      console.error('Failed to fetch live progress', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !campaignId) return;
    fetchLive();
    const interval = setInterval(fetchLive, 3000); // 3-second live heartbeat
    return () => clearInterval(interval);
  }, [isOpen, campaignId]);

  if (!isOpen) return null;

  const handlePause = async () => {
    try {
      setActionLoading(true);
      await whatsappCampaignsAPI.pauseCampaign(campaignId);
      Swal.fire('Paused', 'Campaign has been paused. Pending messages halted.', 'info');
      fetchLive();
      if (onStatusChanged) onStatusChanged();
    } catch (e) {
      Swal.fire('Error', 'Failed to pause campaign', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    try {
      setActionLoading(true);
      await whatsappCampaignsAPI.resumeCampaign(campaignId);
      Swal.fire('Resumed', 'Campaign resumed. Sequential queue processor restarted.', 'success');
      fetchLive();
      if (onStatusChanged) onStatusChanged();
    } catch (e) {
      Swal.fire('Error', 'Failed to resume campaign', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStop = async () => {
    const confirm = await Swal.fire({
      title: 'Stop Campaign?',
      text: 'Are you sure you want to permanently stop this campaign? Unsent messages will remain pending/canceled.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#334155',
      confirmButtonText: 'Yes, Stop Campaign',
    });

    if (confirm.isConfirmed) {
      try {
        setActionLoading(true);
        await whatsappCampaignsAPI.stopCampaign(campaignId);
        Swal.fire('Stopped', 'Campaign execution stopped.', 'success');
        fetchLive();
        if (onStatusChanged) onStatusChanged();
      } catch (e) {
        Swal.fire('Error', 'Failed to stop campaign', 'error');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const st = String(data?.status || '').toLowerCase();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl p-6 md:p-8 space-y-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl">
              <Activity size={22} className={st === 'running' ? 'animate-pulse' : ''} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                {data?.name || 'Campaign'}
                <span className="text-xs font-mono uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {data?.campaignId}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-Time Delivery Monitor • {data?.delaySeconds || 10}s interval
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition">
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-semibold">Broadcast Progress</span>
            <span className="text-xl font-extrabold text-indigo-600">
              {data?.progressPercentage ?? 0}%
            </span>
          </div>

          <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div
              className="bg-gradient-to-r from-indigo-600 to-blue-500 h-full rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${data?.progressPercentage ?? 0}%` }}
            ></div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Processed: {(data?.sent || 0) + (data?.failed || 0)} of {data?.total || 0} leads</span>
            <span>Remaining in Queue: {data?.pending ?? 0}</span>
          </div>
        </div>

        {/* Live Counters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Messages Sent</span>
              <Send size={15} className="text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1.5">{data?.sent ?? 0}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Delivered</span>
              <CheckCircle size={15} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-600 mt-1.5">{data?.delivered ?? 0}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Read Receipts</span>
              <CheckCircle size={15} className="text-cyan-600" />
            </div>
            <p className="text-2xl font-bold text-cyan-600 mt-1.5">{data?.read ?? 0}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Pending in Queue</span>
              <Clock size={15} className="text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-600 mt-1.5">{data?.pending ?? 0}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Failed</span>
              <AlertCircle size={15} className="text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-rose-600 mt-1.5">{data?.failed ?? 0}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Targeted</span>
              <BarChart2 size={15} className="text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-purple-700 mt-1.5">{data?.total ?? 0}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="flex items-center gap-2">
            {['running', 'scheduled', 'queued'].includes(st) && (
              <button
                onClick={handlePause}
                disabled={actionLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-semibold transition"
              >
                <Pause size={15} />
                Pause
              </button>
            )}

            {st === 'paused' && (
              <button
                onClick={handleResume}
                disabled={actionLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
              >
                <Play size={15} />
                Resume
              </button>
            )}

            {['running', 'paused', 'scheduled', 'queued'].includes(st) && (
              <button
                onClick={handleStop}
                disabled={actionLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition"
              >
                <Square size={15} />
                Stop
              </button>
            )}
          </div>

          <button
            onClick={() => {
              onClose();
              navigate(`/whatsapp-campaigns/reports?campaignId=${campaignId}`);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
          >
            View Full Detailed Reports
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
