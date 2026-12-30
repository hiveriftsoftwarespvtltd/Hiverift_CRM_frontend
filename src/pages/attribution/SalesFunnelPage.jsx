import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Filter, Clock, Hourglass, AlertTriangle, Users, Trophy } from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import {
  AttributionFilterBar,
  AttributionKpiCard,
  AttributionPageHeader,
  INITIAL_ATTRIBUTION_FILTERS,
  cleanFilterParams,
  formatMetric,
} from './attributionHelpers';

function formatHoursFriendly(hrs) {
  if (hrs === null || hrs === undefined || Number.isNaN(Number(hrs))) return 'N/A';
  const n = Number(hrs);
  if (n >= 48) return `${(n / 24).toFixed(1)} days`;
  return `${n} hrs`;
}

export default function SalesFunnelPage() {
  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadFunnel = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getSalesFunnel(cleanFilterParams(active));
      setData(res?.data || null);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load Sales Funnel analytics.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFunnel();
  }, []);

  const stages = data?.stages || [];
  const aging = data?.pipelineAging || {};
  const velocity = data?.velocity || {};
  const rejections = data?.rejectionReasons || [];
  const maxRejection = Math.max(1, ...rejections.map((r) => r.count || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="COHORT LIFECYCLE"
        title="Sales Funnel & Velocity Analytics"
        subtitle="8-stage cohort funnel mapped directly to CRM Lead lifecycle, Sales Qualification rubric, Velocity & Rejection Reasons."
      />

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        collapsible
        defaultCollapsed
        onApply={loadFunnel}
        onReset={loadFunnel}
      />

      {loading ? (
        <div className="card" style={{ padding: 44, textAlign: 'center', color: '#64748B' }}>
          Analyzing sales pipeline cohort...
        </div>
      ) : (
        <>
          <div className="grid-4" style={{ gap: 14 }}>
            <AttributionKpiCard
              title="Avg Lead Response Time"
              value={formatHoursFriendly(velocity.avgResponseTimeHours)}
              subtitle={
                velocity.avgResponseTimeHours !== null
                  ? `${velocity.avgResponseTimeHours} hrs first movement from New`
                  : 'Waiting for first status change'
              }
              accent="#3452FF"
              iconBg="#EEF2FF"
              icon={<Clock size={16} />}
            />
            <AttributionKpiCard
              title="Avg Time in Stage"
              value={formatHoursFriendly(velocity.avgTimeInStageHours)}
              subtitle={
                velocity.avgTimeInStageHours !== null
                  ? `${velocity.avgTimeInStageHours} hrs average stage dwell`
                  : 'N/A'
              }
              accent="#0284C7"
              iconBg="#EFF6FF"
              icon={<Hourglass size={16} />}
            />
            <AttributionKpiCard
              title="Aged Open Leads (15+ Days)"
              value={formatMetric(aging['15+_days'] ?? 0)}
              subtitle={`0-3d: ${aging['0-3_days'] ?? 0} • 4-7d: ${aging['4-7_days'] ?? 0} • 8-14d: ${aging['8-14_days'] ?? 0}`}
              accent="#D97706"
              iconBg="#FFFBEB"
              icon={<AlertTriangle size={16} />}
            />
            <AttributionKpiCard
              title="Closed Won Rate"
              value={
                stages.find((s) => s.stage === 'Closed Won')?.conversionRate !== undefined
                  ? `${stages.find((s) => s.stage === 'Closed Won').conversionRate}%`
                  : 'N/A'
              }
              subtitle="Lead-created cohort win ratio"
              accent="#2440EB"
              iconBg="#EEF2FF"
              icon={<Trophy size={16} />}
            />
          </div>

          <div className="grid-2" style={{ gap: 16, alignItems: 'stretch' }}>
            {/* Visual Funnel */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Filter size={16} color="#3452FF" />
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                  8-Stage CRM Funnel Progression
                </h3>
              </div>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stages} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis dataKey="stage" type="category" width={135} tick={{ fontSize: 11.5, fill: '#334155', fontWeight: 600 }} />
                    <Tooltip formatter={(v) => [v, 'Leads']} />
                    <Bar dataKey="count" name="Leads" fill="#3452FF" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Rejection Reasons (clean wrapping + pill counts + progress bar) */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                  Closed Lost Rejection Reasons
                </h3>
                <span style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>
                  {rejections.length} categories
                </span>
              </div>

              {rejections.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: 12 }}>
                  No closed-lost rejection reasons recorded in this cohort.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 295, overflowY: 'auto', paddingRight: 4 }}>
                  {rejections.map((r, i) => {
                    const pct = Math.max(6, Math.round((r.count / maxRejection) * 100));
                    return (
                      <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, fontSize: 12.5 }}>
                          <span style={{ color: '#334155', fontWeight: 600, lineHeight: 1.35, flex: 1 }}>
                            {r.reason}
                          </span>
                          <span
                            style={{
                              background: '#FEF2F2',
                              color: '#B91C1C',
                              border: '1px solid #FECACA',
                              borderRadius: 999,
                              padding: '1px 9px',
                              fontSize: 11.5,
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {r.count}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: 6, borderRadius: 999, background: '#F1F5F9', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: '#DC2626', borderRadius: 999 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Users size={16} color="#3452FF" />
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                  Owner-wise Funnel Performance
                </h3>
              </div>
              <div className="table-wrapper">
                <div className="table-responsive">
                  <table className="table" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <thead>
                    <tr>
                      <th>Owner</th>
                      <th style={{ textAlign: 'right' }}>Leads</th>
                      <th style={{ textAlign: 'right' }}>Qualified</th>
                      <th style={{ textAlign: 'right' }}>Won</th>
                      <th style={{ textAlign: 'right' }}>Lost</th>
                      <th style={{ textAlign: 'right' }}>Win %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.ownerPerformance || []).map((o, i) => (
                      <tr key={i}>
                        <td><strong style={{ color: '#0F172A' }}>{o.owner}</strong></td>
                        <td style={{ textAlign: 'right' }}>{o.total}</td>
                        <td style={{ textAlign: 'right' }}>{o.qualified}</td>
                        <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>{o.won}</td>
                        <td style={{ textAlign: 'right', color: '#DC2626' }}>{o.lost}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          {o.winRate === null ? 'N/A' : `${o.winRate}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  </table>
                </div>
              </div>
            </div>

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
                Campaign Cohort Conversion
              </h3>
              <div className="table-wrapper">
                <div className="table-responsive">
                  <table className="table" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Channel</th>
                      <th style={{ textAlign: 'right' }}>Leads</th>
                      <th style={{ textAlign: 'right' }}>Qual. %</th>
                      <th style={{ textAlign: 'right' }}>Win %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.campaignConversion || []).map((c, i) => (
                      <tr key={i}>
                        <td><strong style={{ color: '#0F172A' }}>{c.campaign}</strong></td>
                        <td>{c.channel}</td>
                        <td style={{ textAlign: 'right' }}>{c.total}</td>
                        <td style={{ textAlign: 'right' }}>
                          {c.qualifiedRate === null ? 'N/A' : `${c.qualifiedRate}%`}
                        </td>
                        <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>
                          {c.winRate === null ? 'N/A' : `${c.winRate}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
