import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Play, RefreshCw, Users, X, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';

function getDefaultLocalDateTime(offsetHours = 1) {
  const d = new Date(Date.now() + offsetHours * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function WhatsAppRescheduleModal({ campaign, isOpen, onClose, onRescheduled }) {
  const [name, setName] = useState('');
  const [scheduleType, setScheduleType] = useState('scheduled'); // 'scheduled' | 'now'
  const [scheduledAt, setScheduledAt] = useState(getDefaultLocalDateTime(1));
  const [targetMode, setTargetMode] = useState('all'); // 'all' | 'unsent_or_failed'
  const [delaySeconds, setDelaySeconds] = useState(10);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!campaign || !isOpen) return;
    const isAlreadyScheduled = String(campaign.status || '').toLowerCase() === 'scheduled';
    const baseName = String(campaign.name || '').replace(/\s*\(Rescheduled.*\)$/i, '');
    setName(isAlreadyScheduled ? campaign.name : `${baseName} (Rescheduled)`);
    setScheduleType('scheduled');
    if (campaign.scheduledAt && isAlreadyScheduled) {
      const d = new Date(campaign.scheduledAt);
      if (!isNaN(d.getTime())) {
        const pad = (n) => String(n).padStart(2, '0');
        setScheduledAt(
          `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`,
        );
      } else {
        setScheduledAt(getDefaultLocalDateTime(1));
      }
    } else {
      setScheduledAt(getDefaultLocalDateTime(1));
    }
    setTargetMode('all');
    setDelaySeconds(campaign.delaySeconds || 10);
  }, [campaign, isOpen]);

  if (!isOpen || !campaign) return null;

  const isScheduledCampaign = String(campaign.status || '').toLowerCase() === 'scheduled';
  const failedOrSkippedCount = (campaign.failedCount || 0) + (campaign.skippedCount || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (scheduleType === 'scheduled' && !scheduledAt) {
      Swal.fire('Date Required', 'Please select a schedule date and time.', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      const res = await whatsappCampaignsAPI.rescheduleCampaign(campaign._id, {
        name: name.trim(),
        scheduleType,
        scheduledAt: scheduleType === 'scheduled' ? new Date(scheduledAt).toISOString() : undefined,
        targetMode,
        delaySeconds: Number(delaySeconds) || 10,
      });

      if (res.data?.success) {
        Swal.fire({
          icon: 'success',
          title: scheduleType === 'now' ? 'Campaign Re-Launched!' : 'Campaign Rescheduled!',
          text: res.data.message || 'Campaign scheduled cleanly.',
          confirmButtonColor: '#3452FF',
        });
        if (onRescheduled) onRescheduled(res.data.data);
        onClose();
      }
    } catch (err) {
      Swal.fire(
        'Reschedule Failed',
        err.response?.data?.message || 'Could not reschedule campaign.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-50 text-purple-600 border border-purple-200 rounded-xl">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isScheduledCampaign ? 'Update Campaign Schedule' : 'Reschedule Campaign'}
              </h3>
              <p className="text-xs text-slate-500 font-mono">{campaign.campaignId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Campaign Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-medium focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {!isScheduledCampaign && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Recipients to Target</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTargetMode('all')}
                  className={`p-3 rounded-xl border text-left transition ${
                    targetMode === 'all'
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold flex items-center gap-1.5">
                    <Users size={14} /> All Recipients
                  </p>
                  <p className="text-[11px] opacity-75 mt-0.5">
                    {campaign.totalRecipients || 0} contacts (excludes opt-outs)
                  </p>
                </button>

                <button
                  type="button"
                  disabled={failedOrSkippedCount === 0}
                  onClick={() => setTargetMode('unsent_or_failed')}
                  className={`p-3 rounded-xl border text-left transition disabled:opacity-40 ${
                    targetMode === 'unsent_or_failed'
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold flex items-center gap-1.5">
                    <AlertCircle size={14} /> Failed & Skipped Only
                  </p>
                  <p className="text-[11px] opacity-75 mt-0.5">
                    {failedOrSkippedCount} unsent/failed contacts
                  </p>
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">When to Run</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setScheduleType('scheduled')}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  scheduleType === 'scheduled'
                    ? 'bg-purple-50 border-purple-400 text-purple-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Clock size={14} /> Schedule Date & Time
              </button>
              <button
                type="button"
                onClick={() => setScheduleType('now')}
                className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  scheduleType === 'now'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Play size={14} /> Run Immediately Now
              </button>
            </div>
          </div>

          {scheduleType === 'scheduled' && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Schedule Date & Time</label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-purple-500"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Interval Between Messages (Anti-Ban Delay)
            </label>
            <select
              value={delaySeconds}
              onChange={(e) => setDelaySeconds(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-semibold focus:bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value={3}>3 seconds (Fast)</option>
              <option value={10}>10 seconds (Recommended)</option>
              <option value={30}>30 seconds (Safe)</option>
              <option value={60}>60 seconds (Ultra Safe)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw size={14} className={submitting ? 'animate-spin' : ''} />
            {submitting
              ? 'Scheduling...'
              : scheduleType === 'now'
              ? 'Launch Now'
              : 'Save Reschedule'}
          </button>
        </div>
      </form>
    </div>
  );
}
