import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketingAPI } from '../../api';
import {
  BarChart3,
  Filter,
  ExternalLink,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Users,
  CheckCircle2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_COLUMNS = [
  { key: 'New', label: 'New', color: '#1D4ED8' },
  { key: 'Contacted', label: 'Contacted', color: '#0E7490' },
  { key: 'Interested', label: 'Interested', color: '#6D28D9' },
  { key: 'Follow-up', label: 'Follow-up', color: '#B45309' },
  { key: 'Hold', label: 'Hold', color: '#475569' },
  { key: 'Cold', label: 'Cold', color: '#334155' },
  { key: 'Lost', label: 'Lost', color: '#DC2626' },
  { key: 'Converted', label: 'Converted', color: '#3452FF', bold: true },
  { key: 'Invalid', label: 'Invalid', color: '#9F1239' },
];

const computeAggregates = (list) => {
  const sums = {
    campaigns: list.length,
    totalLeads: 0,
    New: 0,
    Contacted: 0,
    Interested: 0,
    'Follow-up': 0,
    Hold: 0,
    Cold: 0,
    Lost: 0,
    Converted: 0,
    Invalid: 0,
  };

  for (const item of list) {
    sums.totalLeads += Number(item.totalLeads || 0);
    for (const col of STATUS_COLUMNS) {
      sums[col.key] += Number(item.statusCounts?.[col.key] || 0);
    }
  }

  sums.conversionRate =
    sums.totalLeads > 0 ? Number(((sums.Converted / sums.totalLeads) * 100).toFixed(2)) : 0;

  return sums;
};

export default function MarketingCampaignPerformancePage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ startDate: '', endDate: '', source: '' });
  const [appliedFilters, setAppliedFilters] = useState({ startDate: '', endDate: '', source: '' });
  const [campaigns, setCampaigns] = useState([]);
  const [overallTotals, setOverallTotals] = useState(null);
  const [loading, setLoading] = useState(true);

  // DataTable local state: search, sort, page, pageSize
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'totalLeads', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const loadCampaigns = async (active = filters) => {
    try {
      setLoading(true);
      const clean = Object.fromEntries(Object.entries(active).filter(([, v]) => v !== ''));
      const hasApiFilter = Object.keys(clean).length > 0;
      const { data } = await marketingAPI.getCampaigns(clean);
      const list = data.data || [];
      setCampaigns(list);
      setAppliedFilters({ ...active });
      setCurrentPage(1);

      if (!hasApiFilter) {
        setOverallTotals(computeAggregates(list));
      } else if (!overallTotals) {
        // Fetch unfiltered baseline once so "filtered out of total" counts are always accurate
        try {
          const baseRes = await marketingAPI.getCampaigns({});
          setOverallTotals(computeAggregates(baseRes.data?.data || []));
        } catch {
          setOverallTotals(computeAggregates(list));
        }
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load Campaign Performance',
        text: err.response?.data?.message || 'Unable to fetch campaign metrics.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns({ startDate: '', endDate: '', source: '' });
  }, []);

  const openCampaignLeads = (campaign) => {
    const params = new URLSearchParams();
    if (appliedFilters.startDate) params.set('startDate', appliedFilters.startDate);
    if (appliedFilters.endDate) params.set('endDate', appliedFilters.endDate);
    if (campaign.source) params.set('source', campaign.source);
    if (campaign.platform) params.set('platform', campaign.platform);
    if (campaign.campaign_id) {
      params.set('campaignId', campaign.campaign_id);
    } else if (campaign.campaign_name) {
      params.set('campaignName', campaign.campaign_name);
    }
    navigate(`/marketing/reports?${params.toString()}`);
  };

  // Search filter + sort inside DataTable
  const processedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const searched = q
      ? campaigns.filter((c) => {
          const hay = [
            c.source,
            c.platform,
            c.campaign_name,
            c.campaign_id,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        })
      : campaigns;

    const getSortValue = (row, key) => {
      if (key === 'source') return (row.source || '').toLowerCase();
      if (key === 'campaign_name') return (row.campaign_name || '').toLowerCase();
      if (key === 'totalLeads') return Number(row.totalLeads || 0);
      if (key === 'conversionRate') return Number(row.conversionRate || 0);
      return Number(row.statusCounts?.[key] || 0);
    };

    const sorted = [...searched].sort((a, b) => {
      const valA = getSortValue(a, sortConfig.key);
      const valB = getSortValue(b, sortConfig.key);
      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortConfig.direction === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
    });

    return sorted;
  }, [campaigns, searchQuery, sortConfig]);

  const tableTotals = useMemo(() => computeAggregates(processedRows), [processedRows]);
  const apiFilteredTotals = useMemo(() => computeAggregates(campaigns), [campaigns]);
  const baselineTotals = overallTotals || apiFilteredTotals;

  const totalItems = processedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return processedRows.slice(start, start + pageSize);
  }, [processedRows, safePage, pageSize]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
    setCurrentPage(1);
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown size={11} style={{ opacity: 0.4, marginLeft: 3, verticalAlign: 'middle' }} />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp size={11} style={{ color: '#3452FF', marginLeft: 3, verticalAlign: 'middle' }} />
    ) : (
      <ArrowDown size={11} style={{ color: '#3452FF', marginLeft: 3, verticalAlign: 'middle' }} />
    );
  };

  const hasAnyFilter =
    Boolean(appliedFilters.startDate || appliedFilters.endDate || appliedFilters.source) ||
    Boolean(searchQuery.trim());

  const startEntry = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endEntry = Math.min(safePage * pageSize, totalItems);

  const pageNumbers = useMemo(() => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= safePage - 1 && i <= safePage + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  }, [totalPages, safePage]);

  const leadFilterPct =
    baselineTotals.totalLeads > 0
      ? Number(((tableTotals.totalLeads / baselineTotals.totalLeads) * 100).toFixed(1))
      : 0;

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
              <BarChart3 size={21} color="#C7D2FE" />
              Campaign Performance Breakdown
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
              FUNNEL ATTRIBUTION
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Compare anonymised lead volume, pipeline progression, and conversion rate across every ad campaign.
          </p>
        </div>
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13, color: '#0F172A' }}>
            <Filter size={15} color="#3452FF" /> Filter Campaigns
          </div>
          {hasAnyFilter && (
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: '#EEF2FF',
                color: '#2440EB',
                border: '1px solid #C7D2FE',
              }}
            >
              Filtered: {tableTotals.campaigns} of {baselineTotals.campaigns} campaigns • {tableTotals.totalLeads} of {baselineTotals.totalLeads} leads ({leadFilterPct}%)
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
            <label className="form-label">Source</label>
            <select
              className="form-select"
              value={filters.source}
              onChange={(e) => setFilters({ ...filters, source: e.target.value })}
            >
              <option value="">All Sources</option>
              <option value="meta">Meta Ads</option>
              <option value="instagram">Instagram Ads</option>
              <option value="google">Google Ads</option>
              <option value="website">Website Forms</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1, height: 38 }} onClick={() => loadCampaigns(filters)}>
              Apply Filters
            </button>
            <button
              className="btn btn-secondary btn-sm"
              style={{ height: 38 }}
              onClick={() => {
                const reset = { startDate: '', endDate: '', source: '' };
                setFilters(reset);
                setSearchQuery('');
                loadCampaigns(reset);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Clear Total vs Filtered Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
        <div
          className="card"
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            border: '1px solid #E2E8F0',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Total Campaigns
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {baselineTotals.campaigns}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>
              {baselineTotals.totalLeads.toLocaleString('en-IN')} overall total leads
            </div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Layers size={19} />
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            border: '1px solid #C7D2FE',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #EEF2FF 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#2440EB', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Filtered Campaigns
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1D35C7', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {tableTotals.campaigns}{' '}
              <span style={{ fontSize: 13, fontWeight: 700, color: '#64748B' }}>/ {baselineTotals.campaigns}</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#3452FF', marginTop: 2 }}>
              {hasAnyFilter ? 'Matching active filters' : 'Showing all campaigns'}
            </div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#DBEAFE', color: '#2440EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <SlidersHorizontal size={19} />
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            border: '1px solid #BFDBFE',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#1D4ED8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Filtered Leads Out
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1E3A8A', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {tableTotals.totalLeads.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: 13, fontWeight: 700, color: '#64748B' }}>/ {baselineTotals.totalLeads.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 2 }}>
              New: {tableTotals.New} • Active: {tableTotals.Contacted + tableTotals.Interested + tableTotals['Follow-up']} • Lost: {tableTotals.Lost}
            </div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#DBEAFE', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Users size={19} />
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '14px 16px',
            borderRadius: 14,
            border: '1px solid #DDD6FE',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F3FF 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#6D28D9', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Converted & Conv. Rate
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#3452FF', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {tableTotals.Converted}{' '}
              <span style={{ fontSize: 13, fontWeight: 800, color: '#6D28D9' }}>({tableTotals.conversionRate}%)</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>
              Overall baseline: {baselineTotals.Converted} ({baselineTotals.conversionRate}%)
            </div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EDE9FE', color: '#6D28D9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={19} />
          </div>
        </div>
      </div>

      {/* Campaign DataTable Card */}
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
        {/* DataTable Toolbar */}
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid #E2E8F0',
            background: '#F8FAFC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: '1 1 320px' }}>
            <div style={{ position: 'relative', minWidth: 240, flex: '0 1 320px' }}>
              <Search
                size={14}
                color="#64748B"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                type="text"
                className="form-input"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search campaign name, ID, source..."
                style={{ paddingLeft: 32, paddingRight: searchQuery ? 28 : 10, height: 35, fontSize: 12.5 }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }}
                  title="Clear search"
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: 2,
                    display: 'flex',
                  }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>
              Click any campaign row to inspect leads in Marketing Reports.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#2440EB', background: '#EEF2FF', border: '1px solid #C7D2FE', padding: '4px 10px', borderRadius: 999 }}>
              {tableTotals.campaigns} Campaigns • {tableTotals.totalLeads} Leads
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#475569' }}>
              <span>Rows:</span>
              <select
                className="form-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', height: 32, padding: '2px 26px 2px 10px', fontSize: 12, fontWeight: 700 }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>

        <div className="table-container" style={{ overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', tableLayout: 'auto' }}>
            <thead>
              <tr>
                <th
                  onClick={() => handleSort('source')}
                  style={{ padding: '10px 8px', fontSize: 11, whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }}
                >
                  Source {renderSortIcon('source')}
                </th>
                <th
                  onClick={() => handleSort('campaign_name')}
                  style={{ padding: '10px 8px', fontSize: 11, minWidth: 175, cursor: 'pointer', userSelect: 'none' }}
                >
                  Campaign {renderSortIcon('campaign_name')}
                </th>
                <th
                  onClick={() => handleSort('totalLeads')}
                  style={{ padding: '10px 6px', fontSize: 11, textAlign: 'center', whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }}
                >
                  Total {renderSortIcon('totalLeads')}
                </th>
                {STATUS_COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    style={{ padding: '10px 6px', fontSize: 11, textAlign: 'center', whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }}
                  >
                    {col.label} {renderSortIcon(col.key)}
                  </th>
                ))}
                <th
                  onClick={() => handleSort('conversionRate')}
                  style={{ padding: '10px 8px', fontSize: 11, textAlign: 'right', whiteSpace: 'nowrap', cursor: 'pointer', userSelect: 'none' }}
                >
                  Conv. % {renderSortIcon('conversionRate')}
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={13} style={{ textAlign: 'center', padding: 36 }}>
                    <div className="loading-spinner" style={{ margin: '0 auto 8px' }} />
                    Loading campaigns...
                  </td>
                </tr>
              ) : paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={13} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No campaign records match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((c, idx) => (
                  <tr
                    key={`${c.source}-${c.platform}-${c.campaign_id || idx}`}
                    onClick={() => openCampaignLeads(c)}
                    title="Click to inspect anonymised leads for this campaign"
                    style={{ cursor: 'pointer', transition: 'background 0.15s ease' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '';
                    }}
                  >
                    <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5, textTransform: 'capitalize' }}>{c.source}</div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{c.platform}</div>
                    </td>
                    <td style={{ padding: '10px 8px', maxWidth: 240 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: 1.35, wordBreak: 'break-word', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span>{c.campaign_name}</span>
                        <ExternalLink size={12} color="var(--primary)" style={{ flexShrink: 0 }} />
                      </div>
                      {c.campaign_id ? (
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>ID: {c.campaign_id}</div>
                      ) : (
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>No campaign ID tagged</div>
                      )}
                    </td>
                    <td style={{ padding: '10px 6px', textAlign: 'center', fontWeight: 800, fontSize: 12.5, fontVariantNumeric: 'tabular-nums' }}>
                      {c.totalLeads}
                    </td>
                    {STATUS_COLUMNS.map((col) => (
                      <td
                        key={col.key}
                        style={{
                          padding: '10px 6px',
                          textAlign: 'center',
                          fontSize: 12.5,
                          fontWeight: col.bold ? 700 : 500,
                          color: col.bold ? col.color : undefined,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {c.statusCounts?.[col.key] ?? 0}
                      </td>
                    ))}
                    <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 700, fontSize: 12.5, color: '#2563EB', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                      {c.conversionRate}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {!loading && processedRows.length > 0 && (
              <tfoot>
                <tr style={{ background: '#F1F5F9', borderTop: '2px solid #CBD5E1' }}>
                  <td colSpan={2} style={{ padding: '10px 8px', fontSize: 12, fontWeight: 800, color: '#0F172A' }}>
                    Filtered Total ({tableTotals.campaigns} {tableTotals.campaigns === 1 ? 'campaign' : 'campaigns'})
                  </td>
                  <td style={{ padding: '10px 6px', textAlign: 'center', fontWeight: 900, fontSize: 12.5, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                    {tableTotals.totalLeads}
                  </td>
                  {STATUS_COLUMNS.map((col) => (
                    <td
                      key={`total-${col.key}`}
                      style={{
                        padding: '10px 6px',
                        textAlign: 'center',
                        fontWeight: 800,
                        fontSize: 12.5,
                        color: col.bold ? '#3452FF' : '#334155',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {tableTotals[col.key]}
                    </td>
                  ))}
                  <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 900, fontSize: 12.5, color: '#1D4ED8', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {tableTotals.conversionRate}%
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Always-Visible DataTable Pagination Bar */}
        <div
          style={{
            background: '#FFFFFF',
            borderTop: '1px solid #E2E8F0',
            padding: '12px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 12.5, color: '#475569', fontWeight: 600 }}>
            Showing <strong style={{ color: '#0F172A' }}>{startEntry}</strong> to{' '}
            <strong style={{ color: '#0F172A' }}>{endEntry}</strong> of{' '}
            <strong style={{ color: '#2440EB', fontWeight: 800 }}>{totalItems}</strong> campaigns{' '}
            <span style={{ color: '#64748B' }}>
              ({tableTotals.totalLeads} leads
              {hasAnyFilter ? ` • filtered from ${baselineTotals.campaigns} total campaigns / ${baselineTotals.totalLeads} total leads` : ''})
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{
                padding: '5px 10px',
                fontSize: 12,
                fontWeight: 700,
                opacity: safePage <= 1 ? 0.45 : 1,
                cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <ChevronLeft size={14} /> Previous
            </button>

            {pageNumbers.map((p, idx) =>
              p === '...' ? (
                <span key={`dots-${idx}`} style={{ padding: '0 4px', color: '#94A3B8', fontSize: 12 }}>
                  ...
                </span>
              ) : (
                <button
                  key={`page-${p}`}
                  type="button"
                  className={`btn btn-sm ${safePage === p ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setCurrentPage(p)}
                  style={{
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                    borderRadius: 6,
                    minWidth: 30,
                  }}
                >
                  {p}
                </button>
              ),
            )}

            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              style={{
                padding: '5px 10px',
                fontSize: 12,
                fontWeight: 700,
                opacity: safePage >= totalPages ? 0.45 : 1,
                cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
