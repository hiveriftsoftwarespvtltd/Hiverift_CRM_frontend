import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Globe,
  Users,
  MousePointerClick,
  UserPlus,
  CheckCircle2,
  CalendarCheck,
  Trophy,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  SlidersHorizontal,
  ArrowUpRight,
  Search,
  Mail,
  MessageCircle,
  Share2,
  QrCode,
  Activity,
  BarChart3,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import {
  AttributionFilterBar,
  INITIAL_ATTRIBUTION_FILTERS,
  PRESET_OPTIONS,
  cleanFilterParams,
  formatCurrency,
  formatMetric,
} from './attributionHelpers';

// HiveRift Emerald + balanced SaaS multi-channel accent palette
const RING_PALETTE = [
  '#3452FF', // HiveRift Primary Emerald
  '#0284C7', // Ocean Blue
  '#2440EB', // Deep Teal
  '#D97706', // Warm Amber
  '#4F46E5', // Indigo Accent
  '#3452FF', // Mint Green
  '#64748B', // Slate Gray
  '#2440EB', // Dark Forest
];

function getChannelBadgeMeta(channelKey = '', label = '') {
  const k = `${channelKey} ${label}`.toLowerCase();
  if (k.includes('google_ads')) {
    return { bg: '#EFF6FF', color: '#1D4ED8', icon: <Search size={14} /> };
  }
  if (k.includes('facebook') || k.includes('meta')) {
    return { bg: '#ECFEFF', color: '#0E7490', icon: <Share2 size={14} /> };
  }
  if (k.includes('instagram')) {
    return { bg: '#FFF1F2', color: '#BE123C', icon: <Share2 size={14} /> };
  }
  if (k.includes('whatsapp')) {
    return { bg: '#EEF2FF', color: '#2440EB', icon: <MessageCircle size={14} /> };
  }
  if (k.includes('email') || k.includes('newsletter')) {
    return { bg: '#EEF2FF', color: '#4338CA', icon: <Mail size={14} /> };
  }
  if (k.includes('google_organic') || k.includes('business_profile') || k.includes('youtube')) {
    return { bg: '#F5F7FF', color: '#2440EB', icon: <Globe size={14} /> };
  }
  if (k.includes('offline') || k.includes('qr')) {
    return { bg: '#FFFBEB', color: '#B45309', icon: <QrCode size={14} /> };
  }
  return { bg: '#F1F5F9', color: '#475569', icon: <Globe size={14} /> };
}

function HeroKpiTile({ title, value, subBadge, subText, icon, iconBg, iconColor }) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: '18px 20px',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: iconBg,
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#334155' }}>{title}</span>
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: value === 'N/A' ? '#94A3B8' : '#0F172A',
          lineHeight: 1.15,
        }}
      >
        {value}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
        {subBadge && (
          <span
            style={{
              background: '#EEF2FF',
              color: '#2440EB',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: 999,
              fontSize: 11.5,
            }}
          >
            {subBadge}
          </span>
        )}
        <span style={{ color: '#64748B' }}>{subText}</span>
      </div>
    </div>
  );
}

function DonutCard({ title, subtitle, centerValue, centerLabel, slices, valueFormatter, emptyAction }) {
  const total = slices.reduce((s, x) => s + (Number(x.value) || 0), 0);

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: 20,
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>{title}</h3>
        {subtitle && (
          <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{subtitle}</div>
        )}
      </div>

      {total <= 0 ? (
        <div
          style={{
            minHeight: 195,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            background: '#F8FAFC',
            borderRadius: 12,
            border: '1px dashed #CBD5E1',
            padding: 18,
            textAlign: 'center',
            color: '#64748B',
            fontSize: 12.5,
          }}
        >
          <span>No recorded values for this metric yet in the selected date window.</span>
          {emptyAction}
        </div>
      ) : (
        <div
          className="crm-grid-donut"
          style={{
            minHeight: 195,
          }}
        >
          <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={2}
                  stroke="none"
                >
                  {slices.map((entry, idx) => (
                    <Cell key={idx} fill={RING_PALETTE[idx % RING_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => valueFormatter(val)} />
              </PieChart>
            </ResponsiveContainer>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 800, color: '#0F172A', lineHeight: 1.1 }}>
                {centerValue}
              </div>
              <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, marginTop: 2 }}>
                {centerLabel}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {slices.slice(0, 6).map((s, idx) => {
              const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 12.5,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: RING_PALETTE[idx % RING_PALETTE.length],
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        color: '#334155',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={s.name}
                    >
                      {s.name}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <span style={{ color: '#0F172A', fontWeight: 700 }}>{valueFormatter(s.value)}</span>
                    <span style={{ color: '#64748B', width: 34, textAlign: 'right' }}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ChartBox({ title, subtitle, children, isEmpty, rightTag = null }) {
  return (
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
          alignItems: 'flex-start',
          gap: 8,
          marginBottom: 14,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>{title}</h3>
          {subtitle && (
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{subtitle}</div>
          )}
        </div>
        {rightTag}
      </div>
      {isEmpty ? (
        <div
          style={{
            height: 220,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#64748B',
            background: '#F8FAFC',
            borderRadius: 10,
            fontSize: 12.5,
          }}
        >
          No attribution series available for this filter range yet.
        </div>
      ) : (
        <div style={{ width: '100%', height: 230 }}>{children}</div>
      )}
    </div>
  );
}

export default function AttributionOverviewPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS });
  const [showFilters, setShowFilters] = useState(false);
  const [showDeepCharts, setShowDeepCharts] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverview = async (active = filters) => {
    try {
      setLoading(true);
      setError('');
      const res = await attributionAPI.getOverview(cleanFilterParams(active));
      setData(res.data?.data || null);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to load Attribution Overview metrics.';
      setError(msg);
      Swal.fire({ icon: 'error', title: 'Load Failed', text: msg });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleQuickPreset = (presetKey) => {
    const next = { ...filters, preset: presetKey };
    setFilters(next);
    if (presetKey === 'custom') {
      setShowFilters(true);
    } else {
      fetchOverview(next);
    }
  };

  const kpis = useMemo(() => data?.kpis || {}, [data]);
  const charts = useMemo(() => data?.charts || {}, [data]);
  const channelsList = useMemo(() => data?.channels || [], [data]);
  const ga4Connected = Boolean(data?.dataSourceStatus?.ga4Connected);

  // Prepare Lead / Conversion Donut slices (group long tail cleanly)
  const leadDonutSlices = useMemo(() => {
    const sorted = [...(charts.trafficSourceDistribution || [])]
      .filter((x) => (Number(x.leads) || 0) > 0)
      .sort((a, b) => b.leads - a.leads);
    if (sorted.length <= 5) {
      return sorted.map((s) => ({ name: s.name, value: s.leads }));
    }
    const top = sorted.slice(0, 4).map((s) => ({ name: s.name, value: s.leads }));
    const rest = sorted.slice(4).reduce((sum, s) => sum + (Number(s.leads) || 0), 0);
    if (rest > 0) top.push({ name: 'Other Channels', value: rest });
    return top;
  }, [charts.trafficSourceDistribution]);

  // Spend Donut slices
  const spendDonutSlices = useMemo(() => {
    return (charts.spendVsRevenue || [])
      .filter((x) => (Number(x.spend) || 0) > 0)
      .sort((a, b) => b.spend - a.spend)
      .map((s) => ({ name: s.name, value: s.spend }));
  }, [charts.spendVsRevenue]);

  // Channel table rows & totals (fallback to chart arrays if channels missing)
  const channelRows = useMemo(() => {
    if (channelsList.length > 0) return channelsList;
    return (charts.qualifiedComparison || []).map((q) => {
      const dist = (charts.trafficSourceDistribution || []).find((d) => d.name === q.name) || {};
      const rev = (charts.revenueByChannel || []).find((r) => r.name === q.name) || {};
      const sp = (charts.spendVsRevenue || []).find((s) => s.name === q.name) || {};
      const cpl = (charts.cplCpqlComparison || []).find((c) => c.name === q.name) || {};
      const roas = (charts.roasComparison || []).find((r) => r.name === q.name) || {};
      return {
        channel: dist.channel || q.name,
        label: q.name,
        sessions: dist.sessions || 0,
        spend: sp.spend || 0,
        leads: q.totalLeads || 0,
        qualified: q.qualifiedLeads || 0,
        won: q.wonDeals || 0,
        cpl: cpl.cpl ?? null,
        bookedRevenue: rev.bookedRevenue || 0,
        collectedRevenue: rev.collectedRevenue || 0,
        roas: roas.roas ?? null,
      };
    });
  }, [channelsList, charts]);

  // Stepped Conversion Funnel tiers (matches visual pyramid + exact CRM funnel numbers)
  const funnelTiers = useMemo(() => {
    const raw = [
      { label: 'Sessions / Visits', count: kpis.totalWebsiteSessions ?? 0, color: '#1D35C7', width: '96%' },
      { label: 'Unique CRM Leads', count: kpis.totalUniqueLeads ?? 0, color: '#3452FF', width: '80%' },
      { label: 'Qualified Leads', count: kpis.qualifiedLeads ?? 0, color: '#2440EB', width: '64%' },
      { label: 'Appointments Booked', count: kpis.appointmentsBooked ?? 0, color: '#0284C7', width: '50%' },
      { label: 'Won Deals', count: kpis.wonDeals ?? 0, color: '#D97706', width: '38%' },
    ];
    return raw;
  }, [kpis]);

  // Computed real Insights (Zero fake numbers!)
  const realInsights = useMemo(() => {
    const topCh = [...channelRows].sort((a, b) => (b.leads || 0) - (a.leads || 0))[0];
    const totalL = Math.max(1, kpis.totalUniqueLeads || 0);
    const topPct = topCh ? Math.round(((topCh.leads || 0) / totalL) * 100) : 0;
    const topCamp = [...(charts.campaignPerformance || [])].sort(
      (a, b) => (b.roas || 0) - (a.roas || 0) || (b.leads || 0) - (a.leads || 0),
    )[0];
    const qualRate = kpis.totalUniqueLeads
      ? ((Number(kpis.qualifiedLeads || 0) / Number(kpis.totalUniqueLeads)) * 100).toFixed(1)
      : '0.0';

    return [
      {
        title: topCh ? `${topCh.label} drives ${topPct}% of leads` : 'No attributed channels yet',
        sub: topCh
          ? `${topCh.leads} leads • ${topCh.qualified} qualified • ${topCh.won} won`
          : 'Connect website SDK or webhooks to begin attribution',
        link: '/attribution/sources',
        cta: 'View Traffic Sources',
        accentBg: '#EEF2FF',
        accentColor: '#2440EB',
      },
      {
        title: topCamp
          ? `Top Campaign: ${topCamp.campaign}`
          : `Lead Qualification Rate: ${qualRate}%`,
        sub: topCamp
          ? `${topCamp.leads} leads • ROAS: ${topCamp.roas === null ? 'N/A' : `${topCamp.roas}x`}`
          : 'Use Qualify Lead rubric on Lead Detail pages',
        link: '/attribution/funnel',
        cta: 'Inspect Sales Funnel',
        accentBg: '#EFF6FF',
        accentColor: '#1D4ED8',
      },
      {
        title: ga4Connected ? 'GA4 Data API Connected & Synced' : 'GA4 Data API Pending Setup',
        sub: ga4Connected
          ? 'Combining GA4 web telemetry with first-party CRM funnel'
          : 'Showing real first-party visits & CRM pipeline (0 fabricated numbers)',
        link: '/attribution/integrations',
        cta: 'Manage Integrations',
        accentBg: ga4Connected ? '#EEF2FF' : '#FFFBEB',
        accentColor: ga4Connected ? '#2440EB' : '#B45309',
      },
    ];
  }, [channelRows, charts.campaignPerformance, ga4Connected, kpis]);

  const topCampaigns = (charts.campaignPerformance || []).slice(0, 6);
  const maxCampVal = Math.max(
    1,
    ...topCampaigns.map((c) => (c.roas !== null ? c.roas : c.leads || 0)),
  );

  const primaryRev =
    (kpis.collectedRevenue || 0) > 0 ? kpis.collectedRevenue : kpis.bookedRevenue || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 28 }}>
      {/* Executive HiveRift Emerald Hero Header */}
      <div className="dashboard-hero-banner" style={{ marginBottom: 0 }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
            <span className="hero-badge-pill">
              <span className="hero-live-dot" />
              <span>CROSS-CHANNEL ATTRIBUTION OVERVIEW</span>
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: ga4Connected ? 'rgba(52, 82, 255, 0.22)' : 'rgba(251, 191, 36, 0.2)',
                color: ga4Connected ? '#C7D2FE' : '#FDE68A',
                border: `1px solid ${ga4Connected ? 'rgba(99, 130, 255, 0.4)' : 'rgba(252, 211, 77, 0.4)'}`,
              }}
            >
              {ga4Connected ? 'GA4 Synced + First-Party' : 'First-Party Active • GA4 Pending'}
            </span>
          </div>
          <h1 className="hero-title" style={{ margin: 0 }}>
            Marketing Attribution & Revenue Control
          </h1>
          <p className="hero-subtitle" style={{ margin: '4px 0 0', opacity: 0.9 }}>
            Live cross-channel sessions, CRM leads, sales qualification, booked vs collected revenue & ROAS ({data?.dateRange?.startYmd || '...'} → {data?.dateRange?.endYmd || '...'})
          </p>
        </div>

        {/* Date Preset Quick Pills + Filter Drawer Button */}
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
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(255, 255, 255, 0.1)',
              padding: 4,
              borderRadius: 10,
              border: '1px solid rgba(255, 255, 255, 0.16)',
              gap: 3,
              flexWrap: 'wrap',
            }}
          >
            {[
              { id: 'today', label: 'Today' },
              { id: 'last_7_days', label: '7D' },
              { id: 'last_30_days', label: '30D' },
              { id: 'this_month', label: 'Month' },
              { id: 'this_year', label: 'Year' },
            ].map((p) => {
              const active = filters.preset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleQuickPreset(p.id)}
                  style={{
                    border: 'none',
                    cursor: 'pointer',
                    padding: '5px 11px',
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 700,
                    background: active ? '#3452FF' : 'transparent',
                    color: active ? '#FFFFFF' : '#EEF2FF',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
            <select
              value={filters.preset}
              onChange={(e) => handleQuickPreset(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'rgba(7, 9, 15, 0.55)',
                color: '#EEF2FF',
                fontSize: 12,
                fontWeight: 600,
                padding: '4px 8px',
                borderRadius: 7,
                cursor: 'pointer',
              }}
            >
              {PRESET_OPTIONS.map((p) => (
                <option key={p.value} value={p.value} style={{ color: '#0F172A' }}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowFilters((s) => !s)}
            style={{
              background: showFilters ? '#FFFFFF' : 'rgba(255, 255, 255, 0.12)',
              color: showFilters ? '#1D35C7' : '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              fontWeight: 700,
            }}
          >
            <SlidersHorizontal size={14} /> Filters
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => fetchOverview(filters)}
            disabled={loading}
            style={{
              background: '#3452FF',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 700,
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Collapsible Full 7-Filter Bar */}
      {showFilters && (
        <AttributionFilterBar
          filters={filters}
          setFilters={setFilters}
          onApply={fetchOverview}
          onReset={fetchOverview}
        />
      )}

      {error && (
        <div className="card" style={{ padding: 14, borderLeft: '4px solid #DC2626', color: '#B91C1C' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ padding: 56, textAlign: 'center', color: '#64748B' }}>
          Loading cross-channel attribution dashboard...
        </div>
      ) : (
        <>
          {/* Row 1: 4 Primary Executive Hero KPIs (Matching Screenshot Top Row) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: 14,
            }}
          >
            <HeroKpiTile
              title="Total Ad Spend"
              value={formatCurrency(kpis.totalAdSpend ?? 0)}
              subBadge={`Delivery: ${formatCurrency(kpis.deliveryCost ?? 0)}`}
              subText="Across all logged channels"
              icon={<IndianRupee size={16} />}
              iconBg="#EEF2FF"
              iconColor="#3452FF"
            />
            <HeroKpiTile
              title="Total Revenue"
              value={formatCurrency(primaryRev)}
              subBadge={`Collected: ${formatCurrency(kpis.collectedRevenue ?? 0)}`}
              subText={`Booked: ${formatCurrency(kpis.bookedRevenue ?? 0)}`}
              icon={<TrendingUp size={16} />}
              iconBg="#EFF6FF"
              iconColor="#0284C7"
            />
            <HeroKpiTile
              title="Unique Leads & Won"
              value={formatMetric(kpis.totalUniqueLeads ?? 0)}
              subBadge={`${kpis.wonDeals ?? 0} Won Deals`}
              subText={`${kpis.qualifiedLeads ?? 0} Qualified • ${kpis.totalWebsiteLeads ?? 0} Web`}
              icon={<UserPlus size={16} />}
              iconBg="#F5F7FF"
              iconColor="#2440EB"
            />
            <HeroKpiTile
              title="Blended ROAS"
              value={kpis.roas === null ? 'N/A' : `${kpis.roas}x`}
              subBadge={`CPL: ${kpis.cpl === null ? 'N/A' : formatCurrency(kpis.cpl)}`}
              subText={`CAC: ${kpis.cac === null ? 'N/A' : formatCurrency(kpis.cac)}`}
              icon={<Trophy size={16} />}
              iconBg="#FFFBEB"
              iconColor="#D97706"
            />
          </div>

          {/* Row 1B: Compact Strip Covering All 14 Required Master KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 14,
              padding: '12px 16px',
            }}
          >
            {[
              { label: 'Website Sessions', val: formatMetric(kpis.totalWebsiteSessions ?? 0), icon: <Globe size={13} color="#3452FF" /> },
              { label: 'Total Users', val: formatMetric(kpis.totalUsers ?? 0), icon: <Users size={13} color="#0284C7" /> },
              { label: 'Website Leads', val: formatMetric(kpis.totalWebsiteLeads ?? 0), icon: <MousePointerClick size={13} color="#2440EB" /> },
              { label: 'Qualified Leads', val: formatMetric(kpis.qualifiedLeads ?? 0), icon: <CheckCircle2 size={13} color="#3452FF" /> },
              { label: 'Appointments Booked', val: formatMetric(kpis.appointmentsBooked ?? 0), icon: <CalendarCheck size={13} color="#D97706" /> },
              { label: 'Booked Revenue', val: formatCurrency(kpis.bookedRevenue ?? 0), icon: <IndianRupee size={13} color="#0284C7" /> },
              { label: 'Collected Revenue', val: formatCurrency(kpis.collectedRevenue ?? 0), icon: <IndianRupee size={13} color="#2440EB" /> },
              { label: 'CPQL', val: kpis.cpql === null ? 'N/A' : formatCurrency(kpis.cpql), icon: <TrendingUp size={13} color="#4F46E5" /> },
              { label: 'Paid CAC', val: kpis.paidMediaCac === null ? 'N/A' : formatCurrency(kpis.paidMediaCac), icon: <TrendingUp size={13} color="#D97706" /> },
              { label: 'Fully Loaded CAC', val: kpis.fullyLoadedCac === null ? 'N/A' : formatCurrency(kpis.fullyLoadedCac), icon: <TrendingUp size={13} color="#0F172A" /> },
            ].map((item, idx) => (
              <div
                key={idx}
                style={{
                  borderLeft: idx > 0 ? '1px solid #F1F5F9' : 'none',
                  paddingLeft: idx > 0 ? 10 : 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600, color: '#64748B' }}>
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 800, color: item.val === 'N/A' ? '#94A3B8' : '#0F172A' }}>
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Performance Over Time + Conversions by Channel Donut (Image 2 Main Visual Grid) */}
          <div className="grid-2" style={{ gap: 16 }}>
            <ChartBox
              title="Performance Over Time"
              subtitle="Daily revenue (₹), CRM leads & website sessions across selected cohort"
              isEmpty={!charts.trafficTrend?.length}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.trafficTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#3452FF' }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue (₹)"
                    stroke="#3452FF"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="leads"
                    name="CRM Leads"
                    stroke="#0284C7"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="sessions"
                    name="Sessions"
                    stroke="#2440EB"
                    strokeWidth={1.8}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartBox>

            <DonutCard
              title="Leads & Conversions by Channel"
              subtitle="Distribution of attributed leads across active channels"
              centerValue={formatMetric(kpis.totalUniqueLeads ?? 0)}
              centerLabel="Total Leads"
              slices={leadDonutSlices}
              valueFormatter={(v) => formatMetric(v)}
            />
          </div>

          {/* Row 3: Spend by Channel Donut + Stepped Conversion Funnel + Attribution Insights (3 Columns like Image 2) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
              gap: 16,
            }}
          >
            <DonutCard
              title="Spend by Channel"
              subtitle="Paid advertising outlay share by channel"
              centerValue={formatCurrency(kpis.totalAdSpend ?? 0)}
              centerLabel="Total Spend"
              slices={spendDonutSlices}
              valueFormatter={(v) => formatCurrency(v)}
              emptyAction={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/attribution/roi')}
                >
                  Log Ad Spend
                </button>
              }
            />

            {/* Visual Conversion Funnel Card */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                    Conversion Funnel
                  </h3>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Traffic to Closed Won customer progression
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/attribution/funnel')}
                  style={{ color: '#3452FF', fontSize: 12, fontWeight: 700 }}
                >
                  Full Funnel <ArrowUpRight size={13} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {funnelTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="crm-grid-metric-pair"
                  >
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <div
                        style={{
                          width: tier.width,
                          height: 30,
                          background: tier.color,
                          borderRadius: 6,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          fontSize: 12,
                          fontWeight: 700,
                          transition: 'width 0.3s ease',
                        }}
                      >
                        {formatMetric(tier.count)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>
                        {tier.label}
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A' }}>
                        {formatMetric(tier.count)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Computed Attribution Insights Card */}
            <div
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
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                  Live Insights
                </h3>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Real-time highlights computed from your CRM data
                </div>
              </div>

              {realInsights.map((ins, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: ins.accentBg,
                      color: ins.accentColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <Activity size={14} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A' }}>
                      {ins.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>
                      {ins.sub}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(ins.link)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        marginTop: 4,
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: '#3452FF',
                        cursor: 'pointer',
                      }}
                    >
                      {ins.cta} →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Row 4: Full-Width Channel Performance Table (Matching Image 2 Bottom Table + Total Row) */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: 20,
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#0F172A' }}>
                  Channel Performance
                </h3>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                  Cross-channel attribution breakdown from traffic session to won customer & collected revenue
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/attribution/sources')}
              >
                Drill-Down Sources <ArrowUpRight size={13} />
              </button>
            </div>

            {channelRows.length === 0 ? (
              <div style={{ padding: 36, textAlign: 'center', color: '#64748B' }}>
                No channel activity recorded inside this date range yet.
              </div>
            ) : (
              <div className="table-wrapper">
                <div className="table-responsive">
                  <table className="table" style={{ minWidth: 920, fontVariantNumeric: 'tabular-nums' }}>
                    <thead>
                      <tr>
                        <th>Channel</th>
                        <th style={{ textAlign: 'right' }}>Spend</th>
                        <th style={{ textAlign: 'right' }}>Sessions</th>
                        <th style={{ textAlign: 'right' }}>Leads</th>
                        <th style={{ textAlign: 'right' }}>Qualified</th>
                        <th style={{ textAlign: 'right' }}>Won</th>
                        <th style={{ textAlign: 'right' }}>CPL</th>
                        <th style={{ textAlign: 'right' }}>Booked Rev</th>
                        <th style={{ textAlign: 'right' }}>Collected Rev</th>
                        <th style={{ textAlign: 'right' }}>ROAS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {channelRows.map((row, idx) => {
                        const badge = getChannelBadgeMeta(row.channel, row.label);
                        return (
                          <tr key={idx}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                <span
                                  style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 8,
                                    background: badge.bg,
                                    color: badge.color,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {badge.icon}
                                </span>
                                <strong style={{ color: '#0F172A' }}>{row.label}</strong>
                              </div>
                            </td>
                            <td style={{ textAlign: 'right' }}>{formatCurrency(row.spend || 0)}</td>
                            <td style={{ textAlign: 'right' }}>{formatMetric(row.sessions || 0)}</td>
                            <td style={{ textAlign: 'right' }}><strong>{formatMetric(row.leads || 0)}</strong></td>
                            <td style={{ textAlign: 'right' }}>{formatMetric(row.qualified || 0)}</td>
                            <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>{formatMetric(row.won || 0)}</td>
                            <td style={{ textAlign: 'right' }}>{row.cpl === null ? 'N/A' : formatCurrency(row.cpl)}</td>
                            <td style={{ textAlign: 'right' }}>{formatCurrency(row.bookedRevenue || 0)}</td>
                            <td style={{ textAlign: 'right', color: '#2440EB', fontWeight: 700 }}>
                              {formatCurrency(row.collectedRevenue || 0)}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span
                                style={{
                                  fontWeight: 700,
                                  color: row.roas === null ? '#94A3B8' : row.roas >= 1 ? '#3452FF' : '#D97706',
                                }}
                              >
                                {row.roas === null ? 'N/A' : `${row.roas}x`}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {/* Bold Total Row */}
                      <tr style={{ background: '#F5F7FF', fontWeight: 800 }}>
                        <td style={{ color: '#1D35C7' }}>Total</td>
                        <td style={{ textAlign: 'right' }}>{formatCurrency(kpis.totalAdSpend ?? 0)}</td>
                        <td style={{ textAlign: 'right' }}>{formatMetric(kpis.totalWebsiteSessions ?? 0)}</td>
                        <td style={{ textAlign: 'right' }}>{formatMetric(kpis.totalUniqueLeads ?? 0)}</td>
                        <td style={{ textAlign: 'right' }}>{formatMetric(kpis.qualifiedLeads ?? 0)}</td>
                        <td style={{ textAlign: 'right', color: '#3452FF' }}>{formatMetric(kpis.wonDeals ?? 0)}</td>
                        <td style={{ textAlign: 'right' }}>{kpis.cpl === null ? 'N/A' : formatCurrency(kpis.cpl)}</td>
                        <td style={{ textAlign: 'right' }}>{formatCurrency(kpis.bookedRevenue ?? 0)}</td>
                        <td style={{ textAlign: 'right', color: '#2440EB' }}>{formatCurrency(kpis.collectedRevenue ?? 0)}</td>
                        <td style={{ textAlign: 'right' }}>{kpis.roas === null ? 'N/A' : `${kpis.roas}x`}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Row 5: Top Campaigns Horizontal Bars + ROAS Over Time Mini Chart (Matching Image 2 Side Cards) */}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                    Top Campaigns Performance
                  </h3>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                    Ranked by leads & campaign ROAS across Meta, Google & UTM links
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/attribution/performance')}
                  style={{ color: '#3452FF', fontSize: 12, fontWeight: 700 }}
                >
                  All Campaigns <ArrowUpRight size={13} />
                </button>
              </div>

              {topCampaigns.length === 0 ? (
                <div style={{ padding: 36, textAlign: 'center', color: '#64748B', fontSize: 12.5 }}>
                  No campaign performance data for this cohort.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {topCampaigns.map((c, idx) => {
                    const metricVal = c.roas !== null ? c.roas : c.leads || 0;
                    const barPct = Math.max(8, Math.round((metricVal / maxCampVal) * 100));
                    return (
                      <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                          <span
                            style={{
                              fontWeight: 700,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: '68%',
                            }}
                            title={c.campaign}
                          >
                            {c.campaign}
                          </span>
                          <span style={{ fontWeight: 700, color: '#3452FF' }}>
                            {c.roas !== null ? `${c.roas}x ROAS` : `${c.leads} leads`}
                            {c.won > 0 ? ` • ${c.won} won` : ''}
                          </span>
                        </div>
                        <div
                          style={{
                            width: '100%',
                            height: 10,
                            borderRadius: 999,
                            background: '#F1F5F9',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${barPct}%`,
                              height: '100%',
                              borderRadius: 999,
                              background: RING_PALETTE[idx % RING_PALETTE.length],
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <ChartBox
              title="ROAS & Efficiency Over Time"
              subtitle="Daily return multiple (ROAS) and won conversions trend"
              isEmpty={!charts.trafficTrend?.length}
              rightTag={
                <span
                  style={{
                    background: '#EEF2FF',
                    border: '1px solid #C7D2FE',
                    color: '#2440EB',
                    fontWeight: 800,
                    fontSize: 12,
                    padding: '4px 10px',
                    borderRadius: 8,
                  }}
                >
                  {kpis.roas === null ? 'ROAS: N/A' : `${kpis.roas}x ROAS`}
                </span>
              }
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.trafficTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="roas"
                    name="Daily ROAS (x)"
                    stroke="#3452FF"
                    fill="#DBEAFE"
                    connectNulls
                  />
                  <Area
                    type="monotone"
                    dataKey="qualified"
                    name="Qualified Leads"
                    stroke="#4F46E5"
                    fill="#E0E7FF"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartBox>
          </div>

          {/* Expandable Deep-Dive Charts (Completes All 10 Required Master Prompt Charts) */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 16,
              padding: 16,
            }}
          >
            <button
              type="button"
              onClick={() => setShowDeepCharts((v) => !v)}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px 6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BarChart3 size={17} color="#3452FF" />
                <span style={{ fontWeight: 800, fontSize: 14.5, color: '#0F172A' }}>
                  Detailed Channel & Unit Economics Comparisons (CPL, CPQL, Spend vs Revenue, Qualified Ratio)
                </span>
              </div>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#3452FF', fontWeight: 700, fontSize: 12.5 }}>
                {showDeepCharts ? 'Hide Charts' : 'Show Detailed Charts'}
                {showDeepCharts ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </span>
            </button>

            {showDeepCharts && (
              <div className="grid-2" style={{ gap: 16, marginTop: 16 }}>
                <ChartBox
                  title="Leads by Normalized Source"
                  subtitle="Raw attributed source lead & qualified counts"
                  isEmpty={!charts.leadsBySource?.length}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={(charts.leadsBySource || []).slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="leads" name="Leads" fill="#3452FF" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="qualified" name="Qualified" fill="#0284C7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBox>

                <ChartBox
                  title="Qualified vs Total vs Won Comparison"
                  subtitle="Qualification depth by channel"
                  isEmpty={!charts.qualifiedComparison?.length}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={(charts.qualifiedComparison || []).slice(0, 7)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="totalLeads" name="Total Leads" fill="#94A3B8" />
                      <Bar dataKey="qualifiedLeads" name="Qualified" fill="#3452FF" />
                      <Bar dataKey="wonDeals" name="Won" fill="#D97706" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBox>

                <ChartBox
                  title="Advertising Spend vs Revenue (₹)"
                  subtitle="Ad spend outlay vs attributed revenue"
                  isEmpty={!charts.spendVsRevenue?.length}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={(charts.spendVsRevenue || []).slice(0, 7)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="spend" name="Ad Spend (₹)" fill="#DC2626" />
                      <Bar dataKey="revenue" name="Revenue (₹)" fill="#3452FF" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBox>

                <ChartBox
                  title="CPL vs CPQL Unit Cost Comparison (₹)"
                  subtitle="Cost Per Lead vs Cost Per Qualified Lead"
                  isEmpty={!charts.cplCpqlComparison?.some((r) => r.cpl !== null || r.cpql !== null)}
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={(charts.cplCpqlComparison || []).filter(
                        (r) => r.cpl !== null || r.cpql !== null,
                      )}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="cpl" name="CPL (₹)" fill="#D97706" />
                      <Bar dataKey="cpql" name="CPQL (₹)" fill="#0284C7" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBox>
              </div>
            )}
          </div>

          {/* Connected Attribution Ecosystem Tiles (Matches Screenshot Bottom Connectors in Emerald Theme) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: 10,
            }}
          >
            {[
              { label: 'Google Ads', sub: 'Auto-tag + Forms', icon: <Search size={18} color="#0284C7" />, path: '/attribution/sources' },
              { label: 'Meta Ads & IG', sub: 'Instant Forms + CAPI', icon: <Share2 size={18} color="#3452FF" />, path: '/attribution/integrations' },
              { label: 'Email & UTM', sub: 'Tracked Links', icon: <Mail size={18} color="#4F46E5" />, path: '/attribution/utm-builder' },
              { label: 'Web Analytics', sub: ga4Connected ? 'GA4 Connected' : '1st-Party Active', icon: <BarChart3 size={18} color="#D97706" />, path: '/attribution/integrations' },
              { label: 'CRM Pipeline', sub: `${kpis.totalUniqueLeads ?? 0} Cohort Leads`, icon: <Layers size={18} color="#1D35C7" />, path: '/attribution/leads' },
              { label: 'WhatsApp', sub: 'Campaign Attribution', icon: <MessageCircle size={18} color="#3452FF" />, path: '/attribution/sources' },
              { label: 'Search Console', sub: 'Isolated SEO', icon: <Globe size={18} color="#2440EB" />, path: '/attribution/sources' },
              { label: 'Offline / QR', sub: 'Tracked Collateral', icon: <QrCode size={18} color="#475569" />, path: '/attribution/utm-registry' },
            ].map((node, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => navigate(node.path)}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: 14,
                  padding: '14px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: '#F5F7FF',
                    border: '1px solid #EEF2FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {node.icon}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A' }}>{node.label}</div>
                <div style={{ fontSize: 11, color: '#64748B' }}>{node.sub}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
