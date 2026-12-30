import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Link2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Trash2,
  ShieldCheck,
  ExternalLink,
  KeyRound,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { googleSheetsAPI } from '../../api';

export default function GoogleConnectedAccountsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [configStatus, setConfigStatus] = useState(null);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cfgRes, connRes] = await Promise.all([
        googleSheetsAPI.getOAuthConfig(),
        googleSheetsAPI.getConnections(),
      ]);
      if (cfgRes.data?.success) setConfigStatus(cfgRes.data.data);
      if (connRes.data?.success) setConnections(connRes.data.data || []);
    } catch (err) {
      console.error('Failed to load Google connections', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const oauthState = searchParams.get('oauth');
    if (oauthState === 'success') {
      const email = searchParams.get('email') || 'Google account';
      Swal.fire('Connected!', `${email} connected successfully for Google Sheets sync.`, 'success');
      setSearchParams({});
    } else if (oauthState === 'error') {
      const reason = searchParams.get('reason') || 'Google OAuth authorization failed.';
      Swal.fire('OAuth Failed', reason, 'error');
      setSearchParams({});
    }
  }, []);

  const handleConnectGoogle = async (reconnectId) => {
    try {
      setConnecting(true);
      const res = await googleSheetsAPI.getOAuthUrl(reconnectId);
      const authUrl = res.data?.data?.authUrl;
      if (authUrl) {
        window.location.href = authUrl;
      } else {
        Swal.fire('Error', 'Could not generate Google OAuth authorization URL.', 'error');
      }
    } catch (err) {
      Swal.fire(
        'Configuration Required',
        err.response?.data?.message || 'Google OAuth credentials are not configured on server.',
        'warning',
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleVerify = async (conn) => {
    try {
      await googleSheetsAPI.verifyConnection(conn._id);
      Swal.fire('Verified', `${conn.googleAccountEmail} token is active and healthy.`, 'success');
      loadData();
    } catch (err) {
      Swal.fire(
        'Verification Failed',
        err.response?.data?.message || 'Token refresh/verification failed. Reconnect recommended.',
        'error',
      );
      loadData();
    }
  };

  const handleDisconnect = async (conn) => {
    const ok = await Swal.fire({
      title: `Disconnect ${conn.googleAccountEmail}?`,
      text: 'This revokes OAuth tokens and pauses linked spreadsheet sync without deleting pending history.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'Yes, Disconnect',
    });
    if (!ok.isConfirmed) return;

    try {
      await googleSheetsAPI.disconnectConnection(conn._id);
      Swal.fire('Disconnected', 'Google account disconnected cleanly.', 'success');
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to disconnect account', 'error');
    }
  };

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <Link2 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Connected Google Accounts
              </h1>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
                OAUTH 2.0 WORKSPACE
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Connect Google Workspace solely for Google Sheets API access. Existing CRM Login, 2FA & JWT remain untouched.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleConnectGoogle()}
            disabled={connecting}
            className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-indigo-50 disabled:opacity-50 text-indigo-900 rounded-xl text-xs font-bold shadow-sm transition"
          >
            <ExternalLink size={15} />
            {connecting ? 'Redirecting...' : 'Connect Google Account'}
          </button>
          <button
            onClick={loadData}
            className="p-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl shadow-sm transition"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* OAuth Server Config Card */}
      {configStatus && (
        <div
          className={`p-5 rounded-2xl border shadow-sm space-y-2 text-xs ${
            configStatus.configured
              ? 'bg-indigo-50/50 border-indigo-200 text-indigo-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 font-bold">
              {configStatus.configured ? (
                <CheckCircle2 size={16} className="text-indigo-600" />
              ) : (
                <AlertTriangle size={16} className="text-amber-600" />
              )}
              <span>
                {configStatus.configured
                  ? 'Google OAuth 2.0 Integration: Connected & Ready'
                  : 'OAuth 2.0 Server Configuration: Pending Google Cloud Credentials'}
              </span>
            </div>
            {configStatus.configured ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/90 px-2.5 py-1 rounded-lg border border-indigo-200 text-indigo-800">
                <ShieldCheck size={13} /> AES-256 Encrypted Server Tokens
              </span>
            ) : (
              <span className="font-mono text-[11px] bg-white px-2.5 py-1 rounded border border-slate-200 text-slate-700">
                Redirect URI: {configStatus.redirectUri}
              </span>
            )}
          </div>

          {!configStatus.configured && (
            <p className="text-[11px] leading-relaxed">
              Configure{' '}
              <code className="font-mono bg-white px-1 rounded border">GOOGLE_CLIENT_ID</code>,{' '}
              <code className="font-mono bg-white px-1 rounded border">GOOGLE_CLIENT_SECRET</code>,{' '}
              <code className="font-mono bg-white px-1 rounded border">GOOGLE_REDIRECT_URI</code>, and{' '}
              <code className="font-mono bg-white px-1 rounded border">GOOGLE_ENCRYPTION_KEY</code> in{' '}
              <code className="font-mono">backend-crm/.env</code>. Tokens are stored AES-256-GCM encrypted on the backend and never exposed to browsers.
            </p>
          )}
          {configStatus.configured && configStatus.missingEnv?.length > 0 && (
            <p className="text-[11px] leading-relaxed text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <strong>Recommended Server Config Notice:</strong> Missing in{' '}
              <code className="font-mono">backend-crm/.env</code>:{' '}
              {configStatus.missingEnv.join(', ')}. Set a fixed{' '}
              <code className="font-mono">GOOGLE_ENCRYPTION_KEY</code> so stored tokens stay valid across deployments.
            </p>
          )}
        </div>
      )}

      {/* Connections List */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading connected accounts...</div>
        ) : connections.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <KeyRound size={36} className="mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">No Google Account Connected</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Click "Connect Google Account" above to authorize Google Sheets & Drive API access via Google OAuth 2.0.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {connections.map((conn) => {
              const isConnected = conn.connectionStatus === 'connected';
              return (
                <div
                  key={conn._id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">
                        {conn.googleAccountEmail}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          isConnected
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {conn.connectionStatus}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-600">
                        {conn.linkedSpreadsheetsCount || 0} linked sheet(s)
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      <span>
                        Last Verified:{' '}
                        <strong>
                          {conn.lastVerifiedAt
                            ? new Date(conn.lastVerifiedAt).toLocaleString()
                            : '—'}
                        </strong>
                      </span>
                      <span>
                        Token Expires:{' '}
                        <strong>
                          {conn.tokenExpiresAt
                            ? new Date(conn.tokenExpiresAt).toLocaleString()
                            : '—'}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1 text-indigo-700">
                        <ShieldCheck size={12} /> Encrypted Server Token
                      </span>
                    </div>

                    {conn.lastError && (
                      <p className="text-[11px] text-rose-600 font-medium">{conn.lastError}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleVerify(conn)}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold"
                    >
                      Verify / Refresh
                    </button>
                    <button
                      onClick={() => handleConnectGoogle(conn._id)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold"
                    >
                      Reconnect
                    </button>
                    {conn.connectionStatus !== 'disconnected' && (
                      <button
                        onClick={() => handleDisconnect(conn)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 size={13} /> Disconnect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
