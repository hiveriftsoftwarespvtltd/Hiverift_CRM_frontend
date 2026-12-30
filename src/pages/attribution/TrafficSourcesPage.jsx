import { useState, useEffect, useMemo } from 'react';
import { Download, Search, Layers, ShieldAlert, Globe, MousePointerClick, TrendingUp, Users } from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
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

export default function TrafficSourcesPage() {
  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS });
  const [report, setReport] = useState({ rows: [], searchConsole: null });
  const [drillLevel, setDrillLevel] = useState('landingPage');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadReport = async (active = filters) => {
    try {
      setLoading(true);
      const { data } = await attributionAPI.getTrafficSources(cleanFilterParams(active));
      setReport(data?.data || { rows: [], searchConsole: null });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load Traffic Sources',
        text: err.response?.data?.message || 'Unable to load channel report.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handleExport = async () => {
    try {
      setExporting(true);
      const res = await attributionAPI.exportCsv({
        ...cleanFilterParams(filters),
        feed: 'acquisition',
      });
      downloadBlobCsv(res.data, `hiverift-traffic-sources-${new Date().toISOString().slice(0, 10)}.csv`);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: err.response?.data?.message || 'Unable to export acquisition CSV.',
      });
    } finally {
      setExporting(false);
    }
  };

  const aggregatedRows = useMemo(() => {
    const raw = report.rows || [];
    if (drillLevel === 'landingPage') return raw;

    const map = new Map();
    for (const r of raw) {
      let key = r.channel;
      if (drillLevel === 'source') key = `${r.channel}|${r.source}`;
      else if (drillLevel === 'medium') key = `${r.channel}|${r.source}|${r.medium}`;
      else if (drillLevel === 'campaign') key = `${r.channel}|${r.source}|${r.medium}|${r.campaign}`;

      if (!map.has(key)) {
        map.set(key, {
          channel: r.channel,
          source: drillLevel === 'channel' ? '(all)' : r.source,
          medium: ['channel', 'source'].includes(drillLevel) ? '(all)' : r.medium,
          campaign: drillLevel === 'campaign' ? r.campaign : '(all)',
          landingPath: '(all)',
          sessions: 0,
          users: 0,
          engagedSessions: 0,
          leads: 0,
          qualifiedLeads: 0,
          wonDeals: 0,
          revenue: 0,
        });
      }
      const b = map.get(key);
      b.sessions += Number(r.sessions) || 0;
      b.users += Number(r.users) || 0;
      b.engagedSessions += Number(r.engagedSessions) || 0;
      b.leads += Number(r.leads) || 0;
      b.qualifiedLeads += Number(r.qualifiedLeads) || 0;
      b.wonDeals += Number(r.wonDeals) || 0;
      b.revenue += Number(r.revenue) || 0;
    }

    return Array.from(map.values())
      .map((r) => ({
        ...r,
        conversionRate: r.sessions > 0 ? Number(((r.leads * 100) / r.sessions).toFixed(2)) : null,
      }))
      .sort((a, b) => b.leads - a.leads || b.sessions - a.sessions);
  }, [report.rows, drillLevel]);

  const gsc = report.searchConsole || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="ACQUISITION DRILL-DOWN"
        title="Traffic Sources & Channel Attribution"
        subtitle="Drill down across Channel -> Source -> Medium -> Campaign -> Landing Page with Search Console SEO isolated."
        actions={
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleExport}
            disabled={exporting}
            style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
          >
            <Download size={14} /> {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        }
      />

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        onApply={loadReport}
        onReset={loadReport}
        collapsible
        defaultCollapsed
      />

      {/* Drill-down Table */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
            <Layers size={17} color="#3452FF" />
            <span>Acquisition Drill-Down Matrix</span>
            <span
              style={{
                background: '#EEF2FF',
                color: '#2440EB',
                borderRadius: 999,
                padding: '2px 9px',
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              {aggregatedRows.length} rows
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', background: '#F8FAFC', padding: 4, borderRadius: 10, border: '1px solid #E2E8F0' }}>
            {[
              { id: 'channel', label: '1. Channel' },
              { id: 'source', label: '2. Source' },
              { id: 'medium', label: '3. Medium' },
              { id: 'campaign', label: '4. Campaign' },
              { id: 'landingPage', label: '5. Landing Page' },
            ].map((lvl) => {
              const active = drillLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setDrillLevel(lvl.id)}
                  style={{
                    border: 'none',
                    cursor: 'pointer',
                    padding: '5px 12px',
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 700,
                    background: active ? '#3452FF' : 'transparent',
                    color: active ? '#FFFFFF' : '#475569',
                  }}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 44, textAlign: 'center', color: '#64748B' }}>
            Loading traffic source breakdown...
          </div>
        ) : aggregatedRows.length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: 12 }}>
            No traffic or lead attribution rows matched this filter range.
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-responsive">
              <table className="table" style={{ minWidth: 960, fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr>
                  <th style={{ padding: '10px 14px' }}>Channel</th>
                  <th style={{ padding: '10px 14px' }}>Source / Medium</th>
                  <th style={{ padding: '10px 14px' }}>Campaign</th>
                  <th style={{ padding: '10px 14px' }}>Landing Page</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Sessions</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Users</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Engaged</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Leads</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Qualified</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Won</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Revenue</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Conv. %</th>
                </tr>
              </thead>
              <tbody>
                {aggregatedRows.map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '10px 14px' }}>
                      <ChannelPillBadge channel={row.channel} />
                    </td>
                    <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                      <strong style={{ color: '#0F172A' }}>{row.source}</strong>{' '}
                      <span style={{ color: '#64748B' }}>/ {row.medium}</span>
                    </td>
                    <td style={{ padding: '10px 14px', maxWidth: 240, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.campaign}>
                      {row.campaign}
                    </td>
                    <td style={{ padding: '10px 14px', fontFamily: 'monospace', fontSize: 12, color: '#475569' }}>
                      {row.landingPath}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{formatMetric(row.sessions)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{formatMetric(row.users)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{formatMetric(row.engagedSessions)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <strong style={{ color: '#0F172A' }}>{formatMetric(row.leads)}</strong>
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{formatMetric(row.qualifiedLeads)}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>
                      {formatMetric(row.wonDeals)}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>{formatCurrency(row.revenue)}</td>
                    <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: row.conversionRate === null ? '#94A3B8' : '#3452FF' }}>
                      {row.conversionRate === null ? 'N/A' : `${row.conversionRate}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Strictly Separated Google Search Console Panel */}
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
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Search size={17} color="#3452FF" />
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Google Search Console — Organic SEO Visibility (Isolated)
            </h3>
          </div>
          <span className={`badge ${gsc.connected ? 'badge-won' : 'badge-followup'}`}>
            {gsc.connected ? 'Connected' : 'Pending Connection'}
          </span>
        </div>

        <div
          style={{
            padding: '9px 12px',
            borderRadius: 10,
            background: '#EEF2FF',
            border: '1px solid #C7D2FE',
            color: '#1D35C7',
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <ShieldAlert size={14} />
          <span>{gsc.note || 'Google Search Console clicks measure Google Search visibility only and are never combined with GA4 all-channel sessions.'}</span>
        </div>

        <div className="grid-4" style={{ gap: 14 }}>
          <AttributionKpiCard
            title="GSC Search Clicks"
            value={gsc.connected ? formatMetric(gsc.clicks) : 'Pending'}
            subtitle="Organic Google Search clicks"
            accent="#0284C7"
            iconBg="#EFF6FF"
            icon={<MousePointerClick size={15} />}
          />
          <AttributionKpiCard
            title="Search Impressions"
            value={gsc.connected ? formatMetric(gsc.impressions) : 'Pending'}
            subtitle="Total Search visibility"
            accent="#2440EB"
            iconBg="#F0FDFA"
            icon={<Globe size={15} />}
          />
          <AttributionKpiCard
            title="Avg CTR / Position"
            value={
              gsc.connected
                ? `${gsc.ctr ?? 'N/A'}% (Pos ${gsc.averagePosition ?? 'N/A'})`
                : 'N/A'
            }
            subtitle="Weighted organic rank"
            accent="#4F46E5"
            iconBg="#EEF2FF"
            icon={<TrendingUp size={15} />}
          />
          <AttributionKpiCard
            title="CRM Google Organic Leads"
            value={formatMetric(gsc.crmGoogleOrganicLeads ?? 0)}
            subtitle="Attributed inside CRM Leads"
            accent="#3452FF"
            iconBg="#EEF2FF"
            icon={<Users size={15} />}
          />
        </div>
      </div>
    </div>
  );
}
