import { useState, useEffect } from 'react';
import { GitBranch, Eye, Search, ShieldCheck, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import PaginationControls from '../../components/common/PaginationControls';
import {
  AttributionFilterBar,
  AttributionPageHeader,
  ChannelPillBadge,
  INITIAL_ATTRIBUTION_FILTERS,
  OriginPillBadge,
  cleanFilterParams,
  formatChannelName,
} from './attributionHelpers';

export default function LeadAttributionPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = (user?.role || '').toLowerCase().trim();
  const isMarketing = ['marketing', 'digital_marketing'].includes(role);
  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(role);

  const [filters, setFilters] = useState({
    ...INITIAL_ATTRIBUTION_FILTERS,
    search: '',
    page: 1,
  });
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [syncingLegacy, setSyncingLegacy] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadLeads = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getAttributedLeads(cleanFilterParams(active));
      setData(res?.data || { items: [], total: 0, totalPages: 1 });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load attributed leads.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleSyncExistingLeads = async () => {
    try {
      setSyncingLegacy(true);
      const { data: res } = await attributionAPI.syncExistingLeads();
      const d = res?.data || {};
      Swal.fire({
        icon: 'success',
        title: 'Historical Attribution Synced',
        text: `Scanned ${d.scanned ?? 0} CRM leads and backfilled ${d.synced ?? 0} attribution records from stored campaign/source fields.`,
      });
      await loadLeads(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Sync Failed',
        text: err.response?.data?.message || 'Unable to synchronize existing CRM leads.',
      });
    } finally {
      setSyncingLegacy(false);
    }
  };

  const openTimeline = async (leadIdOrObjId) => {
    try {
      setDetailLoading(true);
      const { data: res } = await attributionAPI.getLeadAttributionDetail(leadIdOrObjId);
      setSelectedDetail(res?.data || null);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Timeline Failed',
        text: err.response?.data?.message || 'Unable to load attribution timeline.',
      });
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="MULTI-TOUCH JOURNEY"
        title="Multi-Touch Lead Attribution"
        subtitle="Inspect immutable First Touch, Latest Touch, and Last Non-Direct Touch across every CRM Lead."
        actions={
          isAdmin && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleSyncExistingLeads}
              disabled={syncingLegacy}
              style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
            >
              <RefreshCw size={14} /> {syncingLegacy ? 'Syncing Leads...' : 'Sync Historical CRM Leads'}
            </button>
          )
        }
      />

      {isMarketing && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: '#EEF2FF',
            border: '1px solid #C7D2FE',
            color: '#1D35C7',
            fontSize: 12.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <ShieldCheck size={16} />
          <span>Zero-PII Protection Active: Customer name, phone, email, and salesperson identity are redacted server-side.</span>
        </div>
      )}

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        collapsible
        defaultCollapsed
        onApply={(f) => loadLeads({ ...f, page: 1 })}
        onReset={(f) => loadLeads({ ...f, search: '', page: 1 })}
        extraControls={
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Search size={14} color="#64748B" />
            <input
              className="form-input"
              style={{ width: 210, padding: '5px 10px', fontSize: 12.5 }}
              placeholder="Search Lead ID / Campaign..."
              value={filters.search || ''}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
        }
      />

      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 20,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A' }}>
            <GitBranch size={16} color="#3452FF" />
            <span>Attributed CRM Leads ({data.total || 0})</span>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 44, textAlign: 'center', color: '#64748B' }}>
            Loading multi-touch attribution records...
          </div>
        ) : (data.items || []).length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: 12 }}>
            No leads found matching current attribution filters.
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <div className="table-responsive">
                <table className="table" style={{ minWidth: 960 }}>
                <thead>
                  <tr>
                    <th>Lead ID</th>
                    {!isMarketing && <th>Prospect & Owner</th>}
                    <th>Origin Type</th>
                    <th>First Touch (Immutable)</th>
                    <th>Last Non-Direct Touch</th>
                    <th>Latest Touch</th>
                    <th>Consent</th>
                    <th>Status</th>
                    <th>Journey</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item, idx) => {
                    const attr = item.attribution || {};
                    const ft = attr.firstTouch;
                    const lnd = attr.lastNonDirectTouch;
                    const lt = attr.latestTouch;
                    return (
                      <tr key={item._id || item.leadId || idx}>
                        <td>
                          <strong style={{ color: '#0F172A' }}>{item.leadId}</strong>
                          {item.marketingReference && (
                            <div style={{ fontSize: 11, color: '#64748B' }}>{item.marketingReference}</div>
                          )}
                        </td>
                        {!isMarketing && (
                          <td>
                            <div style={{ fontWeight: 600, color: '#0F172A' }}>{item.name}</div>
                            <div style={{ fontSize: 11.5, color: '#64748B' }}>
                              {item.assignedTo?.name || 'Unassigned'}
                            </div>
                          </td>
                        )}
                        <td>
                          <OriginPillBadge origin={item.originType || 'manual'} />
                        </td>
                        <td>
                          {ft ? (
                            <>
                              <ChannelPillBadge channel={ft.canonicalChannel} />
                              <div style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>
                                {ft.source} / {ft.medium}
                              </div>
                            </>
                          ) : (
                            <span style={{ color: '#94A3B8', fontSize: 12 }}>Not synced yet</span>
                          )}
                        </td>
                        <td>
                          {lnd ? (
                            <>
                              <ChannelPillBadge channel={lnd.canonicalChannel} />
                              <div style={{ fontSize: 11, color: '#3452FF', marginTop: 3, fontWeight: 600 }}>
                                {lnd.campaign || `${lnd.source} / ${lnd.medium}`}
                              </div>
                            </>
                          ) : (
                            <span style={{ color: '#94A3B8' }}>—</span>
                          )}
                        </td>
                        <td>
                          {lt ? (
                            <>
                              <div style={{ fontWeight: 600, color: '#334155', fontSize: 12.5 }}>
                                {formatChannelName(lt.canonicalChannel)}
                              </div>
                              <div style={{ fontSize: 11, color: '#64748B' }}>
                                {lt.isDirect ? 'Direct visit' : lt.source || '—'}
                              </div>
                            </>
                          ) : (
                            <span style={{ color: '#94A3B8' }}>—</span>
                          )}
                        </td>
                        <td>
                          <span
                            style={{
                              background: '#EEF2FF',
                              color: '#2440EB',
                              border: '1px solid #C7D2FE',
                              borderRadius: 999,
                              padding: '2px 8px',
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            {attr.consentStatus || 'n/a'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${item.status}`}>{item.status}</span>
                          {item.isQualified && (
                            <div style={{ fontSize: 10.5, color: '#3452FF', fontWeight: 800, marginTop: 2 }}>
                              QUALIFIED
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openTimeline(item._id || item.leadId)}
                            >
                              <Eye size={13} /> Timeline
                            </button>
                            {!isMarketing && item._id && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                title="Open Lead Profile"
                                onClick={() => navigate(`/leads/${item._id}`)}
                              >
                                <ExternalLink size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                </table>
              </div>
            </div>
            <PaginationControls
              page={data.page || filters.page}
              totalPages={data.totalPages || 1}
              onPageChange={(nextP) => {
                const updated = { ...filters, page: nextP };
                setFilters(updated);
                loadLeads(updated);
              }}
            />
          </>
        )}
      </div>

      {/* Attribution Journey Modal */}
      {(selectedDetail || detailLoading) && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">
                Attribution Journey Timeline — {selectedDetail?.leadSummary?.leadId || 'Loading'}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedDetail(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {detailLoading ? (
                <div style={{ padding: 30, textAlign: 'center' }}>Loading customer touchpoints...</div>
              ) : (
                <>
                  <div className="grid-3" style={{ gap: 12 }}>
                    {[
                      { label: 'First Touch (Immutable)', snap: selectedDetail?.attribution?.firstTouch },
                      { label: 'Last Non-Direct Touch', snap: selectedDetail?.attribution?.lastNonDirectTouch },
                      { label: 'Latest Touch', snap: selectedDetail?.attribution?.latestTouch },
                    ].map((box, i) => (
                      <div
                        key={i}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          background: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          fontSize: 12.5,
                        }}
                      >
                        <div style={{ fontWeight: 700, marginBottom: 6, color: '#3452FF' }}>
                          {box.label}
                        </div>
                        {box.snap ? (
                          <>
                            <div><strong>Channel:</strong> {formatChannelName(box.snap.canonicalChannel)}</div>
                            <div><strong>Source/Medium:</strong> {box.snap.source} / {box.snap.medium}</div>
                            <div><strong>Campaign:</strong> {box.snap.campaign || '—'}</div>
                            <div><strong>Landing:</strong> {box.snap.landingPath || '—'}</div>
                            {box.snap.referrerHost && (
                              <div><strong>Referrer:</strong> {box.snap.referrerHost}</div>
                            )}
                          </>
                        ) : (
                          <div style={{ color: '#64748B' }}>Not recorded</div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={14} color="#3452FF" /> Observed Touchpoints ({selectedDetail?.touchpoints?.length || 0})
                    </h4>
                    {(selectedDetail?.touchpoints || []).length === 0 ? (
                      <div style={{ fontSize: 12.5, color: '#64748B' }}>
                        No multi-visit web touchpoints captured prior to lead creation.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {selectedDetail.touchpoints.map((tp, i) => (
                          <div
                            key={tp._id || i}
                            style={{
                              padding: '8px 12px',
                              borderLeft: '3px solid #3452FF',
                              background: '#F8FAFC',
                              borderRadius: 6,
                              fontSize: 12.5,
                              display: 'flex',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 8,
                            }}
                          >
                            <div>
                              <strong>{formatChannelName(tp.canonicalChannel)}</strong> ({tp.source} / {tp.medium})
                              {tp.campaign ? ` • ${tp.campaign}` : ''}
                              {tp.landingPath ? ` • ${tp.landingPath}` : ''}
                            </div>
                            <span style={{ color: '#64748B' }}>
                              {new Date(tp.timestamp || tp.createdAt).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8 }}>
                      Tracked Conversion Events ({selectedDetail?.events?.length || 0})
                    </h4>
                    {(selectedDetail?.events || []).length === 0 ? (
                      <div style={{ fontSize: 12.5, color: '#64748B' }}>
                        No conversion events recorded yet.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {selectedDetail.events.map((ev, i) => (
                          <div
                            key={ev.eventId || i}
                            style={{
                              padding: '6px 10px',
                              background: '#F5F7FF',
                              borderRadius: 6,
                              fontSize: 12,
                              display: 'flex',
                              justifyContent: 'space-between',
                            }}
                          >
                            <span>
                              <strong>{ev.eventName}</strong> ({ev.eventOrigin})
                            </span>
                            <span>{new Date(ev.eventTimestamp).toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
