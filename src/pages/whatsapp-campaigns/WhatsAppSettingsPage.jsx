import React, { useState, useEffect } from 'react';
import {
  Settings, CheckCircle2, AlertCircle, RefreshCw, Key,
  ShieldCheck, ExternalLink, Copy, Check, Smartphone, Activity, AlertTriangle
} from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const [copied, setCopied] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    wabaId: '',
    phoneNumberId: '',
    businessAccountId: '',
    metaAppId: '',
    apiVersion: 'v21.0',
    defaultCountryCode: '91',
    defaultDelaySeconds: 3,
    accessToken: '',
    webhookVerifyToken: '',
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getSettings();
      if (res.data?.success) {
        const d = res.data.data;
        setSettings(d);
        setFormData({
          wabaId: d.wabaId || '',
          phoneNumberId: d.phoneNumberId || '',
          businessAccountId: d.businessAccountId || '',
          metaAppId: d.metaAppId || '',
          apiVersion: d.apiVersion || 'v21.0',
          defaultCountryCode: d.defaultCountryCode || '91',
          defaultDelaySeconds: d.defaultDelaySeconds ?? 3,
          accessToken: '', // Keep empty unless entering new token
          webhookVerifyToken: d.webhookVerifyToken || '',
        });
      }
    } catch (e) {
      console.error('Failed to load WhatsApp settings', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = { ...formData };
      if (!payload.accessToken) delete payload.accessToken;

      const res = await whatsappCampaignsAPI.updateSettings(payload);
      if (res.data?.success) {
        setSettings(res.data.data);
        Swal.fire('Saved!', 'WhatsApp settings updated successfully.', 'success');
      }
    } catch (e) {
      Swal.fire('Error', 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      setTestResult(null);
      const res = await whatsappCampaignsAPI.testConnection();
      setTestResult(res.data);
      if (res.data?.success) {
        fetchSettings();
        Swal.fire({
          icon: 'success',
          title: 'Meta API Connected!',
          text: `Verified Display: ${res.data.data?.displayPhoneNumber || 'Active'} (${res.data.data?.verifiedName || 'Business'})`,
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Connection Test Failed',
          text: res.data?.message || 'Meta Cloud API rejected connection request.',
        });
      }
    } catch (e) {
      Swal.fire('Error', 'Connection test failed', 'error');
    } finally {
      setTesting(false);
    }
  };

  const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/api\/v1\/?$/, '');
  const fullWebhookUrl = `${apiBase || window.location.origin}/api/v1/meta/webhook`;

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(fullWebhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg shadow-blue-950/20">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Settings size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5 flex-wrap">
              WhatsApp Integration & Settings
              <span className="text-xs bg-white/15 text-indigo-50 border border-white/25 px-2.5 py-0.5 rounded-full font-semibold">
                Meta Cloud API
              </span>
            </h1>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Configure your Meta Business Platform credentials, phone number IDs, and webhook subscriptions.
            </p>
          </div>
        </div>

        <button
          onClick={handleTestConnection}
          disabled={testing}
          className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition disabled:opacity-50"
        >
          <Activity size={16} className={testing ? 'animate-spin' : ''} />
          {testing ? 'Testing...' : 'Test Meta Connection'}
        </button>
      </div>

      {/* Account Health & Quality Rating Card */}
      {(settings?.lastQualityRating || testResult?.data) && (() => {
        const quality = (testResult?.data?.qualityRating || settings?.lastQualityRating || 'UNKNOWN').toUpperCase();
        const limitTier = testResult?.data?.messagingLimitTier || settings?.lastMessagingLimit || 'N/A';
        const displayNum = testResult?.data?.displayPhoneNumber || '';
        const verifiedName = testResult?.data?.verifiedName || '';
        const isWarning = quality === 'YELLOW' || quality === 'RED';
        const badgeStyle =
          quality === 'GREEN'
            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
            : quality === 'YELLOW'
            ? 'bg-amber-50 text-amber-800 border-amber-300'
            : quality === 'RED'
            ? 'bg-rose-50 text-rose-700 border-rose-300'
            : 'bg-slate-100 text-slate-700 border-slate-200';

        return (
          <div className={`border rounded-2xl p-5 shadow-sm space-y-3 ${isWarning ? 'bg-amber-50/40 border-amber-300' : 'bg-white border-slate-200/80'}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    WhatsApp Number Health {verifiedName ? `• ${verifiedName}` : ''}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {displayNum || `Phone ID: ${settings?.phoneNumberId || 'Not configured'}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeStyle}`}>
                  Quality Rating: {quality}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  Messaging Tier: {limitTier}
                </span>
              </div>
            </div>

            {isWarning && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle size={16} className="text-rose-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Quality Warning ({quality}):</strong> Meta detected elevated user blocks or spam reports. Pause cold promotional blasts, increase campaign send delay, and strictly enforce opt-out suppression until quality returns to GREEN.
                </span>
              </div>
            )}
          </div>
        );
      })()}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              WhatsApp Business Account ID (WABA ID)
            </label>
            <input
              type="text"
              value={formData.wabaId}
              onChange={(e) => setFormData({ ...formData, wabaId: e.target.value })}
              placeholder="e.g. 1850522739692580"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              Found in Meta Business Suite &gt; WhatsApp Accounts.
            </span>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Phone Number ID
            </label>
            <input
              type="text"
              value={formData.phoneNumberId}
              onChange={(e) => setFormData({ ...formData, phoneNumberId: e.target.value })}
              placeholder="e.g. 1320625991128154"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              The Phone Number ID under WhatsApp API Setup.
            </span>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Business Account ID
            </label>
            <input
              type="text"
              value={formData.businessAccountId}
              onChange={(e) => setFormData({ ...formData, businessAccountId: e.target.value })}
              placeholder="e.g. 1850522739692580"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Webhook Verify Token
            </label>
            <input
              type="text"
              value={formData.webhookVerifyToken}
              onChange={(e) => setFormData({ ...formData, webhookVerifyToken: e.target.value })}
              placeholder="e.g. hivecrm_webhook_2026_secure"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Meta App ID
            </label>
            <input
              type="text"
              value={formData.metaAppId}
              onChange={(e) => setFormData({ ...formData, metaAppId: e.target.value })}
              placeholder="e.g. 1323123212328546"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:col-span-2">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Graph API Version
              </label>
              <select
                value={formData.apiVersion}
                onChange={(e) => setFormData({ ...formData, apiVersion: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500"
              >
                <option value="v22.0">v22.0</option>
                <option value="v21.0">v21.0 (Recommended)</option>
                <option value="v20.0">v20.0</option>
                <option value="v19.0">v19.0</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Default Country Code
              </label>
              <input
                type="text"
                value={formData.defaultCountryCode}
                onChange={(e) => setFormData({ ...formData, defaultCountryCode: e.target.value.replace(/\D/g, '') })}
                placeholder="91"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Default Anti-Ban Delay (sec)
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={formData.defaultDelaySeconds}
                onChange={(e) => setFormData({ ...formData, defaultDelaySeconds: Number(e.target.value) || 3 })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Access Token Input & Masked Display */}
        <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Key size={16} className="text-amber-500" />
              Meta System User Permanent Access Token
            </label>
            {settings?.hasAccessToken && (
              <span className="text-[11px] font-mono text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-200">
                Current: {settings.accessTokenMasked}
              </span>
            )}
          </div>

          <input
            type="password"
            value={formData.accessToken}
            onChange={(e) => setFormData({ ...formData, accessToken: e.target.value })}
            placeholder={settings?.hasAccessToken ? '•••• Leave blank to keep existing token ••••' : 'Paste permanent system user access token...'}
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          <p className="text-[11px] text-slate-500">
            Tokens are encrypted and stored safely on the server. Never exposed in plain text in client responses.
          </p>
        </div>

        {/* Webhook Configuration Guide Box */}
        <div className="bg-indigo-50/50 border border-indigo-200/80 p-5 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider">
            Meta Cloud API Webhook Subscription Callback
          </h4>
          <p className="text-xs text-slate-600">
            Enter this Callback URL and Verify Token in your Meta App Dashboard under <strong>WhatsApp &gt; Configuration &gt; Webhook</strong>:
          </p>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={fullWebhookUrl}
              className="w-full bg-white border border-indigo-200 rounded-xl px-4 py-2 text-xs text-indigo-700 font-mono select-all focus:outline-none"
            />
            <button
              type="button"
              onClick={copyWebhookUrl}
              className="px-4 py-2 bg-white hover:bg-indigo-50 text-slate-700 border border-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
            >
              {copied ? <Check size={14} className="text-indigo-600" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="text-[11px] text-slate-600 space-y-1 pt-1">
            <p>• Subscribe to Webhook Field: <strong className="text-slate-900">messages</strong></p>
            <p>• Enables instant delivery, read receipt status updates, and inbound customer replies.</p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm active:scale-95 transition disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
