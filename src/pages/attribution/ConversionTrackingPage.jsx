import { useState, useEffect } from 'react';
import {
  Target,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Eye,
  FormInput,
  Phone,
  MessageCircle,
  CalendarCheck,
  Award,
  IndianRupee,
  UserCheck,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import PaginationControls from '../../components/common/PaginationControls';
import {
  AttributionFilterBar,
  AttributionPageHeader,
  ChannelPillBadge,
  INITIAL_ATTRIBUTION_FILTERS,
  cleanFilterParams,
} from './attributionHelpers';

const TRACKED_EVENT_TYPES = [
  { name: 'page_view', label: 'Page View', origin: 'Web / SPA Route', accent: '#0284C7', bg: '#EFF6FF', icon: <Eye size={15} /> },
  { name: 'form_start', label: 'Form Start', origin: 'Form Interaction', accent: '#2440EB', bg: '#F0FDFA', icon: <FormInput size={15} /> },
  { name: 'click_phone', label: 'Phone Click', origin: 'tel: Link Click', accent: '#4F46E5', bg: '#EEF2FF', icon: <Phone size={15} /> },
  { name: 'click_whatsapp', label: 'WhatsApp Click', origin: 'WhatsApp Link', accent: '#3452FF', bg: '#EEF2FF', icon: <MessageCircle size={15} /> },
  { name: 'generate_lead', label: 'Generate Lead', origin: 'Server Confirmed', accent: '#2440EB', bg: '#EEF2FF', icon: <Target size={15} /> },
  { name: 'appointment_booked', label: 'Appointment Booked', origin: 'CRM Appointment', accent: '#D97706', bg: '#FFFBEB', icon: <CalendarCheck size={15} /> },
  { name: 'qualify_lead', label: 'Qualify Lead', origin: '5-Point Rubric', accent: '#2440EB', bg: '#F0FDFA', icon: <UserCheck size={15} /> },
  { name: 'close_convert_lead', label: 'Close & Convert', origin: 'Deal / Lead Won', accent: '#3452FF', bg: '#EEF2FF', icon: <Award size={15} /> },
  { name: 'payment_received', label: 'Payment Received', origin: 'Finance Verified', accent: '#1D35C7', bg: '#EEF2FF', icon: <IndianRupee size={15} /> },
];

export default function ConversionTrackingPage() {
  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS, page: 1 });
  const [data, setData] = useState({ summaryByEvent: [], items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const loadEvents = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getEvents(cleanFilterParams(active));
      setData(res?.data || { summaryByEvent: [], items: [], total: 0, totalPages: 1 });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load conversion event stream.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const summaryMap = new Map((data.summaryByEvent || []).map((s) => [s.eventName, s]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="EVENT STREAM & DEDUP"
        title="Conversion & Event Tracking Stream"
        subtitle="Audit all 9 consented web & server-confirmed CRM conversion events with GA4 Measurement Protocol & Meta CAPI sync."
      />

      <div
        style={{
          padding: '10px 14px',
          borderRadius: 12,
          background: '#EEF2FF',
          border: '1px solid #C7D2FE',
          color: '#1D35C7',
          fontSize: 12.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <ShieldCheck size={16} />
        <span>
          Strict Rule: <code>generate_lead</code> fires ONLY after backend CRM lead confirmation (never on raw button click), using unique <code>eventId</code> deduplication and zero PII.
        </span>
      </div>

      {/* Balanced 3x3 Responsive Grid for all 9 Tracked Conversion Events */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 14,
        }}
      >
        {TRACKED_EVENT_TYPES.map((ev) => {
          const stats = summaryMap.get(ev.name) || { count: 0, ga4Sent: 0, capiSent: 0 };
          return (
            <div
              key={ev.name}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: ev.bg,
                      color: ev.accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {ev.icon}
                  </span>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>{ev.label}</div>
                    <div style={{ fontSize: 11, color: '#64748B' }}>{ev.origin}</div>
                  </div>
                </div>
                <code
                  style={{
                    fontSize: 10.5,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 6,
                    padding: '2px 6px',
                    color: '#475569',
                  }}
                >
                  {ev.name}
                </code>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 2 }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>
                  {stats.count}
                </span>
                <div style={{ display: 'flex', gap: 6, fontSize: 11, fontWeight: 700 }}>
                  <span style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '2px 7px', borderRadius: 999 }}>
                    GA4: {stats.ga4Sent}
                  </span>
                  <span style={{ background: '#EEF2FF', color: '#2440EB', padding: '2px 7px', borderRadius: 999 }}>
                    CAPI: {stats.capiSent}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        showExtended={false}
        onApply={(f) => loadEvents({ ...f, page: 1 })}
        onReset={(f) => loadEvents({ ...f, page: 1 })}
        extraControls={
          <select
            className="form-select"
            style={{ width: 200, padding: '5px 10px', fontSize: 12.5 }}
            value={filters.status || ''}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All 9 Event Types</option>
            {TRACKED_EVENT_TYPES.map((ev) => (
              <option key={ev.name} value={ev.name}>
                {ev.label} ({ev.name})
              </option>
            ))}
          </select>
        }
      />

      {/* Events Audit Log Table */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
          <CheckCircle2 size={16} color="#3452FF" />
          <span>Event Dispatch Audit Log ({data.total || 0})</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
            Loading event logs...
          </div>
        ) : (data.items || []).length === 0 ? (
          <div style={{ padding: 36, textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: 12, fontSize: 13 }}>
            No conversion events recorded inside this window yet. Web SDK events (`sdk.js`) or CRM lifecycle updates (`Qualify`, `Appointment`, `Won`, `Payment`) will log here automatically.
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <div className="table-responsive">
                <table className="table" style={{ minWidth: 920 }}>
                <thead>
                  <tr>
                    <th>Event Name</th>
                    <th>Deduplication Event ID</th>
                    <th>Origin</th>
                    <th>CRM Lead ID</th>
                    <th>Channel / Source</th>
                    <th>GA4 MP</th>
                    <th>Meta CAPI</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((row, idx) => (
                    <tr key={row._id || row.eventId || idx}>
                      <td>
                        <span className="badge badge-assigned" style={{ fontFamily: 'monospace' }}>
                          {row.eventName}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: 11.5 }}>{row.eventId}</td>
                      <td>{row.eventOrigin}</td>
                      <td><strong>{row.crmLeadId || '—'}</strong></td>
                      <td>
                        <ChannelPillBadge channel={row.canonicalChannel} />
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                          {row.campaign || row.source || '—'}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${row.ga4Status === 'sent' ? 'badge-won' : 'badge-followup'}`}>
                          {row.ga4Status || 'pending'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${row.capiStatus === 'sent' ? 'badge-won' : 'badge-followup'}`}>
                          {row.capiStatus || 'pending'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                        <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {new Date(row.eventTimestamp).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            </div>
            <PaginationControls
              page={data.page || filters.page}
              totalPages={data.totalPages || 1}
              onPageChange={(nextP) => {
                const updated = { ...filters, page: nextP };
                setFilters(updated);
                loadEvents(updated);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
