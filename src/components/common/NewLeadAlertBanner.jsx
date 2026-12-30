import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BellRing,
  UserPlus,
  X,
  Clock,
  Phone,
  ArrowUpRight,
  Volume2,
  CheckCheck,
} from 'lucide-react';
import { leadsAPI, marketingAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';

const POLL_INTERVAL_MS = 10000;
const STATE_STORAGE_PREFIX = 'hiverift_lead_alert_state_v2_';
const SESSION_SOUNDED_PREFIX = 'hiverift_lead_sounded_session_';
const MAX_DISMISSED_HISTORY = 500;
const LOOKBACK_DAYS = 14;

function getIstDateKey(dateInput = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(dateInput));
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return `${map.year}-${map.month}-${map.day}`;
}

function getIstStartOfDayIso(dateKey) {
  return `${dateKey}T00:00:00+05:30`;
}

function subtractDaysFromDateKey(dateKey, days) {
  const base = new Date(`${dateKey}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() - days);
  return base.toISOString().slice(0, 10);
}

function formatIstDateTime(dateInput) {
  if (!dateInput) return 'Just now';
  try {
    const dt = new Date(dateInput);
    if (Number.isNaN(dt.getTime())) return 'Just now';
    const datePart = dt.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timePart = dt.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart}, ${timePart.toUpperCase()} IST`;
  } catch {
    return 'Just now';
  }
}

function formatSourceLabel(lead) {
  const raw = String(lead.platform || lead.source || 'CRM').trim();
  const lower = raw.toLowerCase();
  if (lower === 'meta_lead_ad' || lower === 'fb' || lower === 'facebook' || lower === 'meta') return 'Meta Ads';
  if (lower === 'ig' || lower === 'instagram') return 'Instagram Ads';
  if (lower === 'google' || lower === 'google_ads') return 'Google Ads';
  if (lower === 'website') return 'Website';
  if (lower === 'whatsapp') return 'WhatsApp';
  if (lower === 'manual') return 'Manual';
  return raw.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function createInitialPersistedState() {
  const todayKey = getIstDateKey();
  return {
    baselineIso: getIstStartOfDayIso(todayKey),
    baselineDateKey: todayKey,
    pendingAlerts: [],
    dismissedIds: [],
  };
}

function readPersistedState(userId) {
  if (!userId) return createInitialPersistedState();
  try {
    const key = `${STATE_STORAGE_PREFIX}${userId}`;
    const raw = localStorage.getItem(key);
    if (!raw) {
      const fresh = createInitialPersistedState();
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const todayKey = getIstDateKey();
    return {
      baselineIso: parsed?.baselineIso || getIstStartOfDayIso(todayKey),
      baselineDateKey: parsed?.baselineDateKey || todayKey,
      pendingAlerts: Array.isArray(parsed?.pendingAlerts) ? parsed.pendingAlerts : [],
      dismissedIds: Array.isArray(parsed?.dismissedIds) ? parsed.dismissedIds : [],
    };
  } catch {
    return createInitialPersistedState();
  }
}

function writePersistedState(userId, state) {
  if (!userId) return;
  try {
    const key = `${STATE_STORAGE_PREFIX}${userId}`;
    const trimmedDismissed =
      state.dismissedIds.length > MAX_DISMISSED_HISTORY
        ? state.dismissedIds.slice(state.dismissedIds.length - MAX_DISMISSED_HISTORY)
        : state.dismissedIds;
    localStorage.setItem(
      key,
      JSON.stringify({
        baselineIso: state.baselineIso,
        baselineDateKey: state.baselineDateKey,
        pendingAlerts: state.pendingAlerts,
        dismissedIds: trimmedDismissed,
      }),
    );
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('hiverift:lead-alerts-updated', {
          detail: { userId, count: state.pendingAlerts.length },
        }),
      );
    }
  } catch {}
}

function readSessionSoundedSet(userId) {
  if (!userId) return new Set();
  try {
    const raw = sessionStorage.getItem(`${SESSION_SOUNDED_PREFIX}${userId}`);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function writeSessionSoundedSet(userId, set) {
  if (!userId) return;
  try {
    const arr = Array.from(set).slice(-MAX_DISMISSED_HISTORY);
    sessionStorage.setItem(`${SESSION_SOUNDED_PREFIX}${userId}`, JSON.stringify(arr));
  } catch {}
}

/**
 * Executive floating alert panel + phone/desktop message sound for incoming leads.
 * Popups remain across route changes (Attendance, Dashboard, etc.), midnight rollovers,
 * and system restarts until the user explicitly closes them.
 */
export default function NewLeadAlertBanner() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [alertState, setAlertState] = useState(() => readPersistedState(user?._id));
  const [audioLocked, setAudioLocked] = useState(false);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  );

  const audioCtxRef = useRef(null);
  const pendingSoundRef = useRef(false);
  const sessionSoundedRef = useRef(new Set());

  const roleLower = String(user?.role || '').toLowerCase().trim();
  const canPollFullLeads = ['admin', 'super_admin', 'superadmin', 'management', 'sales', 'sub_admin'].includes(roleLower);
  const canPollMarketingLeads = !canPollFullLeads && (roleLower === 'marketing' || Boolean(user?.canAccessMarketing));
  const enabled = Boolean(user?._id && (canPollFullLeads || canPollMarketingLeads));

  const getOrCreateAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  }, []);

  // Crisp phone message notification chime (two-tone ping)
  const playMessageSound = useCallback(async () => {
    try {
      const ctx = getOrCreateAudioContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {}
      }
      if (ctx.state !== 'running') {
        setAudioLocked(true);
        pendingSoundRef.current = true;
        return false;
      }

      setAudioLocked(false);
      pendingSoundRef.current = false;

      const now = ctx.currentTime;
      const tones = [
        { freq: 987.77, start: 0, duration: 0.14, peak: 0.22 },    // B5
        { freq: 1318.51, start: 0.09, duration: 0.30, peak: 0.25 }, // E6
      ];

      for (const t of tones) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(t.freq, now + t.start);

        gain.gain.setValueAtTime(0.0001, now + t.start);
        gain.gain.exponentialRampToValueAtTime(t.peak, now + t.start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + t.start + t.duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t.start);
        osc.stop(now + t.start + t.duration + 0.02);
      }

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([120, 60, 140]);
        } catch {}
      }
      return true;
    } catch {
      return false;
    }
  }, [getOrCreateAudioContext]);

  const sendBrowserNotification = useCallback((lead) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const title = `New Lead: ${lead.name}`;
    const body = `${formatSourceLabel(lead)}${lead.phone ? ` • ${lead.phone}` : ''}\n${formatIstDateTime(lead.createdAt)}`;
    const tag = `hiverift-lead-${lead.id}`;
    const url = lead.detailPath || '/leads';

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => {
          if (reg && reg.showNotification) {
            return reg.showNotification(title, {
              body,
              icon: '/logo-icon.png',
              badge: '/logo-icon.png',
              tag,
              renotify: true,
              vibrate: [120, 60, 140],
              data: { url },
            });
          }
          throw new Error('No SW showNotification');
        })
        .catch(() => {
          try {
            new Notification(title, { body, icon: '/logo-icon.png', tag });
          } catch {}
        });
    } else {
      try {
        new Notification(title, { body, icon: '/logo-icon.png', tag });
      } catch {}
    }
  }, []);

  // Unlock mobile/browser AudioContext on first touch/click anywhere
  useEffect(() => {
    if (!enabled) return undefined;
    const unlockAudio = async () => {
      try {
        const ctx = getOrCreateAudioContext();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        if (ctx.state === 'running') {
          setAudioLocked(false);
          if (pendingSoundRef.current) {
            playMessageSound();
          }
        }
      } catch {}
    };

    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [enabled, getOrCreateAudioContext, playMessageSound]);

  // Load persisted unclosed alerts immediately on login / system reopen
  useEffect(() => {
    if (!user?._id) {
      setAlertState(createInitialPersistedState());
      sessionSoundedRef.current = new Set();
      return;
    }
    const persisted = readPersistedState(user._id);
    setAlertState(persisted);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('hiverift:lead-alerts-updated', {
          detail: { userId: user._id, count: persisted.pendingAlerts.length },
        }),
      );
    }
    sessionSoundedRef.current = readSessionSoundedSet(user._id);

    // Chime once on fresh app open if any unclosed alerts are still waiting
    const hasUnsounded = persisted.pendingAlerts.some((l) => !sessionSoundedRef.current.has(l.id));
    if (hasUnsounded) {
      persisted.pendingAlerts.forEach((l) => sessionSoundedRef.current.add(l.id));
      writeSessionSoundedSet(user._id, sessionSoundedRef.current);
      playMessageSound();
    }
  }, [user?._id, playMessageSound]);

  // Live poll incoming leads every 10s (covers today + recent days if system was powered off)
  useEffect(() => {
    if (!enabled || !user?._id) return undefined;
    let stopped = false;

    const pollIncomingLeads = async () => {
      if (stopped) return;
      const latestPersisted = readPersistedState(user._id);
      const todayKey = getIstDateKey();
      const lookbackKey = subtractDaysFromDateKey(todayKey, LOOKBACK_DAYS);
      const startDateKey =
        latestPersisted.baselineDateKey > lookbackKey ? latestPersisted.baselineDateKey : lookbackKey;
      const baselineMs = new Date(latestPersisted.baselineIso).getTime();

      try {
        let fetched = [];
        if (canPollFullLeads) {
          const { data } = await leadsAPI.getAll({
            startDate: startDateKey,
            endDate: todayKey,
            limit: 100,
            page: 1,
          });
          const rows = data?.data?.leads || [];
          fetched = rows.map((l) => ({
            id: String(l._id || l.leadId),
            leadCode: l.leadId || '',
            name: l.name || 'New Lead',
            phone: l.phone || l.whatsapp || '',
            source: l.source || 'crm',
            platform: l.platform || '',
            campaignName: l.campaignName || '',
            createdAt: l.createdAt,
            detailPath: l._id ? `/leads/${l._id}` : '/leads',
          }));
        } else if (canPollMarketingLeads) {
          const { data } = await marketingAPI.getLeads({
            startDate: startDateKey,
            endDate: todayKey,
            limit: 100,
            page: 1,
          });
          const rows = data?.data?.items || [];
          fetched = rows.map((r) => ({
            id: String(r.crm_lead_id || r.marketing_reference),
            leadCode: r.crm_lead_id || '',
            name: r.lead_name || 'New Lead',
            phone: '',
            source: r.source || 'marketing',
            platform: r.platform || '',
            campaignName: r.campaign_name || '',
            createdAt: r.lead_created_at,
            detailPath: '/marketing/reports',
          }));
        }

        if (stopped) return;

        const currentState = readPersistedState(user._id);
        const dismissedSet = new Set(currentState.dismissedIds);
        const pendingMap = new Map(currentState.pendingAlerts.map((item) => [item.id, item]));
        const newlyAdded = [];

        for (const lead of fetched) {
          const createdMs = new Date(lead.createdAt || 0).getTime();
          if (!Number.isNaN(baselineMs) && !Number.isNaN(createdMs) && createdMs < baselineMs) {
            continue;
          }
          if (dismissedSet.has(lead.id)) continue;

          if (!pendingMap.has(lead.id)) {
            newlyAdded.push(lead);
          }
          pendingMap.set(lead.id, lead);
        }

        const mergedPending = Array.from(pendingMap.values()).sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
        );

        const nextState = {
          ...currentState,
          pendingAlerts: mergedPending,
        };
        writePersistedState(user._id, nextState);
        setAlertState(nextState);

        const leadsToChime = newlyAdded.filter((l) => !sessionSoundedRef.current.has(l.id));
        if (leadsToChime.length > 0) {
          leadsToChime.forEach((l) => sessionSoundedRef.current.add(l.id));
          writeSessionSoundedSet(user._id, sessionSoundedRef.current);
          await playMessageSound();
          leadsToChime.slice(0, 3).forEach((lead) => sendBrowserNotification(lead));
        }
      } catch (err) {
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          stopped = true;
        }
      }
    };

    pollIncomingLeads();
    const timer = setInterval(pollIncomingLeads, POLL_INTERVAL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [enabled, user?._id, canPollFullLeads, canPollMarketingLeads, playMessageSound, sendBrowserNotification]);

  const handleDismissOne = (leadId) => {
    setAlertState((prev) => {
      const nextDismissed = prev.dismissedIds.includes(leadId)
        ? prev.dismissedIds
        : [...prev.dismissedIds, leadId];
      const nextPending = prev.pendingAlerts.filter((l) => l.id !== leadId);
      const nextState = {
        ...prev,
        pendingAlerts: nextPending,
        dismissedIds: nextDismissed,
      };
      writePersistedState(user?._id, nextState);
      return nextState;
    });
  };

  const handleDismissAll = () => {
    setAlertState((prev) => {
      const seen = new Set(prev.dismissedIds);
      for (const l of prev.pendingAlerts) seen.add(l.id);
      const nextState = {
        ...prev,
        pendingAlerts: [],
        dismissedIds: Array.from(seen),
      };
      writePersistedState(user?._id, nextState);
      return nextState;
    });
  };

  const handleEnablePhoneAlerts = async () => {
    await playMessageSound();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setNotifPermission(perm);
      } catch {}
    }
  };

  if (!enabled) return null;

  const visibleAlerts = alertState.pendingAlerts || [];
  if (visibleAlerts.length === 0) return null;

  return (
    <>
      <style>{`
        .hr-lead-alert-dock {
          position: fixed;
          top: calc(env(safe-area-inset-top, 0px) + 74px);
          right: 20px;
          z-index: 99990;
          width: min(94vw, 430px);
          pointer-events: none;
        }
        @media (max-width: 640px) {
          .hr-lead-alert-dock {
            right: auto;
            left: 50%;
            transform: translateX(-50%);
            width: 94vw;
            top: calc(env(safe-area-inset-top, 0px) + 70px);
          }
        }
        .hr-lead-row-close:hover {
          background: #FEE2E2 !important;
          border-color: #FECACA !important;
          color: #DC2626 !important;
        }
        .hr-lead-view-btn:hover {
          background: #2440EB !important;
          color: #FFFFFF !important;
          border-color: #2440EB !important;
        }
      `}</style>

      <div role="region" aria-label="New Lead Notifications" className="hr-lead-alert-dock">
        <div
          style={{
            pointerEvents: 'auto',
            background: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #CBD5E1',
            boxShadow: '0 22px 48px -8px rgba(7, 9, 15, 0.24), 0 0 0 1px rgba(52, 82, 255, 0.12)',
            overflow: 'hidden',
          }}
        >
          {/* Corporate Obsidian-Navy & Cobalt Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #07090F 0%, #0F172A 62%, #1D35C7 100%)',
              padding: '11px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              borderBottom: '1px solid rgba(99, 130, 255, 0.28)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: 'rgba(52, 82, 255, 0.28)',
                  border: '1px solid rgba(147, 197, 253, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <BellRing size={15} color="#DBEAFE" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                    Today New Lead
                  </span>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 800,
                      padding: '1px 7px',
                      borderRadius: 999,
                      background: '#3452FF',
                      color: '#FFFFFF',
                      lineHeight: 1.4,
                    }}
                  >
                    {visibleAlerts.length}
                  </span>
                </div>
                <div style={{ fontSize: 10.5, color: '#94A3B8', fontWeight: 600 }}>
                  Close manually when reviewed
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {(audioLocked || notifPermission === 'default') && (
                <button
                  type="button"
                  onClick={handleEnablePhoneAlerts}
                  title="Enable phone message sound & alerts"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '5px 8px',
                    borderRadius: 8,
                    border: '1px solid rgba(99, 130, 255, 0.55)',
                    background: '#3452FF',
                    color: '#FFFFFF',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Volume2 size={12} /> Sound
                </button>
              )}
              {visibleAlerts.length > 1 && (
                <button
                  type="button"
                  onClick={handleDismissAll}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '5px 9px',
                    borderRadius: 8,
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#F1F5F9',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <CheckCheck size={12} /> Close All
                </button>
              )}
            </div>
          </div>

          {/* Scrollable List of Individual Persistent Lead Alerts */}
          <div
            style={{
              maxHeight: 'min(58vh, 420px)',
              overflowY: 'auto',
              background: '#FFFFFF',
            }}
          >
            {visibleAlerts.map((lead, idx) => (
              <div
                key={lead.id}
                style={{
                  padding: '12px 14px',
                  borderBottom: idx < visibleAlerts.length - 1 ? '1px solid #F1F5F9' : 'none',
                  borderLeft: '3px solid #3452FF',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: '#FFFFFF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: '#EEF2FF',
                      border: '1px solid #C7D2FE',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    <UserPlus size={16} color="#2440EB" />
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        flexWrap: 'wrap',
                        marginBottom: 2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: '#0F172A',
                          lineHeight: 1.3,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: '100%',
                        }}
                        title={lead.name}
                      >
                        {lead.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: '#EEF2FF',
                          border: '1px solid #C7D2FE',
                          color: '#2440EB',
                        }}
                      >
                        {formatSourceLabel(lead)}
                      </span>
                      {lead.leadCode && (
                        <span
                          style={{
                            fontSize: 10.5,
                            fontFamily: 'monospace',
                            fontWeight: 600,
                            color: '#64748B',
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            padding: '1px 6px',
                            borderRadius: 6,
                          }}
                        >
                          {lead.leadCode}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                        fontSize: 11.5,
                        color: '#475569',
                        fontWeight: 600,
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} color="#3452FF" />
                        {formatIstDateTime(lead.createdAt)}
                      </span>
                      {lead.phone && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#0F172A' }}>
                          <Phone size={11} color="#3452FF" />
                          {lead.phone}
                        </span>
                      )}
                      <button
                        type="button"
                        className="hr-lead-view-btn"
                        onClick={() => navigate(lead.detailPath)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          background: '#F5F7FF',
                          border: '1px solid #C7D2FE',
                          borderRadius: 6,
                          padding: '2px 7px',
                          color: '#2440EB',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        View <ArrowUpRight size={11} />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="hr-lead-row-close"
                  onClick={() => handleDismissOne(lead.id)}
                  aria-label={`Close alert for ${lead.name}`}
                  title="Close"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    border: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    color: '#64748B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
