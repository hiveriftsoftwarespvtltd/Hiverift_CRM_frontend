import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketingAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Megaphone,
  TrendingUp,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
  Filter,
  BarChart3,
  Download,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_META = [
  { key: 'New', color: '#2563EB', bg: '#EFF6FF' },
  { key: 'Contacted', color: '#0891B2', bg: '#ECFEFF' },
  { key: 'Interested', color: '#7C3AED', bg: '#F5F3FF' },
  { key: 'Follow-up', color: '#D97706', bg: '#FFFBEB' },
  { key: 'Hold', color: '#64748B', bg: '#F1F5F9' },
  { key: 'Cold', color: '#475569', bg: '#E2E8F0' },
  { key: 'Lost', color: '#DC2626', bg: '#FEF2F2' },
  { key: 'Converted', color: '#3452FF', bg: '#EEF2FF' },
  { key: 'Invalid', color: '#9F1239', bg: '#FFF1F2' },
];

const TABLE_PAGE_SIZE = 10;

export default function MarketingDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    source: '',
    platform: '',
    campaignId: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: '',
    endDate: '',
    source: '',
    platform: '',
    campaignId: '',
  });
  const [summary, setSummary] = useState(null);
  const [overallSummary, setOverallSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [sourcePage, setSourcePage] = useState(1);
  const [datePage, setDatePage] = useState(1);

  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );

  const loadSummary = async (activeFilters = filters) => {
    try {
      setLoading(true);
      const cleanParams = Object.fromEntries(
        Object.entries(activeFilters).filter(([, v]) => v !== '' && v != null),
      );
      const isUnfiltered = Object.keys(cleanParams).length === 0;

      const [filteredRes, baselineRes] = await Promise.all([
        marketingAPI.getSummary(cleanParams),
        !isUnfiltered && !overallSummary ? marketingAPI.getSummary({}) : Promise.resolve(null),
      ]);

      const nextSummary = filteredRes.data?.data || null;
      setSummary(nextSummary);
      setAppliedFilters({ ...activeFilters });
      setSourcePage(1);
      setDatePage(1);

      if (isUnfiltered) {
        setOverallSummary(nextSummary);
      } else if (baselineRes?.data?.data) {
        setOverallSummary(baselineRes.data.data);
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load Marketing Summary',
        text: err.response?.data?.message || 'Unable to fetch marketing metrics.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const handleManualSync = async () => {
    try {
      setSyncing(true);
      const { data } = await marketingAPI.triggerSync();
      Swal.fire({
        icon: 'success',
        title: 'Marketing Sync Completed',
        text: `Synced ${data.data?.synced || 0} lead tracking records.`,
        timer: 1800,
        showConfirmButton: false,
      });
      await loadSummary();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Sync Failed',
        text: err.response?.data?.message || 'Could not trigger marketing sync.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const statusBreakdown = summary?.statusBreakdown || {};

  const hasActiveFilter = Boolean(
    appliedFilters.startDate ||
      appliedFilters.endDate ||
      appliedFilters.source ||
      appliedFilters.platform ||
      appliedFilters.campaignId,
  );
  const baselineTotal = overallSummary?.totalLeads ?? summary?.totalLeads ?? 0;
  const filteredTotal = summary?.totalLeads ?? 0;
  const filterSharePct = baselineTotal > 0 ? ((filteredTotal / baselineTotal) * 100).toFixed(1) : '0.0';

  const sourceRows = useMemo(() => summary?.sourceBreakdown || [], [summary]);
  const sourceTotalPages = Math.max(1, Math.ceil(sourceRows.length / TABLE_PAGE_SIZE));
  const safeSourcePage = Math.min(sourcePage, sourceTotalPages);
  const paginatedSources = useMemo(
    () => sourceRows.slice((safeSourcePage - 1) * TABLE_PAGE_SIZE, safeSourcePage * TABLE_PAGE_SIZE),
    [sourceRows, safeSourcePage],
  );
  const sourceTotals = useMemo(
    () =>
      sourceRows.reduce(
        (acc, r) => ({ count: acc.count + (r.count || 0), converted: acc.converted + (r.converted || 0) }),
        { count: 0, converted: 0 },
      ),
    [sourceRows],
  );

  const dateRows = useMemo(() => summary?.dateWiseTrend || [], [summary]);
  const dateTotalPages = Math.max(1, Math.ceil(dateRows.length / TABLE_PAGE_SIZE));
  const safeDatePage = Math.min(datePage, dateTotalPages);
  const paginatedDates = useMemo(
    () => dateRows.slice((safeDatePage - 1) * TABLE_PAGE_SIZE, safeDatePage * TABLE_PAGE_SIZE),
    [dateRows, safeDatePage],
  );
  const dateTotals = useMemo(
    () =>
      dateRows.reduce(
        (acc, d) => ({
          total: acc.total + (d.total || 0),
          interested: acc.interested + (d.interested || 0),
          followup: acc.followup + (d.followup || 0),
          converted: acc.converted + (d.converted || 0),
        }),
        { total: 0, interested: 0, followup: 0, converted: 0 },
      ),
    [dateRows],
  );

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
              <Megaphone size={21} color="#C7D2FE" />
              Marketing Lead Tracking Dashboard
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
              <ShieldCheck size={12} /> ZERO-PII ATTRIBUTION
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Anonymised campaign attribution & real-time Sales funnel tracking across Meta, Instagram, Google & Website forms.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.14)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.28)',
              borderRadius: 10,
              padding: '8px 14px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/marketing/search')}
          >
            <Search size={14} /> Exact ID Lookup
          </button>
          <button
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.14)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.28)',
              borderRadius: 10,
              padding: '8px 14px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/marketing/reports')}
          >
            <Download size={14} /> Reports & Export
          </button>
          {isAdmin && (
            <button
              className="btn btn-sm"
              style={{
                background: '#FFFFFF',
                color: '#1D35C7',
                border: 'none',
                borderRadius: 10,
                padding: '9px 15px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              }}
              onClick={handleManualSync}
              disabled={syncing}
            >
              <RefreshCw size={14} className={syncing ? 'spin' : ''} />
              {syncing ? 'Syncing...' : 'Sync Tracking'}
            </button>
          )}
        </div>
      </div>

      {/* Zero-PII Security Banner */}
      <div
        style={{
          padding: '11px 16px',
          background: '#EEF2FF',
          border: '1px solid #C7D2FE',
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#1D35C7', fontSize: 13 }}>
          <ShieldCheck size={17} color="#3452FF" />
          <span>
            <strong>Privacy Mode Active:</strong> Customer PII (names, phone numbers, emails, notes, call logs, and salespersons) is strictly excluded at the API & database level.
          </span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#2440EB', display: 'flex', alignItems: 'center', gap: 5 }}>
          <Clock size={14} />
          Last synced:{' '}
          {summary?.lastSyncedAt ? new Date(summary.lastSyncedAt).toLocaleString('en-IN') : 'Pending'}
        </span>
      </div>

      {/* Filter Bar */}
      <div
        className="card"
        style={{
          padding: 16,
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13, color: '#0F172A' }}>
            <Filter size={15} color="#3452FF" /> Filter Performance Metrics
          </div>
          {!loading && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 999,
                background: hasActiveFilter ? '#EEF2FF' : '#F8FAFC',
                color: hasActiveFilter ? '#2440EB' : '#475569',
                border: `1px solid ${hasActiveFilter ? '#C7D2FE' : '#E2E8F0'}`,
              }}
            >
              {hasActiveFilter
                ? `Filtered: ${filteredTotal} of ${baselineTotal} total leads (${filterSharePct}%)`
                : `Total Records: ${baselineTotal} leads`}
            </span>
          )}
        </div>
        <div className="grid-4" style={{ gap: 12, alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-input"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-input"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Lead Source</label>
            <select
              className="form-select"
              value={filters.source}
              onChange={(e) => setFilters({ ...filters, source: e.target.value })}
            >
              <option value="">All Sources</option>
              <option value="meta">Meta Ads (Facebook)</option>
              <option value="instagram">Instagram Ads</option>
              <option value="google">Google Ads</option>
              <option value="website">Website Forms</option>
              <option value="other">Other Configured Sources</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1, height: 38 }} onClick={() => loadSummary(filters)}>
              Apply Filters
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ height: 38 }}
              onClick={() => {
                const reset = { startDate: '', endDate: '', source: '', platform: '', campaignId: '' };
                setFilters(reset);
                loadSummary(reset);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Top KPI Cards */}
      {loading ? (
        <div className="card" style={{ padding: 48, textAlign: 'center', color: '#64748B', borderRadius: 14 }}>
          <div className="loading-spinner" style={{ margin: '0 auto 10px' }} />
          Loading marketing metrics...
        </div>
      ) : (
        <>
          <div className="grid-4" style={{ gap: 14 }}>
            <div
              className="kpi-card"
              style={{
                borderTop: '3px solid #3452FF',
                borderRadius: 12,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div className="kpi-icon" style={{ background: '#EEF2FF', color: '#3452FF' }}>
                <Megaphone size={20} />
              </div>
              <div>
                <div className="kpi-value" style={{ color: '#0F172A' }}>{filteredTotal}</div>
                <div className="kpi-label">{hasActiveFilter ? 'Filtered Leads Out' : 'Total Generated Leads'}</div>
                <div className="kpi-growth positive">
                  {hasActiveFilter
                    ? `Out of ${baselineTotal} total leads (${filterSharePct}%)`
                    : 'Across all marketing leads'}
                </div>
              </div>
            </div>

            <div
              className="kpi-card"
              style={{
                borderTop: '3px solid #3452FF',
                borderRadius: 12,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div className="kpi-icon" style={{ background: '#DBEAFE', color: '#2440EB' }}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <div className="kpi-value" style={{ color: '#2440EB' }}>
                  {statusBreakdown.Converted ?? 0}
                </div>
                <div className="kpi-label">Converted Leads</div>
                <div className="kpi-growth positive">Won / Converted in Sales CRM</div>
              </div>
            </div>

            <div
              className="kpi-card"
              style={{
                borderTop: '3px solid #2563EB',
                borderRadius: 12,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div className="kpi-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
                <TrendingUp size={20} />
              </div>
              <div>
                <div className="kpi-value" style={{ color: '#1D4ED8' }}>
                  {summary?.conversionRate ?? 0}%
                </div>
                <div className="kpi-label">Conversion Rate</div>
                <div className="kpi-growth positive">Converted / Total Leads</div>
              </div>
            </div>

            <div
              className="kpi-card"
              style={{
                borderTop: '3px solid #7C3AED',
                borderRadius: 12,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
              }}
            >
              <div className="kpi-icon" style={{ background: '#F5F3FF', color: '#7C3AED' }}>
                <BarChart3 size={20} />
              </div>
              <div>
                <div className="kpi-value" style={{ color: '#6D28D9' }}>
                  {(statusBreakdown.Interested ?? 0) + (statusBreakdown['Follow-up'] ?? 0) + (statusBreakdown.Contacted ?? 0)}
                </div>
                <div className="kpi-label">Active Pipeline</div>
                <div className="kpi-growth positive">Contacted + Interested + Follow-up</div>
              </div>
            </div>
          </div>

          {/* 9 Marketing Status Cards */}
          <div
            className="card"
            style={{
              padding: 18,
              borderRadius: 14,
              border: '1px solid #E2E8F0',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#0F172A' }}>
                Lead Status Breakdown (9 Approved Statuses)
              </h3>
              <span style={{ fontSize: 12, color: '#64748B' }}>
                Click any status to inspect anonymised records
              </span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
                gap: 12,
              }}
            >
              {STATUS_META.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(`/marketing/reports?status=${encodeURIComponent(item.key)}`)}
                  style={{
                    background: item.bg,
                    border: `1px solid ${item.color}30`,
                    borderTop: `3px solid ${item.color}`,
                    borderRadius: 10,
                    padding: '12px 14px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.key}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                    {statusBreakdown[item.key] ?? 0}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Source & Date-Wise Trend Side-by-Side */}
          <div className="grid-2" style={{ gap: 16 }}>
            <div
              className="card"
              style={{
                padding: 0,
                overflow: 'hidden',
                borderRadius: 14,
                border: '1px solid #E2E8F0',
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  background: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ fontSize: 14.5, fontWeight: 700, margin: 0, color: '#0F172A' }}>Leads by Source</h3>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: '#EEF2FF',
                      color: '#2440EB',
                    }}
                  >
                    {sourceRows.length} sources · {sourceTotals.count} leads
                  </span>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: 11.5, padding: '4px 10px' }}
                  onClick={() => navigate('/marketing/campaigns')}
                >
                  View Campaigns
                </button>
              </div>
              <div className="table-container">
                <table className="table">
                  <thead style={{ background: '#FAFBFB' }}>
                    <tr>
                      <th>Source</th>
                      <th>Total Leads</th>
                      <th>Converted</th>
                      <th>Conv. %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedSources.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                          No source metrics available
                        </td>
                      </tr>
                    ) : (
                      paginatedSources.map((s) => (
                        <tr
                          key={s.source}
                          onClick={() => navigate(`/marketing/reports?source=${encodeURIComponent(s.source)}`)}
                          style={{ cursor: 'pointer' }}
                          title="Click to view leads for this source"
                        >
                          <td style={{ fontWeight: 700, textTransform: 'capitalize', color: '#0F172A' }}>{s.source}</td>
                          <td style={{ fontWeight: 600 }}>{s.count}</td>
                          <td style={{ fontWeight: 700, color: '#3452FF' }}>{s.converted}</td>
                          <td style={{ fontWeight: 600, color: '#2563EB' }}>
                            {s.count > 0 ? ((s.converted / s.count) * 100).toFixed(1) : '0.0'}%
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {sourceRows.length > 0 && (
                    <tfoot>
                      <tr style={{ background: '#F8FAFC', borderTop: '2px solid #CBD5E1', fontWeight: 700 }}>
                        <td style={{ color: '#0F172A' }}>
                          {hasActiveFilter ? `Filtered Total (${sourceRows.length})` : `Total (${sourceRows.length})`}
                        </td>
                        <td style={{ color: '#0F172A' }}>{sourceTotals.count}</td>
                        <td style={{ color: '#3452FF' }}>{sourceTotals.converted}</td>
                        <td style={{ color: '#2563EB' }}>
                          {sourceTotals.count > 0 ? ((sourceTotals.converted / sourceTotals.count) * 100).toFixed(1) : '0.0'}%
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
              <div
                style={{
                  padding: '10px 14px',
                  borderTop: '1px solid #E2E8F0',
                  background: '#FAFBFB',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: 12,
                  color: '#475569',
                }}
              >
                <span>
                  {sourceRows.length === 0
                    ? 'Showing 0 sources'
                    : `Showing ${(safeSourcePage - 1) * TABLE_PAGE_SIZE + 1} to ${Math.min(
                        safeSourcePage * TABLE_PAGE_SIZE,
                        sourceRows.length,
                      )} of ${sourceRows.length} sources`}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={safeSourcePage <= 1}
                    onClick={() => setSourcePage((p) => Math.max(1, p - 1))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', fontSize: 11.5 }}
                  >
                    <ChevronLeft size={13} /> Prev
                  </button>
                  <span style={{ fontWeight: 700, color: '#0F172A', padding: '0 4px' }}>
                    {safeSourcePage} / {sourceTotalPages}
                  </span>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={safeSourcePage >= sourceTotalPages}
                    onClick={() => setSourcePage((p) => Math.min(sourceTotalPages, p + 1))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', fontSize: 11.5 }}
                  >
                    Next <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>

            <div
              className="card"
              style={{
                padding: 0,
                overflow: 'hidden',
                borderRadius: 14,
                border: '1px solid #E2E8F0',
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
                minWidth: 0,
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  background: '#F8FAFC',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <h3 style={{ fontSize: 14.5, fontWeight: 700, margin: 0, color: '#0F172A' }}>Date-Wise Lead Report (IST)</h3>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: '#EEF2FF',
                    color: '#2440EB',
                  }}
                >
                  {dateRows.length} days · {dateTotals.total} leads
                </span>
              </div>
              <div className="table-container">
                <table className="table">
                  <thead style={{ background: '#FAFBFB' }}>
                    <tr>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Interested</th>
                      <th>Follow-up</th>
                      <th>Converted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedDates.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 28 }}>
                          No date-wise activity yet
                        </td>
                      </tr>
                    ) : (
                      paginatedDates.map((d) => (
                        <tr key={d.date}>
                          <td style={{ fontWeight: 700, color: '#0F172A' }}>{d.date}</td>
                          <td style={{ fontWeight: 600 }}>{d.total}</td>
                          <td>{d.interested}</td>
                          <td>{d.followup}</td>
                          <td style={{ color: '#3452FF', fontWeight: 700 }}>{d.converted}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {dateRows.length > 0 && (
                    <tfoot>
                      <tr style={{ background: '#F8FAFC', borderTop: '2px solid #CBD5E1', fontWeight: 700 }}>
                        <td style={{ color: '#0F172A' }}>
                          {hasActiveFilter ? `Filtered Total (${dateRows.length}d)` : `Total (${dateRows.length}d)`}
                        </td>
                        <td style={{ color: '#0F172A' }}>{dateTotals.total}</td>
                        <td>{dateTotals.interested}</td>
                        <td>{dateTotals.followup}</td>
                        <td style={{ color: '#3452FF' }}>{dateTotals.converted}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
              <div
                style={{
                  padding: '10px 14px',
                  borderTop: '1px solid #E2E8F0',
                  background: '#FAFBFB',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: 12,
                  color: '#475569',
                }}
              >
                <span>
                  {dateRows.length === 0
                    ? 'Showing 0 days'
                    : `Showing ${(safeDatePage - 1) * TABLE_PAGE_SIZE + 1} to ${Math.min(
                        safeDatePage * TABLE_PAGE_SIZE,
                        dateRows.length,
                      )} of ${dateRows.length} days`}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={safeDatePage <= 1}
                    onClick={() => setDatePage((p) => Math.max(1, p - 1))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', fontSize: 11.5 }}
                  >
                    <ChevronLeft size={13} /> Prev
                  </button>
                  <span style={{ fontWeight: 700, color: '#0F172A', padding: '0 4px' }}>
                    {safeDatePage} / {dateTotalPages}
                  </span>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={safeDatePage >= dateTotalPages}
                    onClick={() => setDatePage((p) => Math.min(dateTotalPages, p + 1))}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', fontSize: 11.5 }}
                  >
                    Next <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
