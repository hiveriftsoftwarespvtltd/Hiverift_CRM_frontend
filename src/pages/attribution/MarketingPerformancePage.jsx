import { useState, useEffect } from 'react';
import { TrendingUp, Download, Database, AlertCircle, RefreshCw, Activity, Search } from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  AttributionFilterBar,
  AttributionKpiCard,
  AttributionPageHeader,
  ChannelPillBadge,
  INITIAL_ATTRIBUTION_FILTERS,
  cleanFilterParams,
  downloadBlobCsv,
  formatCurrency,
  formatMetric,
} from './attributionHelpers';

export default function MarketingPerformancePage() {
  const { user } = useAuth();
  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );

  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS });
  const [paidData, setPaidData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncingLegacy, setSyncingLegacy] = useState(false);

  const loadPerformance = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getLookerFeed(
        'paid_media',
        cleanFilterParams(active),
      );
      setPaidData(res?.data || null);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load Marketing Performance scorecard.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPerformance();
  }, []);

  const handleSyncExisting = async () => {
    try {
      setSyncingLegacy(true);
      const { data: res } = await attributionAPI.syncExistingLeads();
      const d = res?.data || {};
      Swal.fire({
        icon: 'success',
        title: 'CRM Lead Attribution Synced',
        text: `Backfilled ${d.synced ?? 0} of ${d.scanned ?? 0} leads missing LeadAttribution snapshots.`,
      });
      await loadPerformance(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Sync Failed',
        text: err.response?.data?.message || 'Could not sync historical CRM leads.',
      });
    } finally {
      setSyncingLegacy(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await attributionAPI.exportCsv({
        ...cleanFilterParams(filters),
        feed: 'paid_media',
      });
      downloadBlobCsv(res.data, `hiverift-paid-performance-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: err.response?.data?.message || 'Could not export campaign scorecard.',
      });
    }
  };

  const freshness = paidData?.dataFreshness || {};
  const unmatched = paidData?.unmatchedRecords || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="PAID MEDIA & BI HEALTH"
        title="Marketing Performance & Paid Media Scorecard"
        subtitle="Campaign-level CPL, CPQL, Won Deals, ROAS, Data Freshness & Unmatched Attribution Audit."
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {isAdmin && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={handleSyncExisting}
                disabled={syncingLegacy}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.25)',
                  fontWeight: 700,
                }}
              >
                <RefreshCw size={14} /> {syncingLegacy ? 'Syncing...' : 'Sync Missing Attribution'}
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleExport}
              style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
            >
              <Download size={14} /> Export Paid Media CSV
            </button>
          </div>
        }
      />

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        collapsible
        defaultCollapsed
        onApply={loadPerformance}
        onReset={loadPerformance}
      />

      {/* Data Freshness & Unmatched Health Strip */}
      <div className="grid-4" style={{ gap: 14 }}>
        <AttributionKpiCard
          title="Unmatched Attribution Docs"
          value={formatMetric(unmatched.totalUnmatched ?? 0)}
          subtitle={`Missing Doc: ${unmatched.leadsWithoutAttributionDoc ?? 0} • Direct: ${unmatched.directOrUnassignedLeads ?? 0}`}
          accent="#D97706"
          iconBg="#FFFBEB"
          icon={<AlertCircle size={16} />}
        />
        <AttributionKpiCard
          title="GA4 Telemetry Freshness"
          value={freshness.ga4ConnectionStatus === 'connected' ? 'Synced' : 'Pending'}
          subtitle={
            freshness.ga4LastSyncAt
              ? new Date(freshness.ga4LastSyncAt).toLocaleString('en-IN')
              : 'No GA4 sync yet'
          }
          accent="#0284C7"
          iconBg="#EFF6FF"
          icon={<Database size={16} />}
        />
        <AttributionKpiCard
          title="Search Console Status"
          value={freshness.gscConnectionStatus === 'connected' ? 'Synced' : 'Pending'}
          subtitle={
            freshness.gscLastSyncAt
              ? new Date(freshness.gscLastSyncAt).toLocaleString('en-IN')
              : 'No GSC sync yet'
          }
          accent="#2440EB"
          iconBg="#F0FDFA"
          icon={<Search size={16} />}
        />
        <AttributionKpiCard
          title="Latest Touchpoint"
          value={
            freshness.lastTouchpointAt
              ? new Date(freshness.lastTouchpointAt).toLocaleDateString('en-IN')
              : 'No Web Visits'
          }
          subtitle={
            freshness.lastLeadCreatedAt
              ? `Last Lead: ${new Date(freshness.lastLeadCreatedAt).toLocaleDateString('en-IN')}`
              : 'Waiting for first web touch'
          }
          accent="#3452FF"
          iconBg="#EEF2FF"
          icon={<Activity size={16} />}
        />
      </div>

      {/* Paid Channels Table */}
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
          <TrendingUp size={16} color="#3452FF" />
          <span>Paid Channels Unit Economics</span>
        </div>
        {loading ? (
          <div style={{ padding: 36, textAlign: 'center', color: '#64748B' }}>
            Loading campaign performance...
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-responsive">
              <table className="table" style={{ minWidth: 920, fontVariantNumeric: 'tabular-nums' }}>
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th style={{ textAlign: 'right' }}>Spend</th>
                    <th style={{ textAlign: 'right' }}>Unique Leads</th>
                    <th style={{ textAlign: 'right' }}>Qualified</th>
                    <th style={{ textAlign: 'right' }}>Won</th>
                    <th style={{ textAlign: 'right' }}>Booked Rev</th>
                    <th style={{ textAlign: 'right' }}>Collected Cash</th>
                    <th style={{ textAlign: 'right' }}>CPL</th>
                    <th style={{ textAlign: 'right' }}>CPQL</th>
                    <th style={{ textAlign: 'right' }}>CAC</th>
                    <th style={{ textAlign: 'right' }}>ROAS</th>
                  </tr>
                </thead>
                <tbody>
                  {(paidData?.channels || []).map((c, i) => (
                    <tr key={i}>
                      <td><ChannelPillBadge label={c.channel} channel={c.channel} /></td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(c.spend)}</td>
                      <td style={{ textAlign: 'right' }}><strong>{c.uniqueLeads}</strong></td>
                      <td style={{ textAlign: 'right' }}>{c.qualifiedLeads}</td>
                      <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>{c.newCustomers}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(c.bookedRevenue)}</td>
                      <td style={{ textAlign: 'right', color: '#2440EB', fontWeight: 700 }}>{formatCurrency(c.collectedRevenue)}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(c.cpl)}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(c.cpql)}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(c.cac)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{c.roas === null ? 'N/A' : `${c.roas}x`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Top Campaigns Breakdown */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
          Campaign Attribution Breakdown
        </h3>
        {(paidData?.campaigns || []).length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: '#64748B' }}>
            No campaign-level records matched this filter range.
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-responsive">
              <table className="table" style={{ minWidth: 920, fontVariantNumeric: 'tabular-nums' }}>
                <thead>
                  <tr>
                    <th>Campaign</th>
                    <th>Channel</th>
                    <th style={{ textAlign: 'right' }}>Spend</th>
                    <th style={{ textAlign: 'right' }}>Leads</th>
                    <th style={{ textAlign: 'right' }}>Qualified</th>
                    <th style={{ textAlign: 'right' }}>Won</th>
                    <th style={{ textAlign: 'right' }}>Revenue</th>
                    <th style={{ textAlign: 'right' }}>CPL</th>
                    <th style={{ textAlign: 'right' }}>CPQL</th>
                    <th style={{ textAlign: 'right' }}>ROAS</th>
                  </tr>
                </thead>
                <tbody>
                  {paidData.campaigns.map((cmp, idx) => (
                    <tr key={idx}>
                      <td style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis' }} title={cmp.campaign}>
                        <strong style={{ color: '#0F172A' }}>{cmp.campaign}</strong>
                      </td>
                      <td><ChannelPillBadge channel={cmp.channel} /></td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(cmp.spend)}</td>
                      <td style={{ textAlign: 'right' }}><strong>{cmp.leads}</strong></td>
                      <td style={{ textAlign: 'right' }}>{cmp.qualified}</td>
                      <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>{cmp.won}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(cmp.revenue)}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(cmp.cpl)}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(cmp.cpql)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{cmp.roas === null ? 'N/A' : `${cmp.roas}x`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
