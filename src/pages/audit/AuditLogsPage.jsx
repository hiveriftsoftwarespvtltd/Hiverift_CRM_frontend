import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { ClipboardList, Shield } from 'lucide-react';
import PaginationControls from '../../components/common/PaginationControls';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [auditPage, setAuditPage] = useState(1);

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/audit');
      setLogs(data.data.logs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, boxSizing: 'border-box' }}>
      <div className="page-header" style={{ flexShrink: 0, marginBottom: 16 }}>
        <div>
          <h1 className="page-title">Audit Trail & Security Logs</h1>
          <p className="page-subtitle">Immutable log of system events, status changes, and user actions</p>
        </div>
      </div>

      <div className="table-wrapper" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--border)', borderRadius: 12 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="loading-spinner" style={{ margin: '0 auto' }} /></div>
        ) : logs.length === 0 ? (
          <div className="empty-state">
            <ClipboardList />
            <h3>No Audit Logs Found</h3>
            <p>System activities like status changes and lead conversions will be logged here.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Module</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {logs
                    .slice((auditPage - 1) * 10, auditPage * 10)
                    .map(l => (
                    <tr key={l._id}>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(l.createdAt).toLocaleString()}</td>
                      <td style={{ fontWeight: 600 }}>{l.user?.name || 'System'}</td>
                      <td><span className="badge badge-assigned">{l.action}</span></td>
                      <td>{l.module?.toUpperCase()}</td>
                      <td style={{ fontSize: 13 }}>{l.description || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={auditPage}
                totalPages={Math.ceil(logs.length / 10) || 1}
                totalItems={logs.length}
                itemsPerPage={10}
                onPageChange={setAuditPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
