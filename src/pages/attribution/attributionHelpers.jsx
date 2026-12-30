import { useMemo, useState } from 'react';
import {
  Filter,
  RotateCcw,
  Search,
  Share2,
  Globe,
  MessageCircle,
  Mail,
  QrCode,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const PRESET_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'this_year', label: 'This Year' },
  { value: 'custom', label: 'Custom Date Range' },
];

export const CHANNEL_OPTIONS = [
  { value: 'facebook_ads', label: 'Facebook Ads', source: 'fb', medium: 'paid_social' },
  { value: 'instagram_ads', label: 'Instagram Ads', source: 'ig', medium: 'paid_social' },
  { value: 'meta_ads', label: 'Meta Ads (Combined)', source: 'meta', medium: 'paid_social' },
  { value: 'google_ads', label: 'Google Ads', source: 'google', medium: 'cpc' },
  { value: 'google_organic_search', label: 'Google Organic Search', source: 'google', medium: 'organic' },
  { value: 'google_business_profile', label: 'Google Business Profile', source: 'google', medium: 'organic' },
  { value: 'youtube_organic', label: 'YouTube Organic', source: 'youtube', medium: 'organic_video' },
  { value: 'facebook_organic', label: 'Facebook Organic', source: 'facebook', medium: 'social' },
  { value: 'instagram_organic', label: 'Instagram Organic', source: 'instagram', medium: 'social' },
  { value: 'linkedin_organic', label: 'LinkedIn Organic', source: 'linkedin', medium: 'social' },
  { value: 'whatsapp_campaign', label: 'WhatsApp Campaign', source: 'whatsapp', medium: 'messaging' },
  { value: 'email_newsletter', label: 'Email Newsletter', source: 'newsletter', medium: 'email' },
  { value: 'influencer', label: 'Influencer', source: 'influencer', medium: 'influencer' },
  { value: 'referral', label: 'Third-party Referral', source: 'referral', medium: 'referral' },
  { value: 'offline_qr', label: 'Offline / QR', source: 'qr_code', medium: 'offline' },
  { value: 'direct_unknown', label: 'Direct / Unknown', source: 'direct', medium: '(none)' },
];

export const ORIGIN_OPTIONS = [
  { value: 'website_form', label: 'Website Form' },
  { value: 'meta_instant_form', label: 'Meta Instant Form' },
  { value: 'google_ads_lead_form', label: 'Google Ads Lead Form' },
  { value: 'google_sheets_import', label: 'Google Sheets Sync' },
  { value: 'telecalling', label: 'Telecalling' },
  { value: 'csv_import', label: 'CSV Import' },
  { value: 'manual', label: 'Manual CRM Entry' },
];

export const LEAD_STATUS_OPTIONS = [
  'new',
  'assigned',
  'not_connected',
  'contacted',
  'interested',
  'requirement',
  'quotation',
  'negotiation',
  'won',
  'lost',
];

export const CAMPAIGN_STATUS_OPTIONS = [
  'draft',
  'pending_approval',
  'approved',
  'active',
  'paused',
  'completed',
  'retired',
];

export const CHART_COLORS = [
  '#3452FF',
  '#0284C7',
  '#2440EB',
  '#D97706',
  '#4F46E5',
  '#3452FF',
  '#64748B',
  '#2440EB',
];

export function formatCurrency(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 'N/A';
  }
  return `₹${Number(value).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;
}

export function formatMetric(value, suffix = '') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return 'N/A';
  }
  return `${Number(value).toLocaleString('en-IN')}${suffix}`;
}

export function formatChannelName(key) {
  if (!key) return 'Direct / Unknown';
  const hit = CHANNEL_OPTIONS.find((c) => c.value === key);
  if (hit) return hit.label;
  return String(key)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

export function cleanFilterParams(filters) {
  return Object.fromEntries(
    Object.entries(filters || {}).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined,
    ),
  );
}

export function downloadBlobCsv(blobData, filename) {
  const blob = new Blob([blobData], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function ChannelPillBadge({ channel, label }) {
  const raw = String(channel || label || 'direct_unknown').toLowerCase();
  const display = label || formatChannelName(channel);

  let style = { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' };
  let icon = <Globe size={12} />;

  if (raw.includes('facebook') || raw === 'meta_ads' || raw === 'meta') {
    style = { bg: '#ECFEFF', color: '#0E7490', border: '#A5F3FC' };
    icon = <Share2 size={12} />;
  } else if (raw.includes('instagram')) {
    style = { bg: '#FFF1F2', color: '#BE123C', border: '#FECDD3' };
    icon = <Share2 size={12} />;
  } else if (raw.includes('google_ads')) {
    style = { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' };
    icon = <Search size={12} />;
  } else if (raw.includes('google') || raw.includes('youtube') || raw.includes('whatsapp')) {
    style = { bg: '#EEF2FF', color: '#2440EB', border: '#C7D2FE' };
    icon = raw.includes('whatsapp') ? <MessageCircle size={12} /> : <Globe size={12} />;
  } else if (raw.includes('email') || raw.includes('newsletter')) {
    style = { bg: '#EEF2FF', color: '#4338CA', border: '#C7D2FE' };
    icon = <Mail size={12} />;
  } else if (raw.includes('offline') || raw.includes('qr')) {
    style = { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' };
    icon = <QrCode size={12} />;
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '3px 10px',
        borderRadius: 999,
        fontSize: 11.5,
        fontWeight: 700,
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {icon}
      <span>{display}</span>
    </span>
  );
}

export function OriginPillBadge({ origin }) {
  const raw = String(origin || 'manual').toLowerCase();
  const label = raw.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  const palette =
    raw === 'website_form'
      ? { bg: '#EEF2FF', color: '#2440EB', border: '#C7D2FE' }
      : raw === 'meta_instant_form'
      ? { bg: '#ECFEFF', color: '#0E7490', border: '#A5F3FC' }
      : raw === 'google_ads_lead_form'
      ? { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' }
      : raw === 'google_sheets_import'
      ? { bg: '#F5F7FF', color: '#2440EB', border: '#C7D2FE' }
      : raw === 'telecalling'
      ? { bg: '#FFFBEB', color: '#B45309', border: '#FDE68A' }
      : { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 9px',
        borderRadius: 999,
        fontSize: 11.5,
        fontWeight: 700,
        background: palette.bg,
        color: palette.color,
        border: `1px solid ${palette.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
}

export function AttributionPageHeader({
  badge = 'TRAFFIC & ATTRIBUTION',
  title,
  subtitle,
  actions = null,
}) {
  return (
    <div
      className="dashboard-hero-banner"
      style={{
        marginBottom: 0,
        padding: '20px 26px',
        borderRadius: 18,
      }}
    >
      <div style={{ position: 'relative', zIndex: 2, maxWidth: 760 }}>
        <span className="hero-badge-pill" style={{ marginBottom: 8 }}>
          <span className="hero-live-dot" />
          <span>{badge}</span>
        </span>
        <h1
          className="hero-title"
          style={{ fontSize: 22, margin: '2px 0 4px', letterSpacing: '-0.02em' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="hero-subtitle" style={{ margin: 0, fontSize: 13, opacity: 0.9 }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

export function AttributionKpiCard({
  title,
  value,
  subtitle,
  accent = '#3452FF',
  icon = null,
  iconBg = '#EEF2FF',
}) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '16px 18px',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#475569',
          }}
        >
          {title}
        </span>
        {icon && (
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: iconBg,
              color: accent,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {icon}
          </span>
        )}
      </div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: value === 'N/A' ? '#94A3B8' : '#0F172A',
          lineHeight: 1.15,
        }}
      >
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: 11.5, color: '#64748B', lineHeight: 1.35 }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}

export const INITIAL_ATTRIBUTION_FILTERS = {
  preset: 'last_30_days',
  startDate: '',
  endDate: '',
  channel: '',
  source: '',
  medium: '',
  campaign: '',
  originType: '',
  serviceCategory: '',
  status: '',
};

export function AttributionFilterBar({
  filters,
  setFilters,
  onApply,
  onReset,
  showExtended = true,
  extraControls = null,
  collapsible = false,
  defaultCollapsed = false,
}) {
  const [expanded, setExpanded] = useState(!defaultCollapsed);

  const activeCount = useMemo(
    () =>
      Object.entries(filters).filter(
        ([k, v]) => !['preset', 'startDate', 'endDate'].includes(k) && v,
      ).length,
    [filters],
  );

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '14px 18px',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13, color: '#0F172A' }}>
            <Filter size={15} color="#3452FF" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span
                style={{
                  background: '#EEF2FF',
                  color: '#2440EB',
                  border: '1px solid #C7D2FE',
                  borderRadius: 999,
                  padding: '1px 8px',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {activeCount} active
              </span>
            )}
          </div>
          {collapsible && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              style={{
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                borderRadius: 8,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <SlidersHorizontal size={12} />
              {expanded ? 'Hide Filter Controls' : 'Show All Filters'}
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {extraControls}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const reset = { ...INITIAL_ATTRIBUTION_FILTERS };
              setFilters(reset);
              if (onReset) onReset(reset);
            }}
          >
            <RotateCcw size={13} /> Reset
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onApply && onApply(filters)}
          >
            Apply Filters
          </button>
        </div>
      </div>

      {expanded && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
            gap: 10,
            alignItems: 'end',
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid #F1F5F9',
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Date Range Preset</label>
            <select
              className="form-select"
              value={filters.preset || 'last_30_days'}
              onChange={(e) => setFilters({ ...filters, preset: e.target.value })}
            >
              {PRESET_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {filters.preset === 'custom' && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Start Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.startDate || ''}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">End Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.endDate || ''}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Marketing Channel</label>
            <select
              className="form-select"
              value={filters.channel || ''}
              onChange={(e) => setFilters({ ...filters, channel: e.target.value })}
            >
              <option value="">All 15 Channels</option>
              {CHANNEL_OPTIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Lead Origin</label>
            <select
              className="form-select"
              value={filters.originType || ''}
              onChange={(e) => setFilters({ ...filters, originType: e.target.value })}
            >
              <option value="">All Origins</option>
              {ORIGIN_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {showExtended && (
            <>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Source</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. fb, google, direct"
                  value={filters.source || ''}
                  onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Medium</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. cpc, paid_social"
                  value={filters.medium || ''}
                  onChange={(e) => setFilters({ ...filters, medium: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Campaign</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Campaign search..."
                  value={filters.campaign || ''}
                  onChange={(e) => setFilters({ ...filters, campaign: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Service Category</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. ecommerce, crm"
                  value={filters.serviceCategory || ''}
                  onChange={(e) => setFilters({ ...filters, serviceCategory: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Lead Status</label>
                <select
                  className="form-select"
                  value={filters.status || ''}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">All Statuses</option>
                  {LEAD_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
