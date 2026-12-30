import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Copy,
  Edit3,
  Archive,
  RotateCcw,
  Search,
  Sliders,
  Link2,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import PaginationControls from '../../components/common/PaginationControls';
import {
  AttributionPageHeader,
  CAMPAIGN_STATUS_OPTIONS,
  CHANNEL_OPTIONS,
  ChannelPillBadge,
  cleanFilterParams,
} from './attributionHelpers';

const EMPTY_FORM = {
  campaignName: '',
  campaignId: '',
  source: 'fb',
  medium: 'paid_social',
  canonicalChannel: 'facebook_ads',
  content: '',
  term: '',
  destinationUrl: 'https://www.hiverift.com/',
  serviceCategory: '',
  status: 'draft',
  qaStatus: 'pending',
  startDate: '',
  endDate: '',
  notes: '',
};

export default function CampaignManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase().trim();
  const canEdit = [
    'admin',
    'management',
    'super_admin',
    'superadmin',
    'marketing',
    'digital_marketing',
  ].includes(role);

  const [filters, setFilters] = useState({
    search: '',
    channel: '',
    status: '',
    page: 1,
  });
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  const loadCampaigns = async (active = filters) => {
    try {
      setLoading(true);
      const { data: res } = await attributionAPI.getCampaigns(cleanFilterParams(active));
      setData(res?.data || { items: [], total: 0, totalPages: 1 });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load campaign registry.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c._id);
    setForm({
      campaignName: c.campaignName || '',
      campaignId: c.campaignId || '',
      source: c.source || 'fb',
      medium: c.medium || 'paid_social',
      canonicalChannel: c.canonicalChannel || '',
      content: c.content || '',
      term: c.term || '',
      destinationUrl: c.destinationUrl || 'https://www.hiverift.com/',
      serviceCategory: c.serviceCategory || '',
      status: c.status || 'draft',
      qaStatus: c.qaStatus || 'pending',
      startDate: c.startDate ? new Date(c.startDate).toISOString().slice(0, 10) : '',
      endDate: c.endDate ? new Date(c.endDate).toISOString().slice(0, 10) : '',
      notes: c.notes || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = cleanFilterParams(form);
      if (editingId) {
        await attributionAPI.updateCampaign(editingId, payload);
        Swal.fire({
          icon: 'success',
          title: 'Campaign Updated',
          timer: 1400,
          showConfirmButton: false,
        });
      } else {
        const res = await attributionAPI.createCampaign(payload);
        const warnings = res.data?.data?.warnings || [];
        Swal.fire({
          icon: warnings.length ? 'warning' : 'success',
          title: 'Campaign Registered',
          text: warnings.length
            ? warnings.join(' ')
            : 'Normalized tracking URL created and added to Registry.',
        });
      }
      setShowModal(false);
      await loadCampaigns(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.response?.data?.message || 'Unable to save campaign.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (c) => {
    const nextArchived = !c.isArchived;
    try {
      await attributionAPI.archiveCampaign(c._id, nextArchived);
      Swal.fire({
        icon: 'success',
        title: nextArchived ? 'Campaign Archived' : 'Campaign Restored',
        timer: 1200,
        showConfirmButton: false,
      });
      await loadCampaigns(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Action Failed',
        text: err.response?.data?.message || 'Unable to update archive status.',
      });
    }
  };

  const copyUrl = async (url) => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    Swal.fire({
      icon: 'success',
      title: 'Tracking URL Copied',
      timer: 1100,
      showConfirmButton: false,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="CAMPAIGN GOVERNANCE"
        title="Campaign Management"
        subtitle="Manage standardized external marketing campaigns, approval workflow, flight dates & tracking URLs."
        actions={
          canEdit && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => navigate('/attribution/utm-builder')}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.25)',
                  fontWeight: 700,
                }}
              >
                <Link2 size={14} /> UTM Builder
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={handleOpenCreate}
                style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
              >
                <Plus size={15} /> Create Campaign
              </button>
            </div>
          )
        }
      />

      {/* Search, Channel & Status Filter Bar */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 16,
          padding: 16,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: '', label: 'All Active' },
            { id: 'draft', label: 'Draft' },
            { id: 'approved', label: 'Approved' },
            { id: 'active', label: 'Active' },
            { id: 'paused', label: 'Paused' },
            { id: 'completed', label: 'Completed' },
            { id: 'archived', label: 'Archived' },
          ].map((tab) => {
            const isAct = filters.status === tab.id;
            return (
              <button
                key={tab.id || 'all'}
                type="button"
                onClick={() => {
                  const next = { ...filters, status: tab.id, page: 1 };
                  setFilters(next);
                  loadCampaigns(next);
                }}
                style={{
                  border: `1px solid ${isAct ? '#3452FF' : '#E2E8F0'}`,
                  background: isAct ? '#EEF2FF' : '#F8FAFC',
                  color: isAct ? '#2440EB' : '#475569',
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            className="form-input"
            style={{ flex: '1 1 240px', maxWidth: 340 }}
            placeholder="Search campaign code, name or ID..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
          <select
            className="form-select"
            style={{ flex: '0 1 210px' }}
            value={filters.channel}
            onChange={(e) => setFilters({ ...filters, channel: e.target.value, page: 1 })}
          >
            <option value="">All 15 Channels</option>
            {CHANNEL_OPTIONS.map((ch) => (
              <option key={ch.value} value={ch.value}>
                {ch.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => loadCampaigns(filters)}
          >
            <Search size={14} /> Search
          </button>
        </div>
      </div>

      {/* Table */}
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
          <Sliders size={16} color="#3452FF" />
          <span>Registered Campaigns ({data.total || 0})</span>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
            Loading campaigns...
          </div>
        ) : (data.items || []).length === 0 ? (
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
              <Sliders size={22} />
            </div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              No Standardized Campaigns Registered Yet
            </div>
            <div style={{ fontSize: 12.5, color: '#64748B', maxWidth: 520, lineHeight: 1.5 }}>
              Register external campaigns here or generate compliant UTM links directly in the UTM Builder to track standardized naming, QA sign-off, and flight dates.
            </div>
            {canEdit && (
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
                  <Plus size={14} /> Create First Campaign
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate('/attribution/utm-builder')}
                >
                  <Link2 size={14} /> Open UTM Builder
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <div className="table-responsive">
                <table className="table" style={{ minWidth: 920 }}>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Campaign Name & ID</th>
                    <th>Channel & UTM</th>
                    <th>Status</th>
                    <th>QA</th>
                    <th>Flight Dates</th>
                    <th>Tracking URL</th>
                    {canEdit && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.campaignCode}</strong></td>
                      <td>
                        <div style={{ fontWeight: 700, color: '#0F172A' }}>{c.campaignName}</div>
                        {c.campaignId && (
                          <div style={{ fontSize: 11.5, color: '#64748B' }}>ID: {c.campaignId}</div>
                        )}
                      </td>
                      <td>
                        <ChannelPillBadge channel={c.canonicalChannel} />
                        <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 3 }}>
                          {c.source} / {c.medium}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-assigned">
                          {String(c.status || 'draft').replace(/_/g, ' ').toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            c.qaStatus === 'passed'
                              ? 'badge-won'
                              : c.qaStatus === 'failed'
                              ? 'badge-lost'
                              : 'badge-followup'
                          }`}
                        >
                          {String(c.qaStatus || 'pending').toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                        {c.startDate ? new Date(c.startDate).toLocaleDateString('en-IN') : '—'}
                        {' → '}
                        {c.endDate ? new Date(c.endDate).toLocaleDateString('en-IN') : 'Ongoing'}
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        <div
                          style={{
                            fontSize: 11.5,
                            fontFamily: 'monospace',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                          title={c.trackingUrl}
                        >
                          {c.trackingUrl}
                        </div>
                      </td>
                      {canEdit && (
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Copy Tracking URL"
                              onClick={() => copyUrl(c.trackingUrl)}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title="Edit"
                              onClick={() => handleOpenEdit(c)}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              title={c.isArchived ? 'Restore' : 'Archive'}
                              onClick={() => handleArchive(c)}
                            >
                              {c.isArchived ? <RotateCcw size={13} /> : <Archive size={13} />}
                            </button>
                          </div>
                        </td>
                      )}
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
                loadCampaigns(updated);
              }}
            />
          </>
        )}
      </div>

      {/* Create / Edit Campaign Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingId ? 'Edit Marketing Campaign' : 'Create Marketing Campaign'}
              </h3>
              <button type="button" className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label required">Campaign Name (Normalized)</label>
                    <input
                      className="form-input"
                      required
                      placeholder="e.g. hr_crm_launch_dec_2026"
                      value={form.campaignName}
                      onChange={(e) => setForm({ ...form, campaignName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Campaign ID (utm_id / Platform ID)</label>
                    <input
                      className="form-input"
                      placeholder="e.g. 12025627860..."
                      value={form.campaignId}
                      onChange={(e) => setForm({ ...form, campaignId: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-3" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label required">Channel</label>
                    <select
                      className="form-select"
                      value={form.canonicalChannel}
                      onChange={(e) => {
                        const ch = CHANNEL_OPTIONS.find((x) => x.value === e.target.value);
                        setForm({
                          ...form,
                          canonicalChannel: e.target.value,
                          source: ch ? ch.source : form.source,
                          medium: ch ? ch.medium : form.medium,
                        });
                      }}
                    >
                      {CHANNEL_OPTIONS.map((ch) => (
                        <option key={ch.value} value={ch.value}>
                          {ch.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label required">UTM Source</label>
                    <input
                      className="form-input"
                      required
                      value={form.source}
                      onChange={(e) => setForm({ ...form, source: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label required">UTM Medium</label>
                    <input
                      className="form-input"
                      required
                      value={form.medium}
                      onChange={(e) => setForm({ ...form, medium: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label required">Destination URL</label>
                    <input
                      className="form-input"
                      required
                      placeholder="https://www.hiverift.com/services"
                      value={form.destinationUrl}
                      onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Category</label>
                    <input
                      className="form-input"
                      placeholder="e.g. ecommerce, saas, seo"
                      value={form.serviceCategory}
                      onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-4" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Content (utm_content)</label>
                    <input
                      className="form-input"
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Term (utm_term)</label>
                    <input
                      className="form-input"
                      value={form.term}
                      onChange={(e) => setForm({ ...form, term: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      {CAMPAIGN_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, ' ').toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">QA Status</label>
                    <select
                      className="form-select"
                      value={form.qaStatus}
                      onChange={(e) => setForm({ ...form, qaStatus: e.target.value })}
                    >
                      <option value="pending">PENDING</option>
                      <option value="passed">PASSED</option>
                      <option value="failed">FAILED</option>
                    </select>
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Register Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
