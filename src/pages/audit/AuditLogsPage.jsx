import { useState, useEffect, useMemo } from 'react';
import api from '../../api/axios';
import {
  ClipboardList,
  ShieldCheck,
  Search,
  RefreshCw,
  Download,
  Eye,
  X,
  Activity,
  Layers,
  Users,
  Clock,
  RotateCcw,
} from 'lucide-react';
import PaginationControls from '../../components/common/PaginationControls';

const formatIstTimestamp = (value) => {
  if (!value) return { date: '—', time: '' };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '' };
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }),
  };
};

const getIstYmd = (value = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(value));

const getActionBadgeStyle = (action = '') => {
  const a = String(action).toLowerCase();
  if (a.includes('delete') || a.includes('disconnect') || a.includes('fail') || a.includes('block') || a.includes('remove')) {
    return { background: '#FEF2F2', color: '#B91C1C', border: '1px solid #FECACA' };
  }
  if (a.includes('create') || a.includes('connect') || a.includes('link') || a.includes('approve') || a.includes('export')) {
    return { background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE' };
  }
  if (a.includes('update') || a.includes('sync') || a.includes('edit')) {
    return { background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE' };
  }
  return { background: '#F5F3FF', color: '#5B21B6', border: '1px solid #DDD6FE' };
};

const getModuleBadgeStyle = (mod = '') => {
  const m = String(mod).toLowerCase();
  if (m.includes('attribution') || m.includes('marketing')) {
    return { background: '#EEF2FF', color: '#1D35C7', border: '1px solid #C7D2FE' };
  }
  if (m.includes('google') || m.includes('sheet')) {
    return { background: '#F5F7FF', color: '#2440EB', border: '1px solid #C7D2FE' };
  }
  if (m.includes('auth') || m.includes('user')) {
    return { background: '#EEF2FF', color: '#3730A3', border: '1px solid #C7D2FE' };
  }
  return { background: '#F8FAFC', color: '#334155', border: '1px solid #E2E8F0' };
};

const formatActionLabel = (action = '') =>
  String(action || 'EVENT')
    .replace(/_/g, ' ')
    .toUpperCase();

const escapeCsv = (val) => {
  if (val === null || val === undefined) return '';
  let s = String(val);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [serverTotal, setServerTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [auditPage, setAuditPage] = useState(1);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState(null);
  const itemsPerPage = 15;

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    try {
      const { data } = await api.get('/audit', { params: { limit: 250 } });
      setLogs(data?.data?.logs || []);
      setServerTotal(data?.data?.total ?? (data?.data?.logs || []).length);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const moduleOptions = useMemo(() => {
    const set = new Set();
    for (const l of logs) {
      if (l.module) set.add(String(l.module).toLowerCase());
    }
    return Array.from(set).sort();
  }, [logs]);

  const actionOptions = useMemo(() => {
    const set = new Set();
    for (const l of logs) {
      if (l.action) set.add(String(l.action));
    }
    return Array.from(set).sort();
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (moduleFilter !== 'all' && String(l.module || '').toLowerCase() !== moduleFilter) {
        return false;
      }
      if (actionFilter !== 'all' && String(l.action || '') !== actionFilter) {
        return false;
      }
      if (q) {
        const haystack = [
          l.user?.name,
          l.user?.email,
          l.action,
          l.module,
          l.description,
          l.recordId,
          l.ip,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [logs, search, moduleFilter, actionFilter]);

  const kpis = useMemo(() => {
    const todayYmd = getIstYmd();
    let todayCount = 0;
    const actors = new Set();
    for (const l of logs) {
      if (l.createdAt && getIstYmd(l.createdAt) === todayYmd) {
        todayCount++;
      }
      if (l.user?._id || l.user?.email || l.user?.name) {
        actors.add(String(l.user._id || l.user.email || l.user.name));
      }
    }
    return {
      totalEvents: serverTotal || logs.length,
      todayCount,
      moduleCount: moduleOptions.length,
      actorCount: actors.size,
    };
  }, [logs, serverTotal, moduleOptions]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / itemsPerPage));
  const currentLogs = filteredLogs.slice((auditPage - 1) * itemsPerPage, auditPage * itemsPerPage);

  const handleResetFilters = () => {
    setSearch('');
    setModuleFilter('all');
    setActionFilter('all');
    setAuditPage(1);
  };

  const handleExportCsv = () => {
    const headers = ['Timestamp (IST)', 'User', 'Email', 'Action', 'Module', 'Record ID', 'IP', 'Description'];
    const rows = filteredLogs.map((l) => {
      const ts = formatIstTimestamp(l.createdAt);
      return [
        `${ts.date} ${ts.time}`,
        l.user?.name || 'System',
        l.user?.email || '',
        l.action || '',
        l.module || '',
        l.recordId || '',
        l.ip || '',
        l.description || '',
      ]
        .map(escapeCsv)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-security-logs-${getIstYmd()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      {/* Emerald Hero Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 18,
          padding: '20px 24px',
          color: '#FFFFFF',
          boxShadow: '0 8px 24px rgba(52, 82, 255, 0.16)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              color: '#EEF2FF',
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 8,
            }}
          >
            <ShieldCheck size={12} /> SECURITY & GOVERNANCE
          </span>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
            Audit Trail & Security Logs
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'rgba(238, 242, 255, 0.88)' }}>
            Immutable ledger of integration changes, configuration updates, exports & system actions.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fetchAuditLogs(true)}
            disabled={refreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid rgba(255, 255, 255, 0.28)',
              background: 'rgba(255, 255, 255, 0.14)',
              color: '#FFFFFF',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: refreshing ? 'wait' : 'pointer',
            }}
          >
            <RefreshCw size={14} className={refreshing ? 'spinner' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredLogs.length === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '9px 15px',
              borderRadius: 10,
              border: 'none',
              background: '#FFFFFF',
              color: '#1D35C7',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: filteredLogs.length === 0 ? 'not-allowed' : 'pointer',
              opacity: filteredLogs.length === 0 ? 0.6 : 1,
            }}
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        {[
          {
            label: 'Total Security Events',
            value: kpis.totalEvents.toLocaleString('en-IN'),
            sub: `Showing ${filteredLogs.length} matching records`,
            accent: '#3452FF',
            bg: '#EEF2FF',
            icon: <Activity size={17} />,
          },
          {
            label: 'Logged Today (IST)',
            value: kpis.todayCount.toLocaleString('en-IN'),
            sub: 'Actions recorded since 12:00 AM IST',
            accent: '#0284C7',
            bg: '#EFF6FF',
            icon: <Clock size={17} />,
          },
          {
            label: 'Monitored Modules',
            value: kpis.moduleCount,
            sub: 'Distinct CRM & integration scopes',
            accent: '#7C3AED',
            bg: '#F5F3FF',
            icon: <Layers size={17} />,
          },
          {
            label: 'Active Actors',
            value: kpis.actorCount,
            sub: 'Authenticated users with audit events',
            accent: '#D97706',
            bg: '#FFFBEB',
            icon: <Users size={17} />,
          },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: `3px solid ${card.accent}`,
              borderRadius: 14,
              padding: '15px 18px',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {card.label}
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A', marginTop: 4, lineHeight: 1.1 }}>
                {card.value}
              </div>
              <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 5 }}>
                {card.sub}
              </div>
            </div>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: card.bg,
                color: card.accent,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {card.icon}
            </span>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 14,
          padding: '14px 16px',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 260px', minWidth: 220 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94A3B8',
            }}
          />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: 36, fontSize: 13 }}
            placeholder="Search by user, action, module, description, record ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setAuditPage(1);
            }}
          />
        </div>

        <select
          className="form-select"
          style={{ width: 200, fontSize: 13, fontWeight: 600 }}
          value={moduleFilter}
          onChange={(e) => {
            setModuleFilter(e.target.value);
            setAuditPage(1);
          }}
        >
          <option value="all">All Modules</option>
          {moduleOptions.map((m) => (
            <option key={m} value={m}>
              {m.replace(/_/g, ' ').toUpperCase()}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 240, fontSize: 13, fontWeight: 600 }}
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setAuditPage(1);
          }}
        >
          <option value="all">All Action Types</option>
          {actionOptions.map((a) => (
            <option key={a} value={a}>
              {formatActionLabel(a)}
            </option>
          ))}
        </select>

        {(search || moduleFilter !== 'all' || actionFilter !== 'all') && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleResetFilters}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <RotateCcw size={13} /> Reset
          </button>
        )}
      </div>

      {/* Audit Table */}
      <div className="table-wrapper">
        {loading ? (
          <div style={{ padding: 56, textAlign: 'center', color: '#64748B' }}>
            <div className="loading-spinner" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontSize: 13, fontWeight: 600 }}>Loading audit trail...</div>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="empty-state" style={{ padding: 56 }}>
            <ClipboardList size={38} color="#94A3B8" />
            <h3 style={{ marginTop: 10 }}>No Audit Logs Found</h3>
            <p style={{ color: '#64748B' }}>
              {logs.length > 0
                ? 'No events matched your search or module filters.'
                : 'System activities like status changes and integrations will appear here.'}
            </p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Timestamp (IST)</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Module</th>
                    <th>Description</th>
                    <th style={{ textAlign: 'right' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {currentLogs.map((l) => {
                    const ts = formatIstTimestamp(l.createdAt);
                    const userName = l.user?.name || 'System';
                    const hasPayload = Boolean(l.oldValue || l.newValue || l.recordId || l.ip);
                    return (
                      <tr key={l._id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 600, color: '#0F172A', fontSize: 12.5 }}>{ts.date}</div>
                          <div style={{ fontSize: 11.5, color: '#64748B' }}>{ts.time}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <span
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: '50%',
                                background: '#EEF2FF',
                                color: '#2440EB',
                                border: '1px solid #C7D2FE',
                                fontWeight: 800,
                                fontSize: 12,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {userName.charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 13 }}>{userName}</div>
                              <div style={{ fontSize: 11, color: '#64748B' }}>
                                {l.user?.email || (l.user?.role ? String(l.user.role).toUpperCase() : 'Automated')}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '4px 10px',
                              borderRadius: 999,
                              letterSpacing: '0.02em',
                              ...getActionBadgeStyle(l.action),
                            }}
                            title={l.action}
                          >
                            {formatActionLabel(l.action)}
                          </span>
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '3px 9px',
                              borderRadius: 8,
                              ...getModuleBadgeStyle(l.module),
                            }}
                          >
                            {String(l.module || 'SYSTEM').replace(/_/g, ' ').toUpperCase()}
                          </span>
                        </td>
                        <td style={{ maxWidth: 420, whiteSpace: 'normal', lineHeight: 1.4 }}>
                          <div style={{ fontSize: 13, color: '#1E293B', fontWeight: 500 }}>
                            {l.description || '—'}
                          </div>
                          {(l.recordId || l.ip) && (
                            <div style={{ display: 'flex', gap: 10, marginTop: 3, fontSize: 11, color: '#64748B', fontFamily: 'monospace' }}>
                              {l.recordId && <span>Target: {l.recordId}</span>}
                              {l.ip && <span>IP: {l.ip}</span>}
                            </div>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedLog(l)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            title={hasPayload ? 'Inspect full change log' : 'View event details'}
                          >
                            <Eye size={13} /> Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={auditPage}
                totalPages={totalPages}
                totalItems={filteredLogs.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setAuditPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Audit Event Inspector Modal */}
      {selectedLog && (
        <div className="modal-overlay" onClick={() => setSelectedLog(null)}>
          <div className="modal modal-md" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShieldCheck size={18} color="#3452FF" />
                <h3 className="modal-title">Audit Event Details</h3>
              </div>
              <button type="button" className="modal-close" onClick={() => setSelectedLog(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 12,
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: 12,
                  padding: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>ACTOR</div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', marginTop: 2 }}>
                    {selectedLog.user?.name || 'System'}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>{selectedLog.user?.email || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>TIMESTAMP (IST)</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginTop: 2 }}>
                    {formatIstTimestamp(selectedLog.createdAt).date}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    {formatIstTimestamp(selectedLog.createdAt).time}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>ACTION & MODULE</div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: '#2440EB', marginTop: 2 }}>
                    {formatActionLabel(selectedLog.action)}
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    Module: {String(selectedLog.module || 'system').toUpperCase()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#64748B', fontWeight: 700 }}>TARGET & IP</div>
                  <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#0F172A', marginTop: 2 }}>
                    ID: {selectedLog.recordId || '—'}
                  </div>
                  <div style={{ fontSize: 12, fontFamily: 'monospace', color: '#64748B' }}>
                    IP: {selectedLog.ip || '—'}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
                  DESCRIPTION
                </div>
                <div style={{ fontSize: 13.5, color: '#0F172A', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 12px' }}>
                  {selectedLog.description || '—'}
                </div>
              </div>

              {selectedLog.oldValue !== undefined && (
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#B91C1C', marginBottom: 4 }}>
                    PREVIOUS VALUE
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: 12,
                      borderRadius: 10,
                      background: '#FEF2F2',
                      border: '1px solid #FECACA',
                      color: '#7F1D1D',
                      fontSize: 12,
                      overflowX: 'auto',
                    }}
                  >
                    {JSON.stringify(selectedLog.oldValue, null, 2)}
                  </pre>
                </div>
              )}

              {selectedLog.newValue !== undefined && (
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: '#2440EB', marginBottom: 4 }}>
                    NEW VALUE / PAYLOAD
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: 12,
                      borderRadius: 10,
                      background: '#EEF2FF',
                      border: '1px solid #C7D2FE',
                      color: '#1D35C7',
                      fontSize: 12,
                      overflowX: 'auto',
                    }}
                  >
                    {JSON.stringify(selectedLog.newValue, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
