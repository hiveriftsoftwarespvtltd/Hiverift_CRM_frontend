import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, CheckCircle2, Plus, BookOpen, Search, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import PaginationControls from '../../components/common/PaginationControls';
import {
  AttributionKpiCard,
  AttributionPageHeader,
  ChannelPillBadge,
  cleanFilterParams,
} from './attributionHelpers';

export default function UtmRegistryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = [
    'admin',
    'management',
    'super_admin',
    'superadmin',
    'marketing',
    'digital_marketing',
  ].includes((user?.role || '').toLowerCase().trim());

  const [filters, setFilters] = useState({ search: '', page: 1 });
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const loadRegistry = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getCampaigns(cleanFilterParams(active));
      setData(res?.data || { items: [], total: 0, totalPages: 1 });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load UTM Registry.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistry();
  }, []);

  const handleMarkQaPassed = async (item) => {
    const nextQa = item.qaStatus === 'passed' ? 'pending' : 'passed';
    try {
      await attributionAPI.updateCampaign(item._id, { qaStatus: nextQa });
      await loadRegistry(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.response?.data?.message || 'Could not update QA status.',
      });
    }
  };

  const items = data.items || [];
  const passedCount = items.filter((i) => i.qaStatus === 'passed').length;
  const pendingCount = items.filter((i) => i.qaStatus !== 'passed').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="TRACKING GOVERNANCE"
        title="UTM Registry & Audit Log"
        subtitle="Central audit registry of all approved external tracking URLs with QA verification & zero-PII enforcement."
        actions={
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => navigate('/attribution/utm-builder')}
            style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
          >
            <Plus size={14} /> New Tracking URL
          </button>
        }
      />

      <div className="grid-3" style={{ gap: 14 }}>
        <AttributionKpiCard
          title="Registered UTM Links"
          value={data.total || 0}
          subtitle="Unique source/medium/campaign combinations"
          accent="#3452FF"
          iconBg="#EEF2FF"
          icon={<BookOpen size={15} />}
        />
        <AttributionKpiCard
          title="QA Verified Links"
          value={passedCount}
          subtitle="Approved for production ad launch"
          accent="#2440EB"
          iconBg="#EEF2FF"
          icon={<CheckCircle2 size={15} />}
        />
        <AttributionKpiCard
          title="Pending QA Review"
          value={pendingCount}
          subtitle="Awaiting final UTM / landing link QA"
          accent="#D97706"
          iconBg="#FFFBEB"
          icon={<ShieldCheck size={15} />}
        />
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
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: '#0F172A', marginRight: 'auto' }}>
            <BookOpen size={16} color="#3452FF" />
            <span>Registered UTM Links ({data.total || 0})</span>
          </div>
          <input
            className="form-input"
            style={{ maxWidth: 280 }}
            placeholder="Filter by campaign, UTM or URL..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => loadRegistry(filters)}
          >
            <Search size={14} /> Search
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
            Loading UTM registry...
          </div>
        ) : items.length === 0 ? (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              background: '#F8FAFC',
              border: '1px dashed #CBD5E1',
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: '#EEF2FF',
                color: '#3452FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={22} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Your UTM Link Registry is Empty
            </div>
            <div style={{ fontSize: 12.5, color: '#64748B', maxWidth: 500, lineHeight: 1.5 }}>
              Every Meta, Google, Email, WhatsApp, and QR campaign URL saved from the UTM Builder gets logged here with normalized tags and QA status.
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/attribution/utm-builder')}
            >
              <Plus size={14} /> Build & Save First UTM Link
            </button>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <div className="table-responsive">
                <table className="table" style={{ minWidth: 920 }}>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Channel</th>
                    <th>utm_source / medium / campaign</th>
                    <th>Full Tracking URL</th>
                    <th>QA Status</th>
                    <th>Owner</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row._id}>
                      <td><strong>{row.campaignCode}</strong></td>
                      <td><ChannelPillBadge channel={row.canonicalChannel} /></td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {row.source} / {row.medium} / <strong>{row.campaignName}</strong>
                      </td>
                      <td style={{ maxWidth: 320 }}>
                        <div
                          style={{
                            fontFamily: 'monospace',
                            fontSize: 11.5,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={row.trackingUrl}
                        >
                          {row.trackingUrl}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            row.qaStatus === 'passed'
                              ? 'badge-won'
                              : row.qaStatus === 'failed'
                              ? 'badge-lost'
                              : 'badge-followup'
                          }`}
                        >
                          {String(row.qaStatus || 'pending').toUpperCase()}
                        </span>
                      </td>
                      <td>{row.owner?.name || row.createdBy?.name || 'System'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            title="Copy URL"
                            onClick={async () => {
                              await navigator.clipboard.writeText(row.trackingUrl || '');
                              Swal.fire({
                                icon: 'success',
                                title: 'URL Copied',
                                timer: 1000,
                                showConfirmButton: false,
                              });
                            }}
                          >
                            <Copy size={13} />
                          </button>
                          {canEdit && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Toggle QA Verified"
                              onClick={() => handleMarkQaPassed(row)}
                            >
                              <CheckCircle2 size={13} color={row.qaStatus === 'passed' ? '#3452FF' : '#64748B'} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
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
                loadRegistry(updated);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
