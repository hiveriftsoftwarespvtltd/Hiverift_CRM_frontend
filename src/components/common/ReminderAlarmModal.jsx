import { useState, useEffect, useRef } from 'react';
import { leadsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';
import { Bell, Clock, Phone, MessageSquare, Building2, MapPin, Tag, Send, AlertTriangle } from 'lucide-react';

export default function ReminderAlarmModal() {
  const { user } = useAuth();
  const [dueReminders, setDueReminders] = useState([]);
  const [activeLead, setActiveLead] = useState(null);
  const [note, setNote] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [nextTimeText, setNextTimeText] = useState('10:00');
  const [nextAmPm, setNextAmPm] = useState('AM');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const activeLeadRef = useRef(null);

  useEffect(() => {
    activeLeadRef.current = activeLead;
  }, [activeLead]);

  const roleLower = (user?.role || '').toLowerCase().trim();
  // Backend /leads/upcoming-reminders only permits sales/admin roles, and only Sales reps receive follow-up alarm popups.
  const canPollReminders = Boolean(user && roleLower === 'sales');

  useEffect(() => {
    if (!canPollReminders) {
      setDueReminders([]);
      setActiveLead(null);
      return;
    }
    let stopped = false;
    const poll = async () => {
      if (stopped) return;
      try {
        const res = await leadsAPI.getUpcomingReminders();
        if (stopped) return;
        const list = res.data?.data || [];
        setDueReminders(list);
        if (list.length > 0 && !activeLeadRef.current) {
          const first = list[0];
          setActiveLead(first);
          setStatus(first.status || 'contacted');
        } else if (list.length === 0 && activeLeadRef.current) {
          setActiveLead(null);
        }
      } catch (err) {
        if (err?.response?.status === 403 || err?.response?.status === 401) {
          stopped = true;
          return;
        }
        console.error('Error checking upcoming reminders:', err);
      }
    };

    poll();
    const interval = setInterval(poll, 5000); // Live check every 5 seconds
    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [canPollReminders, user?._id]);

  if (!activeLead || !canPollReminders) return null;

  const handleSaveOutcome = async (e) => {
    if (e) e.preventDefault();
    if (!note || !note.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Outcome Note Required',
        text: 'Please write what happened in the follow-up call/discussion before saving.',
        confirmButtonColor: '#3452FF',
      });
      return;
    }

    const savedId = activeLead._id;
    const noteText = note.trim();
    const currentNextDate = nextDate;
    const currentNextTimeText = nextTimeText;
    const currentNextAmPm = nextAmPm;
    const currentStatus = status;

    // TURANT POP-UP BOX CUT/CLOSE (INSTANT ZERO DELAY DISMISSAL)
    setActiveLead(null);
    setNote('');
    setNextDate('');

    const remaining = dueReminders.filter((l) => l._id !== savedId);
    setDueReminders(remaining);
    if (remaining.length > 0) {
      setActiveLead(remaining[0]);
      setStatus(remaining[0].status || 'contacted');
    }

    try {
      let calculatedNext = undefined;
      if (currentNextDate) {
        const rawTime = (currentNextTimeText || '10:00').trim();
        const parts = rawTime.replace(/[^0-9:]/g, '').split(':');
        let h12 = parseInt(parts[0] || '10', 10);
        let m = parseInt(parts[1] || '0', 10);

        if (isNaN(h12) || h12 < 1 || h12 > 12) h12 = 10;
        if (isNaN(m) || m < 0 || m > 59) m = 0;

        const isPm = (currentNextAmPm || 'AM') === 'PM';
        let h24 = h12;
        if (isPm) {
          if (h24 < 12) h24 += 12;
        } else {
          if (h24 === 12) h24 = 0;
        }

        const h24Str = String(h24).padStart(2, '0');
        const mStr = String(m).padStart(2, '0');
        calculatedNext = new Date(`${currentNextDate}T${h24Str}:${mStr}:00`).toISOString();
      }

      const payload = {
        note: noteText,
        nextFollowup: calculatedNext,
        status: currentStatus || undefined,
      };

      await leadsAPI.logReminderOutcome(savedId, payload);
    } catch (err) {
      console.error('Error logging reminder outcome:', err);
    }
  };

  const formattedTime = activeLead.nextFollowup
    ? new Date(activeLead.nextFollowup).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    : 'Now';

  const formattedDate = activeLead.nextFollowup
    ? new Date(activeLead.nextFollowup).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(6px)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 0 2px #EF4444',
          maxWidth: '650px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
            color: '#FFFFFF',
            padding: '20px 24px',
            borderRadius: '18px 18px 0 0',
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.25)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <Bell size={22} color="#FFFFFF" style={{ display: 'block', margin: '0 auto' }} />
            </div>
            <div>
              {dueReminders.length > 1 && (
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: 11, background: 'rgba(255,255,255,0.25)', padding: '2px 8px', borderRadius: 10, fontWeight: 700 }}>
                    +{dueReminders.length - 1} More Due
                  </span>
                </div>
              )}
              <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: '#FFFFFF' }}>
                Scheduled Follow-up: {formattedDate} at {formattedTime}
              </h3>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px' }}>
          {/* Alert Notice */}
          <div
            style={{
              background: '#FFFBEB',
              border: '1px solid #FCD34D',
              borderRadius: 12,
              padding: '12px 16px',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
            }}
          >
            <AlertTriangle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: '#B45309', fontWeight: 600, lineHeight: 1.4 }}>
              <strong>Follow-up Mandatory Alert:</strong> You must enter discussion notes & submit to dismiss this window. Super Admin will be notified immediately upon submission.
            </div>
          </div>

          {/* Lead Details Card */}
          <div 
            style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: 14,
              padding: '16px 18px',
              marginBottom: 20,
            }}
          >
            {/* Highlighted Scheduled Date & Time Badge */}
            <div
              style={{

                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#991B1B',
                background: '#FEF2F2',
                border: '1px solid #FCA5A5',
                padding: '8px 12px',
                borderRadius: 8,
                marginBottom: 14,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <Clock size={16} color="#DC2626" />
              <span>Scheduled Follow-up Date & Time: {formattedDate} at {formattedTime}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                {activeLead.name}
              </h4>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: '3px 10px',
                  borderRadius: 12,
                  background: '#DBEAFE',
                  color: '#1E40AF',
                  textTransform: 'uppercase',
                }}
              > 
                {activeLead.status || 'NEW'}
              </span>
            </div>

            <div className="crm-grid-2-responsive" style={{ gap: '10px 16px', fontSize: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                <Phone size={15} color="#2563EB" />
                <strong>Phone:</strong>
                <a href={`tel:${activeLead.phone}`} style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'none' }}>
                  {activeLead.phone}
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                <MessageSquare size={15} color="#3452FF" />
                <strong>WhatsApp:</strong>
                <a
                  href={`https://wa.me/91${(activeLead.whatsapp || activeLead.phone).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#3452FF', fontWeight: 700, textDecoration: 'none' }}
                >
                  {activeLead.whatsapp || activeLead.phone}
                </a>
              </div>

              {activeLead.company && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                  <Building2 size={15} color="#64748B" />
                  <strong>Company:</strong> {activeLead.company}
                </div>
              )}

              {activeLead.city && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                  <MapPin size={15} color="#64748B" />
                  <strong>City:</strong> {activeLead.city}
                </div>
              )}

              {activeLead.estimatedValue > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                  <Tag size={15} color="#3452FF" />
                  <strong>Est. Deal Value:</strong> ₹{Number(activeLead.estimatedValue).toLocaleString('en-IN')}
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
                <Clock size={15} color="#7C3AED" />
                <strong>Mode:</strong> {(activeLead.meetingMode || 'phone call').toUpperCase()}
              </div>
            </div>

            {activeLead.requirement && (
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed #CBD5E1', fontSize: 12.5, color: '#475569' }}>
                <strong>Requirement:</strong> {activeLead.requirement}
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSaveOutcome}>
            {/* Outcome / Discussion Note Field */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>
                Follow-up Outcome & Discussion Note <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Enter discussion details (e.g., Spoke with client, client asked for demo presentation on Friday)..."
                rows={3}
                required
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1.5px solid #CBD5E1',
                  fontSize: 13,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Grid: Next Follow-up Date & Status */}
            <div className="crm-grid-2-responsive" style={{ gap: 14, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Schedule Next Follow-up (Optional)
                </label>
                <input
                  type="date"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    fontSize: 12.5,
                    boxSizing: 'border-box',
                    marginBottom: 6,
                  }}
                />
                {nextDate && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '3px 6px 3px 10px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      gap: '6px',
                    }}
                  >
                    <Clock size={14} color="#64748B" style={{ flexShrink: 0 }} />
                    <input
                      type="text"
                      placeholder="04:30"
                      value={nextTimeText}
                      onChange={(e) => setNextTimeText(e.target.value)}
                      style={{
                        border: 'none',
                        outline: 'none',
                        width: '100%',
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#0F172A',
                        background: 'transparent',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setNextAmPm(nextAmPm === 'PM' ? 'AM' : 'PM')}
                      style={{
                        padding: '3px 8px',
                        borderRadius: '4px',
                        border: 'none',
                        fontWeight: '900',
                        fontSize: '11px',
                        cursor: 'pointer',
                        flexShrink: 0,
                        background: nextAmPm === 'PM' ? '#DBEAFE' : '#EEF2FF',
                        color: nextAmPm === 'PM' ? '#1E40AF' : '#3452FF',
                      }}
                    >
                      {nextAmPm}
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  Update Lead Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    fontSize: 12.5,
                    fontWeight: 700,
                    boxSizing: 'border-box',
                    color: status === 'not_picked' ? '#D97706' : status === 'won' ? '#3452FF' : 'inherit'
                  }}
                >
                  <option value="new">NEW</option>
                  <option value="assigned">ASSIGNED</option>
                  <option value="not_connected">NOT CONNECTED (Call Not Connected)</option>
                  <option value="contacted">CONTACTED (Spoke with Client)</option>
                  <option value="interested">INTERESTED</option>
                  <option value="requirement">REQUIREMENT</option>
                  <option value="quotation">QUOTATION</option>
                  <option value="negotiation">NEGOTIATION</option>
                  <option value="won">WON (Auto-Convert Client)</option>
                  <option value="lost">LOST</option>
                </select>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="submit"
              disabled={saving}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: 'linear-gradient(135deg, #3452FF 0%, #3452FF 100%)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 800,
                cursor: saving ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                boxShadow: '0 4px 12px rgba(52, 82, 255, 0.25)',
              }}
            >
              <Send size={16} />
              {saving ? 'Saving Outcome & Notifying Admin...' : 'Save Follow-up Outcome & Notify Super Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
