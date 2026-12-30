import { useState, useEffect } from 'react';
import {
  RefreshCw,
  Copy,
  Save,
  Code2,
  CheckCircle2,
  Lock,
  BarChart3,
  Globe,
  Search,
  Share2,
  ShieldCheck,
  Database,
  Layers,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { AttributionPageHeader } from './attributionHelpers';

const PROVIDER_META = [
  {
    key: 'ga4',
    title: 'Google Analytics 4 (MP & Data API)',
    desc: 'Sync real sessions, users & engaged sessions via GA4 Data API and forward server-confirmed conversions.',
    syncable: true,
    accent: '#D97706',
    bg: '#FFFBEB',
    icon: <BarChart3 size={16} />,
    fields: ['measurementId', 'propertyId', 'apiSecret', 'accessToken'],
  },
  {
    key: 'gtm',
    title: 'Google Tag Manager (Web & Staging)',
    desc: 'Manage production & staging GTM container IDs and verified dataLayer event taxonomy.',
    syncable: false,
    accent: '#0284C7',
    bg: '#EFF6FF',
    icon: <Layers size={16} />,
    fields: ['containerId', 'stagingContainerId'],
  },
  {
    key: 'gsc',
    title: 'Google Search Console (SEO Property)',
    desc: 'Sync organic Search clicks, impressions, CTR & position (kept strictly isolated from GA4 sessions).',
    syncable: true,
    accent: '#3452FF',
    bg: '#EEF2FF',
    icon: <Globe size={16} />,
    fields: ['siteUrl', 'accessToken'],
  },
  {
    key: 'google_ads',
    title: 'Google Ads Auto-Tagging (gclid / gbraid)',
    desc: 'Configure Customer ID & preserve auto-tagging click IDs plus native Google Lead Form webhook attribution.',
    syncable: false,
    accent: '#1D4ED8',
    bg: '#EFF6FF',
    icon: <Search size={16} />,
    fields: ['customerId', 'accessToken'],
  },
  {
    key: 'meta_capi',
    title: 'Meta Dataset / Pixel & Conversions API',
    desc: 'Deduplicated server-side CAPI events (matching browser event_id) gated strictly by user consent + Ad Insights.',
    syncable: true,
    accent: '#0E7490',
    bg: '#ECFEFF',
    icon: <Share2 size={16} />,
    fields: ['datasetId', 'adAccountId', 'testEventCode', 'accessToken'],
  },
  {
    key: 'looker_studio',
    title: 'Looker Studio Connected BI Feeds',
    desc: 'Pre-aggregated Executive, Acquisition, Paid Media, SEO & Sales Funnel JSON/CSV connectors.',
    syncable: false,
    accent: '#4F46E5',
    bg: '#EEF2FF',
    icon: <Database size={16} />,
    fields: [],
  },
  {
    key: 'privacy',
    title: 'Privacy, Consent Mode v2 & Lookback',
    desc: 'Enforce 90-day attribution window (7-365d), zero fingerprinting, PII stripping & Consent Mode signals.',
    syncable: false,
    accent: '#2440EB',
    bg: '#EEF2FF',
    icon: <ShieldCheck size={16} />,
    fields: ['attributionWindowDays'],
  },
];

const FIELD_LABELS = {
  measurementId: 'GA4 Measurement ID (G-XXXXXXXXXX)',
  propertyId: 'GA4 Numeric Property ID',
  apiSecret: 'Measurement Protocol API Secret (AES-256 Encrypted)',
  accessToken: 'OAuth / System Access Token (AES-256 Encrypted)',
  containerId: 'Production GTM Container (GTM-XXXXXXX)',
  stagingContainerId: 'Staging GTM Container (GTM-YYYYYYY)',
  siteUrl: 'Search Console Property URL (e.g. https://www.hiverift.com/)',
  customerId: 'Google Ads Customer ID (e.g. 123-456-7890)',
  datasetId: 'Meta Dataset / Pixel ID',
  adAccountId: 'Meta Ad Account ID (act_...)',
  testEventCode: 'Meta CAPI Test Event Code (e.g. TEST12345)',
  attributionWindowDays: 'Attribution Lookback Window (Days)',
};

const FORM_SNIPPET = `// Wrap website lead form submission with attribution + server-only dataLayer push:
const payload = window.HiveRiftAttribution.enrichLeadPayload(formValues);
const res = await fetch('YOUR_CRM_API/api/v1/leads/public-webhook', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});
const result = await res.json();
if (res.ok && result?.data?.leadId) {
  window.HiveRiftAttribution.trackLeadSuccess({
    crmLeadId: result.data.leadId,
    serviceCategory: payload.serviceCategory || 'general',
    formType: payload.formType || 'quote',
  });
}`;

export default function IntegrationSettingsPage() {
  const { user } = useAuth();
  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );

  const [configs, setConfigs] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [sdkPreview, setSdkPreview] = useState(null);
  const [sdkTab, setSdkTab] = useState('tag');
  const [marketingEditMode, setMarketingEditMode] = useState('admin_only');
  const [allowedMarketingUserIds, setAllowedMarketingUserIds] = useState([]);
  const [marketingEmployees, setMarketingEmployees] = useState([]);
  const [canEditIntegrations, setCanEditIntegrations] = useState(isAdmin);
  const [savingAccess, setSavingAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncingKey, setSyncingKey] = useState('');
  const [savingKey, setSavingKey] = useState('');

  const loadAll = async () => {
    try {
      setLoading(true);
      const [cfgRes, sdkRes] = await Promise.all([
        attributionAPI.getIntegrations(),
        attributionAPI.getSdkPreview(),
      ]);
      const cfgData = cfgRes.data?.data || {};
      const providers = cfgData.providers || [];
      setConfigs(providers);
      setMarketingEditMode(cfgData.marketingEditMode || 'admin_only');
      setAllowedMarketingUserIds(cfgData.allowedMarketingUserIds || []);
      setMarketingEmployees(cfgData.marketingEmployees || []);
      setCanEditIntegrations(
        typeof cfgData.canEditIntegrations === 'boolean' ? cfgData.canEditIntegrations : isAdmin,
      );
      const initial = {};
      for (const p of providers) {
        initial[p.provider] = {
          measurementId: p.measurementId || '',
          propertyId: p.propertyId || '',
          containerId: p.containerId || '',
          stagingContainerId: p.stagingContainerId || '',
          datasetId: p.datasetId || '',
          adAccountId: p.adAccountId || '',
          siteUrl: p.siteUrl || '',
          customerId: p.customerId || '',
          testEventCode: p.testEventCode || '',
          attributionWindowDays: p.attributionWindowDays || 90,
          accessToken: '',
          apiSecret: '',
        };
      }
      setDrafts(initial);
      setSdkPreview(sdkRes.data?.data || null);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load integration settings.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveProvider = async (providerKey) => {
    try {
      setSavingKey(providerKey);
      const d = drafts[providerKey] || {};
      const payload = { ...d };
      if (payload.attributionWindowDays) {
        payload.attributionWindowDays = Number(payload.attributionWindowDays);
      }
      if (!payload.accessToken) delete payload.accessToken;
      if (!payload.apiSecret) delete payload.apiSecret;

      await attributionAPI.updateIntegration(providerKey, payload);
      Swal.fire({
        icon: 'success',
        title: `${providerKey.toUpperCase()} Saved`,
        timer: 1300,
        showConfirmButton: false,
      });
      await loadAll();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Could not update integration config.',
      });
    } finally {
      setSavingKey('');
    }
  };

  const handleSync = async (providerKey) => {
    try {
      setSyncingKey(providerKey);
      const res = await attributionAPI.syncIntegration(providerKey);
      const r = res.data?.data;
      Swal.fire({
        icon: r?.synced ? 'success' : 'info',
        title: r?.synced ? 'Sync Complete' : 'Pending Connection',
        text: r?.message || `Synced ${r?.rowsSynced || 0} daily rows.`,
      });
      await loadAll();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Sync Error',
        text: err.response?.data?.message || 'Unable to sync external metrics.',
      });
    } finally {
      setSyncingKey('');
    }
  };

  const persistPolicy = async (nextMode, nextUserIds, toastText) => {
    if (!isAdmin) return;
    try {
      setSavingAccess(true);
      setMarketingEditMode(nextMode);
      setAllowedMarketingUserIds(nextUserIds);
      await attributionAPI.updateIntegration('privacy', {
        configurationMetadata: {
          marketingEditMode: nextMode,
          allowedMarketingUserIds: nextUserIds,
        },
      });
      if (toastText) {
        Swal.fire({
          icon: 'success',
          title: 'Access Policy Updated',
          text: toastText,
          timer: 1800,
          showConfirmButton: false,
        });
      }
      await loadAll();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.response?.data?.message || 'Unable to update marketing integration access policy.',
      });
    } finally {
      setSavingAccess(false);
    }
  };

  const handleSaveMarketingAccess = async (selectedVal) => {
    if (!isAdmin) return;
    if (selectedVal.startsWith('user:')) {
      const empId = selectedVal.slice(5);
      const emp = marketingEmployees.find((e) => e._id === empId);
      await persistPolicy(
        'specific_employees',
        [empId],
        `Only ${emp?.name || 'selected employee'} (+ Admin) can now edit & sync integrations`,
      );
      return;
    }

    const nextIds =
      selectedVal === 'specific_employees' ? allowedMarketingUserIds : allowedMarketingUserIds;
    const modeLabel =
      selectedVal === 'marketing_team'
        ? 'All Marketing Employees can now edit & sync integrations'
        : selectedVal === 'department_head'
        ? 'Only Marketing Department Heads + Admin can edit'
        : selectedVal === 'specific_employees'
        ? nextIds.length > 0
          ? `Restricted to ${nextIds.length} selected Marketing employee(s)`
          : 'Select Marketing employee(s) below to grant access'
        : 'Locked to Admin / Super Admin only';
    await persistPolicy(selectedVal, nextIds, modeLabel);
  };

  const handleToggleEmployeeAccess = async (emp) => {
    if (!isAdmin || savingAccess) return;
    const exists = allowedMarketingUserIds.includes(emp._id);
    const nextIds = exists
      ? allowedMarketingUserIds.filter((id) => id !== emp._id)
      : [...allowedMarketingUserIds, emp._id];
    await persistPolicy(
      'specific_employees',
      nextIds,
      exists
        ? `Removed integration edit access from ${emp.name}`
        : `Granted integration edit & sync access to ${emp.name}`,
    );
  };

  const dropdownPolicyValue =
    marketingEditMode === 'specific_employees' &&
    allowedMarketingUserIds.length === 1 &&
    marketingEmployees.some((e) => e._id === allowedMarketingUserIds[0])
      ? `user:${allowedMarketingUserIds[0]}`
      : marketingEditMode;

  const copyText = async (txt, label) => {
    await navigator.clipboard.writeText(txt || '');
    Swal.fire({
      icon: 'success',
      title: `${label} Copied`,
      timer: 1100,
      showConfirmButton: false,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="SDK & EXTERNAL CONNECTORS"
        title="Tracking Integrations, Website SDK & Privacy"
        subtitle="Connect GA4, GTM, Google Search Console, Google Ads, Meta CAPI & deploy HiveRift's consent-aware script on www.hiverift.com."
      />

      {isAdmin ? (
        <div
          style={{
            padding: '14px 18px',
            borderRadius: 14,
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderLeft: '4px solid #3452FF',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: '#EEF2FF',
                  color: '#3452FF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={18} />
              </span>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
                  Marketing Team Integration Edit Permission (Admin Control)
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Choose Admin only, a specific Marketing employee by name, Department Head, or the entire Marketing team.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <select
                className="form-select"
                style={{ minWidth: 320, fontSize: 13, fontWeight: 600 }}
                value={dropdownPolicyValue}
                disabled={savingAccess}
                onChange={(e) => handleSaveMarketingAccess(e.target.value)}
              >
                <option value="admin_only">Admin / Super Admin Only (Marketing Read-Only)</option>
                <option value="specific_employees">Select Specific Marketing Employee(s) (+ Admin)</option>
                <option value="department_head">Allow Marketing Department Head Only (+ Admin)</option>
                <option value="marketing_team">Allow All Marketing Employees (+ Admin)</option>
                {marketingEmployees.length > 0 && (
                  <optgroup label="── Grant Specific Marketing Employee Only ──">
                    {marketingEmployees.map((emp) => (
                      <option key={emp._id} value={`user:${emp._id}`}>
                        Only: {emp.name}
                        {emp.department ? ` — ${emp.department}` : ''}
                        {emp.isDepartmentHead ? ' ★ Head' : ''}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>

          {marketingEditMode === 'specific_employees' && (
            <div
              style={{
                borderTop: '1px solid #E2E8F0',
                paddingTop: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                  Allowed Marketing Employees ({allowedMarketingUserIds.length} selected)
                </span>
                {allowedMarketingUserIds.length === 0 && (
                  <span style={{ fontSize: 11.5, color: '#B45309', fontWeight: 600 }}>
                    Select at least one employee below to grant access
                  </span>
                )}
              </div>

              {marketingEmployees.length === 0 ? (
                <div style={{ fontSize: 12, color: '#64748B' }}>
                  No active employees with Marketing role found.
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {marketingEmployees.map((emp) => {
                    const checked = allowedMarketingUserIds.includes(emp._id);
                    return (
                      <button
                        key={emp._id}
                        type="button"
                        disabled={savingAccess}
                        onClick={() => handleToggleEmployeeAccess(emp)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 12px',
                          borderRadius: 999,
                          border: `1.5px solid ${checked ? '#3452FF' : '#CBD5E1'}`,
                          background: checked ? '#EEF2FF' : '#F8FAFC',
                          color: checked ? '#1D35C7' : '#334155',
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: savingAccess ? 'wait' : 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          readOnly
                          style={{ accentColor: '#3452FF', cursor: 'pointer', margin: 0 }}
                        />
                        <span>{emp.name}</span>
                        {emp.department && (
                          <span style={{ fontSize: 11, opacity: 0.75 }}>({emp.department})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      ) : canEditIntegrations ? (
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
            Admin Access Granted: You are permitted to enter tracking IDs, save AES-256 encrypted tokens, and trigger analytics syncs below.
          </span>
        </div>
      ) : (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: '#FFFBEB',
            border: '1px solid #FDE68A',
            color: '#92400E',
            fontSize: 12.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Lock size={15} />
          <span>
            Read-Only Mode:{' '}
            {marketingEditMode === 'specific_employees'
              ? 'Editable only by Admin / Super Admin or selected Marketing employees.'
              : marketingEditMode === 'department_head'
              ? 'Editable only by Admin / Super Admin or Marketing Department Head.'
              : 'Secret credentials & integration tokens are encrypted and editable only by Admin / Super Admin (Admin can grant Marketing access above).'}
          </span>
        </div>
      )}

      {/* Website SDK Deployment Panel */}
      {sdkPreview && (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderLeft: '4px solid #3452FF',
            borderRadius: 16,
            padding: 20,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Code2 size={18} color="#3452FF" />
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#0F172A' }}>
                Website Tracking & Consent SDK for https://www.hiverift.com/
              </h3>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div style={{ display: 'inline-flex', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 8, padding: 3 }}>
                <button
                  type="button"
                  onClick={() => setSdkTab('tag')}
                  style={{
                    border: 'none',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: sdkTab === 'tag' ? '#3452FF' : 'transparent',
                    color: sdkTab === 'tag' ? '#FFFFFF' : '#475569',
                  }}
                >
                  1. Website Script Tag
                </button>
                <button
                  type="button"
                  onClick={() => setSdkTab('form')}
                  style={{
                    border: 'none',
                    borderRadius: 6,
                    padding: '4px 10px',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: sdkTab === 'form' ? '#3452FF' : 'transparent',
                    color: sdkTab === 'form' ? '#FFFFFF' : '#475569',
                  }}
                >
                  2. Form + DataLayer Snippet
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  copyText(
                    sdkTab === 'tag' ? sdkPreview.scriptTag : FORM_SNIPPET,
                    sdkTab === 'tag' ? 'SDK Script Tag' : 'Form Integration Snippet',
                  )
                }
              >
                <Copy size={13} /> Copy
              </button>
            </div>
          </div>

          <pre
            style={{
              padding: 12,
              borderRadius: 10,
              background: '#07090F',
              border: '1px solid #1D35C7',
              color: '#C7D2FE',
              fontFamily: 'monospace',
              fontSize: 12,
              margin: '0 0 10px',
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
            }}
          >
            {sdkTab === 'tag' ? sdkPreview.scriptTag : FORM_SNIPPET}
          </pre>

          <div style={{ fontSize: 12, color: '#64748B', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span>• Honors Google Consent Mode v2 (<code>HiveRiftConsent.grant() / .withdraw()</code>)</span>
            <span>• Zero browser fingerprinting</span>
            <span>• Server-only <code>hiverift_lead_success</code> push</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
          Loading integration status...
        </div>
      ) : (
        <div className="grid-2" style={{ gap: 16 }}>
          {PROVIDER_META.map((meta) => {
            const cfg = configs.find((c) => c.provider === meta.key) || {};
            const draft = drafts[meta.key] || {};
            const badgeCls =
              cfg.connectionStatus === 'connected'
                ? 'badge-won'
                : cfg.connectionStatus === 'error'
                ? 'badge-lost'
                : 'badge-followup';

            return (
              <div
                key={meta.key}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 16,
                  padding: 20,
                  boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: meta.bg,
                        color: meta.accent,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {meta.icon}
                    </span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: '#0F172A' }}>
                        {meta.title}
                      </h3>
                      <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748B', lineHeight: 1.4 }}>
                        {meta.desc}
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${badgeCls}`} style={{ flexShrink: 0 }}>
                    {String(cfg.connectionStatus || 'pending_connection').replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>

                {meta.key === 'looker_studio' ? (
                  <div style={{ fontSize: 12, background: '#F8FAFC', padding: 12, borderRadius: 10, border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div><strong>Executive:</strong> <code>/api/v1/attribution/analytics/looker/executive</code></div>
                    <div><strong>Acquisition:</strong> <code>/api/v1/attribution/analytics/looker/acquisition</code></div>
                    <div><strong>Paid Media:</strong> <code>/api/v1/attribution/analytics/looker/paid_media</code></div>
                    <div><strong>SEO (Isolated GSC):</strong> <code>/api/v1/attribution/analytics/looker/seo</code></div>
                    <div><strong>Sales Funnel:</strong> <code>/api/v1/attribution/analytics/looker/sales_funnel</code></div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {meta.fields.map((fieldKey) => {
                      const isSecret = fieldKey === 'accessToken' || fieldKey === 'apiSecret';
                      const storedFlag =
                        (fieldKey === 'accessToken' && cfg.hasAccessToken) ||
                        (fieldKey === 'apiSecret' && cfg.hasApiSecret);
                      const canEditThisCard = isAdmin || (canEditIntegrations && meta.key !== 'privacy');
                      return (
                        <div key={fieldKey} className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{FIELD_LABELS[fieldKey] || fieldKey}</span>
                            {storedFlag && (
                              <span style={{ fontSize: 11, color: '#3452FF', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <CheckCircle2 size={11} /> Encrypted Token Stored
                              </span>
                            )}
                          </label>
                          <input
                            type={isSecret ? 'password' : fieldKey === 'attributionWindowDays' ? 'number' : 'text'}
                            className="form-input"
                            disabled={!canEditThisCard}
                            placeholder={
                              isSecret
                                ? storedFlag
                                  ? '•••••••• (leave blank to keep stored token)'
                                  : 'Paste secret token to encrypt'
                                : ''
                            }
                            value={draft[fieldKey] ?? ''}
                            onChange={(e) =>
                              setDrafts((prev) => ({
                                ...prev,
                                [meta.key]: { ...prev[meta.key], [fieldKey]: e.target.value },
                              }))
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {cfg.lastSyncError && (
                  <div style={{ fontSize: 11.5, color: '#B45309', background: '#FFFBEB', padding: '6px 10px', borderRadius: 8 }}>
                    {cfg.lastSyncError}
                  </div>
                )}

                {cfg.lastSyncAt && (
                  <div style={{ fontSize: 11.5, color: '#64748B' }}>
                    Last Synced: {new Date(cfg.lastSyncAt).toLocaleString('en-IN')}
                  </div>
                )}

                {(isAdmin || (canEditIntegrations && meta.key !== 'privacy')) && meta.key !== 'looker_studio' && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 4 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={savingKey === meta.key}
                      onClick={() => handleSaveProvider(meta.key)}
                    >
                      <Save size={13} /> {savingKey === meta.key ? 'Saving...' : 'Save Settings'}
                    </button>
                    {meta.syncable && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={syncingKey === meta.key}
                        onClick={() => handleSync(meta.key)}
                      >
                        <RefreshCw size={13} /> {syncingKey === meta.key ? 'Syncing...' : 'Sync Now'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
