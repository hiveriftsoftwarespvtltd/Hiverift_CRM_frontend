import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { marketingAPI } from '../../api';
import { Search, ShieldCheck, AlertCircle, Tag, Layers, Clock } from 'lucide-react';

const EXACT_ID_REGEX = /^(?:(?:LEAD|MKT)-[A-Z0-9-]+|(?:L:)?\d{13,24})$/i;

export default function MarketingLeadSearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (rawTerm) => {
    const rawUpper = String(rawTerm || '').trim().toUpperCase();
    const trimmed = rawUpper.startsWith('L:') ? rawUpper.slice(2).trim() : rawUpper;
    if (!trimmed) return;
    if (!EXACT_ID_REGEX.test(trimmed)) {
      setResult(null);
      setError('Enter an exact CRM Lead ID (e.g. LEAD-0001), Marketing Reference (e.g. MKT-A3F91C08), or Meta Lead ID. Name, phone, and email lookup are disabled.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const { data } = await marketingAPI.searchExact(trimmed);
      setResult(data.data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || 'No tracking record found for the specified identifier.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('q');
    if (initial) {
      setQuery(initial);
      runSearch(initial);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Search size={21} color="#C7D2FE" />
              Exact Lead Status Lookup
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#EEF2FF',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <ShieldCheck size={12} /> ZERO-PII VERIFICATION
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Verify live Sales status and campaign attribution using an exact CRM Lead ID, Marketing Reference Number, or Meta Lead ID.
          </p>
        </div>
      </div>

      {/* Zero-PII Policy Notice */}
      <div
        style={{
          padding: '12px 16px',
          background: '#EEF2FF',
          border: '1px solid #C7D2FE',
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 13,
          color: '#1D35C7',
        }}
      >
        <ShieldCheck size={18} color="#3452FF" />
        <span>
          Only exact ID lookup (<code>LEAD-XXXX</code>, <code>MKT-XXXXXXXX</code>, or Meta <code>Lead ID</code>) is permitted. Partial searches and customer PII lookups are blocked.
        </span>
      </div>

      {/* Lookup Search Card */}
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{
          padding: 20,
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        <label className="form-label required" style={{ fontWeight: 700, color: '#0F172A', marginBottom: 8, display: 'block' }}>
          CRM Lead ID, Marketing Reference, or Meta Lead ID
        </label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: 240, textTransform: 'uppercase', height: 42, borderRadius: 10 }}
            placeholder="e.g. LEAD-0001, MKT-A1B2C3D4, or 1827947005130490"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary"
            style={{ height: 42, padding: '0 20px', borderRadius: 10, fontWeight: 700 }}
            disabled={loading}
          >
            <Search size={16} />
            {loading ? 'Searching...' : 'Check Status'}
          </button>
        </div>
      </form>

      {error && (
        <div
          className="card"
          style={{
            padding: 16,
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Marketing Lead Tracking Record</div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#0F172A',
                  marginTop: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span>{result.crm_lead_id}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  ({result.marketing_reference})
                </span>
                {result.lead_name && (
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: '#2440EB',
                      background: '#EEF2FF',
                      border: '1px solid #C7D2FE',
                      padding: '2px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {result.lead_name}
                  </span>
                )}
              </div>
            </div>
            <span
              className="badge"
              style={{
                fontSize: 13,
                fontWeight: 700,
                padding: '6px 14px',
                borderRadius: 999,
                background: '#EEF2FF',
                color: '#3730A3',
                border: '1px solid #C7D2FE',
              }}
            >
              Status: {result.current_status}
            </span>
          </div>

          {(result.current_status === 'Lost' || result.lost_reason) && (
            <div
              style={{
                marginTop: 14,
                padding: '10px 14px',
                borderRadius: 10,
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                fontSize: 13,
              }}
            >
              <strong>Lost Remark / Reason:</strong>{' '}
              {result.lost_reason || 'No lost remark documented by Sales'}
            </div>
          )}

          <div className="grid-3" style={{ gap: 16, marginTop: 18 }}>
            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Tag size={12} /> SOURCE & PLATFORM
              </div>
              <div style={{ fontWeight: 700, marginTop: 6, textTransform: 'capitalize' }}>
                {result.source} / {result.platform}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'monospace' }}>
                Lead ID: {result.platform_lead_id || '—'}
              </div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Layers size={12} /> CAMPAIGN
              </div>
              <div style={{ fontWeight: 700, marginTop: 6 }}>
                {result.campaign_name || 'Unattributed'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                ID: {result.campaign_id || '—'}
              </div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Clock size={12} /> TIMESTAMPS
              </div>
              <div style={{ fontSize: 12, marginTop: 6 }}>
                Created: <strong>{result.lead_created_at ? new Date(result.lead_created_at).toLocaleString('en-IN') : '—'}</strong>
              </div>
              <div style={{ fontSize: 12, marginTop: 2 }}>
                Status Updated: <strong>{result.status_updated_at ? new Date(result.status_updated_at).toLocaleString('en-IN') : '—'}</strong>
              </div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AD SET / AD GROUP</div>
              <div style={{ fontWeight: 600, marginTop: 6 }}>{result.adset_name || '—'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>ID: {result.adset_id || '—'}</div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>AD CREATIVE</div>
              <div style={{ fontWeight: 600, marginTop: 6 }}>{result.ad_name || '—'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>ID: {result.ad_id || '—'}</div>
            </div>

            <div style={{ padding: 12, background: '#F8FAFC', borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>LAST SYNCED TO TRACKING</div>
              <div style={{ fontWeight: 600, marginTop: 6 }}>
                {result.last_synced_at ? new Date(result.last_synced_at).toLocaleString('en-IN') : '—'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
