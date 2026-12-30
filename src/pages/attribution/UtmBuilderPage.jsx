import { useState, useMemo } from 'react';
import { Copy, Link2, CheckCircle2, AlertTriangle, BookmarkPlus, ShieldCheck, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { AttributionPageHeader, CHANNEL_OPTIONS } from './attributionHelpers';

const QUICK_CHIPS = [
  { key: 'facebook_ads', label: 'Facebook Ads' },
  { key: 'instagram_ads', label: 'Instagram Ads' },
  { key: 'google_ads', label: 'Google Ads' },
  { key: 'whatsapp_campaign', label: 'WhatsApp' },
  { key: 'email_newsletter', label: 'Email' },
  { key: 'influencer', label: 'Influencer' },
  { key: 'offline_qr', label: 'Offline / QR' },
];

export default function UtmBuilderPage() {
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState('facebook_ads');
  const [form, setForm] = useState({
    websiteUrl: 'https://www.hiverift.com/',
    source: 'fb',
    medium: 'paid_social',
    campaignName: '',
    campaignContent: '',
    campaignTerm: '',
    campaignId: '',
    serviceCategory: '',
    notes: '',
  });
  const [serverResult, setServerResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChannelSelect = (channelKey) => {
    setSelectedChannel(channelKey);
    const ch = CHANNEL_OPTIONS.find((c) => c.value === channelKey);
    if (!ch) return;
    setForm((prev) => ({
      ...prev,
      source: ch.source,
      medium: ch.medium,
    }));
  };

  // Real-time client preview while typing (server validation runs on Validate/Save)
  const livePreview = useMemo(() => {
    try {
      const raw = form.websiteUrl.trim() || 'https://www.hiverift.com/';
      const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      const hash = u.hash || '';
      u.hash = '';
      const norm = (v) =>
        v
          ? v
              .trim()
              .toLowerCase()
              .replace(/\s+/g, '_')
              .replace(/[^a-z0-9._\-/{}]/g, '')
          : '';
      const s = norm(form.source);
      const m = norm(form.medium);
      const c = norm(form.campaignName);
      const ct = norm(form.campaignContent);
      const tm = norm(form.campaignTerm);
      const id = form.campaignId.trim();
      if (s) u.searchParams.set('utm_source', s);
      if (m) u.searchParams.set('utm_medium', m);
      if (c) u.searchParams.set('utm_campaign', c);
      if (ct) u.searchParams.set('utm_content', ct);
      if (tm) u.searchParams.set('utm_term', tm);
      if (id) u.searchParams.set('utm_id', id);

      const hasPii = [form.source, form.medium, form.campaignName, form.campaignContent, form.campaignTerm].some(
        (v) => v && (v.includes('@') || /\d{10}/.test(v.replace(/\D/g, ''))),
      );
      return {
        validUrl: true,
        url: `${u.toString()}${hash}`,
        params: { s, m, c, ct, tm, id, hash },
        hasPii,
      };
    } catch {
      return { validUrl: false, url: '', params: {}, hasPii: false };
    }
  }, [form]);

  const handleBuild = async (saveToRegistry) => {
    if (!form.websiteUrl || !form.campaignName) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Required Fields',
        text: 'Website URL and Campaign Name are required.',
      });
      return;
    }
    try {
      setLoading(true);
      const res = await attributionAPI.buildUtmUrl({
        websiteUrl: form.websiteUrl.trim(),
        source: form.source.trim(),
        medium: form.medium.trim(),
        campaignName: form.campaignName.trim(),
        campaignContent: form.campaignContent.trim() || undefined,
        campaignTerm: form.campaignTerm.trim() || undefined,
        campaignId: form.campaignId.trim() || undefined,
        serviceCategory: form.serviceCategory.trim() || undefined,
        notes: form.notes.trim() || undefined,
        saveToRegistry,
      });
      const payload = res.data?.data;
      setServerResult(payload);
      if (saveToRegistry) {
        Swal.fire({
          icon: 'success',
          title: 'Saved to UTM Registry',
          text: 'Tracking URL validated, normalized, and saved cleanly.',
        });
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Failed',
        text: err.response?.data?.message || 'Unable to generate tracking URL.',
      });
    } finally {
      setLoading(false);
    }
  };

  const displayUrl = serverResult?.trackingUrl || livePreview.url;

  const copyTrackingUrl = async () => {
    if (!displayUrl) return;
    await navigator.clipboard.writeText(displayUrl);
    Swal.fire({
      icon: 'success',
      title: 'URL Copied to Clipboard',
      timer: 1200,
      showConfirmButton: false,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="TRACKING LINK GENERATOR"
        title="UTM URL Builder & Validator"
        subtitle="Generate standardized tracking URLs preserving existing query params, paths & URL fragments with zero PII."
        actions={
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => navigate('/attribution/utm-registry')}
            style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
          >
            <ExternalLink size={14} /> View UTM Registry
          </button>
        }
      />

      <div className="grid-2" style={{ gap: 18, alignItems: 'start' }}>
        {/* Left: Form Builder */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 16,
            padding: 22,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#0F172A' }}>
              Campaign Link Parameters
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748B' }}>
              Pick a quick channel preset or customize standardized lowercase UTM tokens
            </p>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {QUICK_CHIPS.map((chip) => {
              const active = selectedChannel === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => handleChannelSelect(chip.key)}
                  style={{
                    border: `1px solid ${active ? '#3452FF' : '#E2E8F0'}`,
                    background: active ? '#EEF2FF' : '#F8FAFC',
                    color: active ? '#2440EB' : '#475569',
                    padding: '5px 11px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">All Marketing Channel Presets</label>
            <select
              className="form-select"
              value={selectedChannel}
              onChange={(e) => handleChannelSelect(e.target.value)}
            >
              {CHANNEL_OPTIONS.filter((c) => c.value !== 'google_organic_search').map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label} ({c.source} / {c.medium})
                </option>
              ))}
            </select>
            <span style={{ fontSize: 11.5, color: '#64748B' }}>
              Do not manually UTM-tag organic Google Search or internal links.
            </span>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label required">Destination Website URL</label>
            <input
              className="form-input"
              placeholder="https://www.hiverift.com/services/web-development?ref=hero#quote"
              value={form.websiteUrl}
              onChange={(e) => {
                setServerResult(null);
                setForm({ ...form, websiteUrl: e.target.value });
              }}
            />
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label required">utm_source</label>
              <input
                className="form-input"
                value={form.source}
                onChange={(e) => {
                  setServerResult(null);
                  setForm({ ...form, source: e.target.value });
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label required">utm_medium</label>
              <input
                className="form-input"
                value={form.medium}
                onChange={(e) => {
                  setServerResult(null);
                  setForm({ ...form, medium: e.target.value });
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label required">utm_campaign (Normalized Lowercase)</label>
            <input
              className="form-input"
              placeholder="e.g. hr_ecommerce_leadgen_q4_2026"
              value={form.campaignName}
              onChange={(e) => {
                setServerResult(null);
                setForm({ ...form, campaignName: e.target.value });
              }}
            />
          </div>

          <div className="grid-3" style={{ gap: 10 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">utm_content</label>
              <input
                className="form-input"
                placeholder="carousel_v1"
                value={form.campaignContent}
                onChange={(e) => {
                  setServerResult(null);
                  setForm({ ...form, campaignContent: e.target.value });
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">utm_term</label>
              <input
                className="form-input"
                placeholder="crm_software"
                value={form.campaignTerm}
                onChange={(e) => {
                  setServerResult(null);
                  setForm({ ...form, campaignTerm: e.target.value });
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">utm_id</label>
              <input
                className="form-input"
                placeholder="cmp_120256"
                value={form.campaignId}
                onChange={(e) => {
                  setServerResult(null);
                  setForm({ ...form, campaignId: e.target.value });
                }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Service Category & Notes</label>
            <input
              className="form-input"
              placeholder="Service category (e.g. custom_crm, ecommerce)"
              value={form.serviceCategory}
              onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleBuild(false)}
              disabled={loading}
            >
              <Link2 size={15} /> Server Validate
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleBuild(true)}
              disabled={loading}
            >
              <BookmarkPlus size={15} /> Generate & Save to UTM Registry
            </button>
          </div>
        </div>

        {/* Right: Real-Time Preview & Compliance Checks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: 22,
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#0F172A' }}>
                Live Tracking URL Preview
              </h3>
              <span
                style={{
                  background: livePreview.hasPii ? '#FEF2F2' : livePreview.validUrl ? '#EEF2FF' : '#FFFBEB',
                  color: livePreview.hasPii ? '#B91C1C' : livePreview.validUrl ? '#2440EB' : '#B45309',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                {livePreview.hasPii
                  ? 'PII Detected!'
                  : serverResult
                  ? 'Server Validated'
                  : livePreview.validUrl
                  ? 'Live Format Ready'
                  : 'Check URL'}
              </span>
            </div>

            <div
              style={{
                padding: 14,
                background: '#07090F',
                border: '1px solid #1D35C7',
                borderRadius: 10,
                wordBreak: 'break-all',
                fontFamily: 'monospace',
                fontSize: 12.5,
                color: '#C7D2FE',
                minHeight: 72,
              }}
            >
              {displayUrl || 'Enter a valid http(s) URL on the left to preview tracking output...'}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={copyTrackingUrl}
                disabled={!displayUrl || livePreview.hasPii}
              >
                <Copy size={14} /> Copy Full Tracking URL
              </button>
              {serverResult?.savedCampaign && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    color: '#3452FF',
                    fontSize: 12.5,
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={15} />
                  Saved: {serverResult.savedCampaign.campaign?.campaignCode}
                </span>
              )}
            </div>

            {serverResult?.warnings?.length > 0 && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#FFFBEB',
                  border: '1px solid #FDE68A',
                  color: '#92400E',
                  fontSize: 12.5,
                  display: 'flex',
                  gap: 8,
                }}
              >
                <AlertTriangle size={16} />
                <div>{serverResult.warnings.join(' ')}</div>
              </div>
            )}

            {/* Parameter Breakdown Grid */}
            <div style={{ background: '#F8FAFC', borderRadius: 12, padding: 14, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={15} color="#3452FF" /> Parameter Breakdown & Safety Checks
              </div>
              <div className="crm-grid-2-responsive" style={{ gap: 8, fontSize: 12 }}>
                <div><span style={{ color: '#64748B' }}>utm_source:</span> <strong>{livePreview.params.s || '—'}</strong></div>
                <div><span style={{ color: '#64748B' }}>utm_medium:</span> <strong>{livePreview.params.m || '—'}</strong></div>
                <div><span style={{ color: '#64748B' }}>utm_campaign:</span> <strong>{livePreview.params.c || '—'}</strong></div>
                <div><span style={{ color: '#64748B' }}>utm_content:</span> <strong>{livePreview.params.ct || '—'}</strong></div>
                <div><span style={{ color: '#64748B' }}>utm_term:</span> <strong>{livePreview.params.tm || '—'}</strong></div>
                <div><span style={{ color: '#64748B' }}>utm_id:</span> <strong>{livePreview.params.id || '—'}</strong></div>
                {livePreview.params.hash && (
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: '#64748B' }}>Preserved Fragment:</span>{' '}
                    <strong>{livePreview.params.hash}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
