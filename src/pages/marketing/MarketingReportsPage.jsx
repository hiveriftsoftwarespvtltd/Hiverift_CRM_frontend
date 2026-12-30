import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { marketingAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  FileSpreadsheet,
  Download,
  Filter,
  Lock,
  Layers,
  SlidersHorizontal,
  Users,
  CheckCircle2,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';

const STATUS_OPTIONS = ['New', 'Contacted', 'Interested', 'Follow-up', 'Hold', 'Cold', 'Lost', 'Converted', 'Invalid'];

const STATUS_BADGE_STYLES = {
  New: { background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' },
  Contacted: { background: '#ECFEFF', color: '#0E7490', border: '1px solid #A5F3FC' },
  Interested: { background: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD6FE' },
  'Follow-up': { background: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A' },
  Hold: { background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' },
  Cold: { background: '#E2E8F0', color: '#334155', border: '1px solid #CBD5E1' },
  Lost: { background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA' },
  Converted: { background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE' },
  Invalid: { background: '#FFF1F2', color: '#9F1239', border: '1px solid #FECDD3' },
};

export default function MarketingReportsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    startDate: searchParams.get('startDate') || '',
    endDate: searchParams.get('endDate') || '',
    source: searchParams.get('source') || '',
    platform: searchParams.get('platform') || '',
    status: searchParams.get('status') || '',
    campaignId: searchParams.get('campaignId') || '',
    campaignName: searchParams.get('campaignName') || '',
  });
  const [appliedFilters, setAppliedFilters] = useState({ ...filters });
  const [campaignOptions, setCampaignOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [tableSearch, setTableSearch] = useState('');
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [overallSummary, setOverallSummary] = useState(null);
  const [filteredSummary, setFilteredSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const searchMountedRef = useRef(false);

  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );
  const canExport = isAdmin || Boolean(user?.canExportMarketingReports);

  const fetchLeads = async (
    targetPage = page,
    activeFilters = filters,
    targetLimit = pageSize,
    refreshSummary = false,
    activeSearch = tableSearch,
  ) => {
    try {
      setLoading(true);
      const cleanFilters = Object.fromEntries(
        Object.entries(activeFilters).filter(([, v]) => v !== '' && v != null),
      );
      const trimmedSearch = String(activeSearch || '').trim();
      const cleanQuery = {
        page: targetPage,
        limit: targetLimit,
        ...cleanFilters,
        ...(trimmedSearch ? { search: trimmedSearch } : {}),
      };

      const requests = [marketingAPI.getLeads(cleanQuery)];
      const hasApiFilter = Object.keys(cleanFilters).length > 0 || Boolean(trimmedSearch);
      const summaryParams = {
        ...Object.fromEntries(
          Object.entries(cleanFilters).filter(([k]) => ['startDate', 'endDate', 'source', 'platform', 'campaignId'].includes(k)),
        ),
        ...(trimmedSearch ? { search: trimmedSearch } : {}),
      };

      if (refreshSummary || !filteredSummary) {
        requests.push(marketingAPI.getSummary(summaryParams));
      }

      const [leadsRes, summaryRes] = await Promise.all(requests);
      setData(leadsRes.data.data || { items: [], total: 0, totalPages: 1 });
      setAppliedFilters({ ...activeFilters });

      if (summaryRes?.data?.data) {
        setFilteredSummary(summaryRes.data.data);
        if (!hasApiFilter) {
          setOverallSummary(summaryRes.data.data);
        }
      }

      if (hasApiFilter && !overallSummary) {
        try {
          const baseRes = await marketingAPI.getSummary({});
          if (baseRes?.data?.data) setOverallSummary(baseRes.data.data);
        } catch {
          // Non-fatal fallback handled below
        }
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to load Marketing Leads',
        text: err.response?.data?.message || 'Unable to load anonymised lead records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    marketingAPI
      .getCampaigns()
      .then(({ data: resData }) => {
        const list = resData?.data || [];
        const uniqueMap = new Map();
        for (const item of list) {
          const val = item.campaign_id ? `id:${item.campaign_id}` : `name:${item.campaign_name}`;
          if (!uniqueMap.has(val)) {
            uniqueMap.set(val, {
              value: val,
              label: item.campaign_id
                ? `${item.campaign_name} (${item.campaign_id})`
                : `${item.campaign_name}`,
              campaignId: item.campaign_id || '',
              campaignName: item.campaign_id ? '' : item.campaign_name,
            });
          }
        }
        setCampaignOptions(Array.from(uniqueMap.values()));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const updated = {
      startDate: searchParams.get('startDate') || '',
      endDate: searchParams.get('endDate') || '',
      source: searchParams.get('source') || '',
      platform: searchParams.get('platform') || '',
      status: searchParams.get('status') || '',
      campaignId: searchParams.get('campaignId') || '',
      campaignName: searchParams.get('campaignName') || '',
    };
    setFilters(updated);
    setPage(1);
    fetchLeads(1, updated, pageSize, true);
  }, [searchParams]);

  const selectedCampaignValue = filters.campaignId
    ? `id:${filters.campaignId}`
    : filters.campaignName
      ? `name:${filters.campaignName}`
      : '';

  const handleExport = async () => {
    if (!canExport) return;
    try {
      setExporting(true);
      const clean = {
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== '' && v != null)),
        ...(tableSearch.trim() ? { search: tableSearch.trim() } : {}),
      };
      const response = await marketingAPI.exportCsv(clean);
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `marketing-lead-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Export Blocked',
        text: err.response?.data?.message || 'Export permission is required to download CSV reports.',
      });
    } finally {
      setExporting(false);
    }
  };

  // Server-side search across ALL matching dates/pages (debounced)
  useEffect(() => {
    if (!searchMountedRef.current) {
      searchMountedRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      setPage(1);
      fetchLeads(1, filters, pageSize, true, tableSearch);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableSearch]);

  const visibleItems = useMemo(() => {
    return data.items || [];
  }, [data.items]);

  const totalFilteredRecords = Number(data.total || 0);
  const totalBaselineLeads = Number(overallSummary?.totalLeads ?? filteredSummary?.totalLeads ?? totalFilteredRecords);
  const hasAnyFilter = Object.values(appliedFilters).some((v) => v !== '' && v != null);
  const filterRatioPct =
    totalBaselineLeads > 0
      ? Number(((totalFilteredRecords / totalBaselineLeads) * 100).toFixed(1))
      : 0;

  const statusBreakdown = filteredSummary?.statusBreakdown || {};
  const activePipelineCount =
    Number(statusBreakdown.New || 0) +
    Number(statusBreakdown.Contacted || 0) +
    Number(statusBreakdown.Interested || 0) +
    Number(statusBreakdown['Follow-up'] || 0);
  const convertedCount = Number(statusBreakdown.Converted || 0);
  const lostCount = Number(statusBreakdown.Lost || 0);
  const summaryTotalForRate = Number(filteredSummary?.totalLeads || totalFilteredRecords);
  const convRate =
    appliedFilters.status === 'Converted'
      ? 100
      : summaryTotalForRate > 0
        ? Number(((convertedCount / summaryTotalForRate) * 100).toFixed(2))
        : 0;

  const totalPages = Math.max(1, Number(data.totalPages || 1));
  const startEntry = totalFilteredRecords === 0 ? 0 : (page - 1) * pageSize + 1;
  const endEntry = Math.min(page * pageSize, totalFilteredRecords);

  const pageNumbers = useMemo(() => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  }, [totalPages, page]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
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
              <FileSpreadsheet size={21} color="#C7D2FE" />
              Marketing Lead Reports & Export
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
              ATTRIBUTION RECORDS
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Browse date-wise and campaign-wise tracking records with lead name & campaign attribution (contact details hidden).
          </p>
        </div>

        <div>
          {canExport ? (
            <button
              className="btn"
              style={{
                background: '#FFFFFF',
                color: '#1D35C7',
                border: 'none',
                borderRadius: 10,
                padding: '9px 16px',
                fontWeight: 700,
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              }}
              onClick={handleExport}
              disabled={exporting}
            >
              <Download size={16} />
              {exporting ? 'Exporting CSV...' : 'Export CSV Report'}
            </button>
          ) : (
            <span
              style={{
                background: 'rgba(254, 243, 199, 0.95)',
                color: '#92400E',
                padding: '8px 12px',
                borderRadius: 10,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              <Lock size={14} /> CSV Export Disabled (Ask Admin to enable export permission)
            </span>
          )}
        </div>
      </div>

      {/* Filters */}
      <div
        className="card"
        style={{
          padding: 16,
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          minWidth: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13, color: '#0F172A' }}>
            <Filter size={15} color="#3452FF" /> Report Filters
          </span>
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
            {hasAnyFilter
              ? `Filtered: ${totalFilteredRecords.toLocaleString('en-IN')} of ${totalBaselineLeads.toLocaleString('en-IN')} total leads (${filterRatioPct}%)`
              : `Total Records: ${totalFilteredRecords.toLocaleString('en-IN')} tracking leads`}
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: 12, alignItems: 'end' }}>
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
              onChange={(e) => setFilters({ ...filters, source: e.target.value, platform: '' })}
            >
              <option value="">All Sources</option>
              <option value="meta">Meta Ads</option>
              <option value="instagram">Instagram Ads</option>
              <option value="google">Google Ads</option>
              <option value="website">Website Forms</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Campaign</label>
            <select
              className="form-select"
              value={selectedCampaignValue}
              onChange={(e) => {
                const val = e.target.value;
                if (!val) {
                  setFilters({ ...filters, campaignId: '', campaignName: '' });
                } else if (val.startsWith('id:')) {
                  setFilters({ ...filters, campaignId: val.slice(3), campaignName: '' });
                } else if (val.startsWith('name:')) {
                  setFilters({ ...filters, campaignId: '', campaignName: val.slice(5) });
                }
              }}
            >
              <option value="">All Campaigns</option>
              {campaignOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Approved Status</label>
            <select
              className="form-select"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              const reset = { startDate: '', endDate: '', source: '', platform: '', status: '', campaignId: '', campaignName: '' };
              setFilters(reset);
              setTableSearch('');
              setPage(1);
              navigate('/marketing/reports', { replace: true });
              fetchLeads(1, reset, pageSize, true, '');
            }}
          >
            Reset
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setPage(1);
              fetchLeads(1, filters, pageSize, true);
            }}
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Total vs Filtered Summary Cards */}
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
              Total Tracking Leads
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {totalBaselineLeads.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>
              Overall attributed dataset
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
              Filtered Leads Out
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1D35C7', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {totalFilteredRecords.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: 13, fontWeight: 700, color: '#64748B' }}>/ {totalBaselineLeads.toLocaleString('en-IN')}</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#3452FF', marginTop: 2 }}>
              {hasAnyFilter ? `${filterRatioPct}% matched active filters` : 'Showing all tracking records'}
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
              Pipeline & Lost (Period)
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#1E3A8A', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
              {activePipelineCount.toLocaleString('en-IN')}{' '}
              <span style={{ fontSize: 12.5, fontWeight: 700, color: '#DC2626' }}>• {lostCount} Lost</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 2 }}>
              New: {statusBreakdown.New || 0} • Follow-up: {statusBreakdown['Follow-up'] || 0}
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
              {convertedCount}{' '}
              <span style={{ fontSize: 13, fontWeight: 800, color: '#6D28D9' }}>({convRate}%)</span>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>
              Baseline converted: {overallSummary?.statusBreakdown?.Converted ?? convertedCount}
            </div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 11, background: '#EDE9FE', color: '#6D28D9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={19} />
          </div>
        </div>
      </div>

      {/* DataTable Card */}
      <div
        className="card"
        style={{
          padding: 0,
          overflow: 'hidden',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          width: '100%',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', minWidth: 230, flex: '0 1 310px' }}>
              <Search
                size={14}
                color="#64748B"
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                type="text"
                className="form-input"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Search all leads by name, ID, campaign..."
                style={{ paddingLeft: 32, paddingRight: tableSearch ? 28 : 10, height: 35, fontSize: 12.5 }}
              />
              {tableSearch && (
                <button
                  type="button"
                  onClick={() => setTableSearch('')}
                  title="Clear table search"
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
            {tableSearch && (
              <span style={{ fontSize: 12, fontWeight: 600, color: '#2440EB' }}>
                {totalFilteredRecords.toLocaleString('en-IN')} matching lead{totalFilteredRecords === 1 ? '' : 's'} for "{tableSearch}"
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#2440EB', background: '#EEF2FF', border: '1px solid #C7D2FE', padding: '4px 10px', borderRadius: 999 }}>
              {totalFilteredRecords.toLocaleString('en-IN')} Matching Leads
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#475569' }}>
              <span>Rows:</span>
              <select
                className="form-select"
                value={pageSize}
                onChange={(e) => {
                  const nextLimit = Number(e.target.value);
                  setPageSize(nextLimit);
                  setPage(1);
                  fetchLeads(1, filters, nextLimit, false);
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

        <div className="table-responsive" style={{ width: '100%', overflowX: 'auto' }}>
          <table className="table" style={{ width: '100%', minWidth: 1120 }}>
            <thead style={{ background: '#F8FAFC' }}>
              <tr>
                <th style={{ whiteSpace: 'nowrap' }}>CRM Lead ID</th>
                <th style={{ whiteSpace: 'nowrap' }}>MKT Reference</th>
                <th style={{ whiteSpace: 'nowrap' }}>Lead Name</th>
                <th style={{ whiteSpace: 'nowrap' }}>Source / Platform</th>
                <th style={{ whiteSpace: 'nowrap' }}>Lead ID</th>
                <th style={{ whiteSpace: 'nowrap' }}>Campaign</th>
                <th style={{ whiteSpace: 'nowrap' }}>Ad Set / Ad</th>
                <th style={{ whiteSpace: 'nowrap' }}>Approved Status</th>
                <th style={{ whiteSpace: 'nowrap' }}>Lost Remark</th>
                <th style={{ whiteSpace: 'nowrap' }}>Created At</th>
                <th style={{ whiteSpace: 'nowrap' }}>Status Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 36 }}>
                    <div className="loading-spinner" style={{ margin: '0 auto 8px' }} />
                    Loading tracking records...
                  </td>
                </tr>
              ) : visibleItems.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No lead tracking records found.
                  </td>
                </tr>
              ) : (
                visibleItems.map((row) => (
                  <tr key={row.crm_lead_id}>
                    <td style={{ fontWeight: 700, whiteSpace: 'nowrap', color: '#2440EB' }}>{row.crm_lead_id}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, whiteSpace: 'nowrap' }}>{row.marketing_reference}</td>
                    <td
                      style={{
                        fontWeight: 600,
                        color: '#0F172A',
                        maxWidth: 190,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={row.lead_name || ''}
                    >
                      {row.lead_name || '—'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{row.source}</span>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{row.platform}</div>
                    </td>
                    <td
                      style={{
                        fontFamily: 'monospace',
                        fontSize: 11.5,
                        color: row.platform_lead_id ? '#0F172A' : 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {row.platform_lead_id || '—'}
                    </td>
                    <td style={{ minWidth: 165 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{row.campaign_name || 'Unattributed'}</div>
                      {row.campaign_id && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ID: {row.campaign_id}</div>}
                    </td>
                    <td style={{ minWidth: 150 }}>
                      <div style={{ fontSize: 12 }}>{row.adset_name || row.adset_id || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{row.ad_name || row.ad_id || ''}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span
                        className="badge"
                        style={{
                          fontSize: 11.5,
                          fontWeight: 600,
                          padding: '4px 10px',
                          borderRadius: 999,
                          ...(STATUS_BADGE_STYLES[row.current_status] || {
                            background: '#F1F5F9',
                            color: '#334155',
                          }),
                        }}
                      >
                        {row.current_status}
                      </span>
                    </td>
                    <td
                      style={{
                        minWidth: 165,
                        maxWidth: 230,
                        whiteSpace: 'normal',
                        lineHeight: 1.35,
                        fontSize: 12,
                        color: row.lost_reason ? '#991B1B' : 'var(--text-muted)',
                        fontWeight: row.lost_reason ? 600 : 400,
                      }}
                      title={row.lost_reason || ''}
                    >
                      {row.lost_reason ? (
                        <span
                          style={{
                            display: 'inline-block',
                            background: '#FEF2F2',
                            border: '1px solid #FECACA',
                            borderRadius: 8,
                            padding: '3px 8px',
                          }}
                        >
                          {row.lost_reason}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                      {row.lead_created_at ? new Date(row.lead_created_at).toLocaleString('en-IN') : '—'}
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                      {row.status_updated_at ? new Date(row.status_updated_at).toLocaleString('en-IN') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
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
            <strong style={{ color: '#2440EB', fontWeight: 800 }}>{totalFilteredRecords.toLocaleString('en-IN')}</strong> entries{' '}
            {hasAnyFilter && (
              <span style={{ color: '#64748B' }}>
                (filtered from {totalBaselineLeads.toLocaleString('en-IN')} total leads • {filterRatioPct}%)
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={page <= 1}
              onClick={() => {
                const next = Math.max(1, page - 1);
                setPage(next);
                fetchLeads(next, filters, pageSize, false);
              }}
              style={{
                padding: '5px 10px',
                fontSize: 12,
                fontWeight: 700,
                opacity: page <= 1 ? 0.45 : 1,
                cursor: page <= 1 ? 'not-allowed' : 'pointer',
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
                  className={`btn btn-sm ${page === p ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => {
                    setPage(p);
                    fetchLeads(p, filters, pageSize, false);
                  }}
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
              disabled={page >= totalPages}
              onClick={() => {
                const next = Math.min(totalPages, page + 1);
                setPage(next);
                fetchLeads(next, filters, pageSize, false);
              }}
              style={{
                padding: '5px 10px',
                fontSize: 12,
                fontWeight: 700,
                opacity: page >= totalPages ? 0.45 : 1,
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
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
