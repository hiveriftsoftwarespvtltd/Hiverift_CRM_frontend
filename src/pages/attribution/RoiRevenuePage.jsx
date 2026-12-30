import { useState, useEffect } from 'react';
import { IndianRupee, Plus, Download, Upload, Wallet, TrendingUp, BarChart3 } from 'lucide-react';
import Swal from 'sweetalert2';
import { attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  AttributionFilterBar,
  AttributionKpiCard,
  AttributionPageHeader,
  CHANNEL_OPTIONS,
  ChannelPillBadge,
  INITIAL_ATTRIBUTION_FILTERS,
  cleanFilterParams,
  downloadBlobCsv,
  formatCurrency,
} from './attributionHelpers';

function parseCsvRow(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

export default function RoiRevenuePage() {
  const { user } = useAuth();
  const canLogSpend = [
    'admin',
    'management',
    'super_admin',
    'superadmin',
    'marketing',
    'digital_marketing',
  ].includes((user?.role || '').toLowerCase().trim());

  const [filters, setFilters] = useState({ ...INITIAL_ATTRIBUTION_FILTERS });
  const [roiData, setRoiData] = useState(null);
  const [spendLogs, setSpendLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showSpendModal, setShowSpendModal] = useState(false);
  const [spendForm, setSpendForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    canonicalChannel: 'facebook_ads',
    source: 'fb',
    medium: 'paid_social',
    campaignName: '',
    campaignId: '',
    spendAmount: '',
    deliveryCost: '0',
    impressions: '0',
    clicks: '0',
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  const loadAll = async (active = filters) => {
    try {
      setLoading(true);
      const params = cleanFilterParams(active);
      const [roiRes, spendRes] = await Promise.all([
        attributionAPI.getRoiReport(params),
        attributionAPI.getSpendLogs({ ...params, limit: 25 }),
      ]);
      setRoiData(roiRes.data?.data || null);
      setSpendLogs(spendRes.data?.data?.items || []);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Load Failed',
        text: err.response?.data?.message || 'Unable to load ROI & Financial report.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSpend = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await attributionAPI.createSpendLog({
        ...spendForm,
        spendAmount: Number(spendForm.spendAmount) || 0,
        deliveryCost: Number(spendForm.deliveryCost) || 0,
        impressions: Number(spendForm.impressions) || 0,
        clicks: Number(spendForm.clicks) || 0,
      });
      Swal.fire({
        icon: 'success',
        title: 'Spend Recorded',
        timer: 1300,
        showConfirmButton: false,
      });
      setShowSpendModal(false);
      await loadAll(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed to Save Spend',
        text: err.response?.data?.message || 'Could not log spend entry.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid CSV',
          text: 'CSV must contain a header row (date,canonicalChannel,campaignName,spendAmount,deliveryCost) and data rows.',
        });
        return;
      }
      const headers = parseCsvRow(lines[0]);
      const rows = lines.slice(1).map((line) => {
        const cols = parseCsvRow(line);
        const obj = {};
        headers.forEach((h, idx) => {
          obj[h] = cols[idx] ?? '';
        });
        return {
          date: obj.date || new Date().toISOString().slice(0, 10),
          canonicalChannel: obj.canonicalChannel || 'meta_ads',
          campaignName: obj.campaignName || '',
          campaignId: obj.campaignId || '',
          spendAmount: Number(obj.spendAmount) || 0,
          deliveryCost: Number(obj.deliveryCost) || 0,
          impressions: Number(obj.impressions) || 0,
          clicks: Number(obj.clicks) || 0,
        };
      });

      const res = await attributionAPI.bulkImportSpend(rows);
      Swal.fire({
        icon: 'success',
        title: 'CSV Spend Imported',
        text: `Imported ${res.data?.data?.importedCount || rows.length} ad spend logs.`,
      });
      await loadAll(filters);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Import Failed',
        text: err.response?.data?.message || 'Unable to import CSV spend.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadSpendTemplate = () => {
    const csv =
      'date,canonicalChannel,campaignName,campaignId,spendAmount,deliveryCost,clicks,impressions\n' +
      `${new Date().toISOString().slice(0, 10)},facebook_ads,Performance Marketing Ads.,,15000,2500,420,18500\n`;
    downloadBlobCsv(csv, 'hiverift-spend-import-template.csv');
  };

  const summary = roiData?.summary || {};
  const cashPeriod = roiData?.periodCashCollected || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 24 }}>
      <AttributionPageHeader
        badge="FINANCIAL ATTRIBUTION"
        title="Marketing ROI & Financial Reporting"
        subtitle="Strict separation of Lead-Cohort Booked vs Finance-Confirmed Collected Cash, Paid CAC vs Fully Loaded CAC, and ROAS."
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {canLogSpend && (
              <>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleDownloadSpendTemplate}
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.25)',
                    fontWeight: 700,
                  }}
                >
                  Template CSV
                </button>
                <label
                  className="btn btn-sm"
                  style={{
                    cursor: 'pointer',
                    marginBottom: 0,
                    background: 'rgba(255,255,255,0.12)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.25)',
                    fontWeight: 700,
                  }}
                >
                  <Upload size={14} /> Import CSV
                  <input type="file" accept=".csv" hidden onChange={handleBulkCsvUpload} />
                </label>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowSpendModal(true)}
                  style={{ background: '#3452FF', color: '#FFFFFF', border: 'none', fontWeight: 700 }}
                >
                  <Plus size={14} /> Log Ad Spend
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={async () => {
                const res = await attributionAPI.exportCsv({
                  ...cleanFilterParams(filters),
                  feed: 'roi',
                });
                downloadBlobCsv(res.data, `hiverift-roi-${new Date().toISOString().slice(0, 10)}.csv`);
              }}
              style={{
                background: '#FFFFFF',
                color: '#1D35C7',
                border: 'none',
                fontWeight: 700,
              }}
            >
              <Download size={14} /> Export ROI
            </button>
          </div>
        }
      />

      <AttributionFilterBar
        filters={filters}
        setFilters={setFilters}
        collapsible
        defaultCollapsed
        onApply={loadAll}
        onReset={loadAll}
      />

      {/* Financial KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
          gap: 14,
        }}
      >
        <AttributionKpiCard
          title="Marketing Ad Spend"
          value={formatCurrency(summary.totalAdSpend ?? 0)}
          subtitle={`Delivery Cost: ${formatCurrency(summary.deliveryCost ?? 0)}`}
          accent="#DC2626"
          iconBg="#FEF2F2"
          icon={<IndianRupee size={16} />}
        />
        <AttributionKpiCard
          title="Cohort Booked Revenue"
          value={formatCurrency(summary.bookedRevenue ?? 0)}
          subtitle={`Cohort Collected: ${formatCurrency(summary.collectedRevenue ?? 0)}`}
          accent="#0284C7"
          iconBg="#EFF6FF"
          icon={<BarChart3 size={16} />}
        />
        <AttributionKpiCard
          title="Period Cash Collected"
          value={formatCurrency(cashPeriod.amount ?? 0)}
          subtitle={`${cashPeriod.paymentCount ?? 0} verified finance payments in range`}
          accent="#3452FF"
          iconBg="#EEF2FF"
          icon={<Wallet size={16} />}
        />
        <AttributionKpiCard
          title="Paid vs Fully Loaded CAC"
          value={summary.paidMediaCac === null ? 'N/A' : formatCurrency(summary.paidMediaCac)}
          subtitle={`Fully Loaded CAC: ${
            summary.fullyLoadedCac === null ? 'N/A' : formatCurrency(summary.fullyLoadedCac)
          }`}
          accent="#4F46E5"
          iconBg="#EEF2FF"
          icon={<TrendingUp size={16} />}
        />
        <AttributionKpiCard
          title="Gross Profit (Collected)"
          value={formatCurrency(summary.grossProfit ?? 0)}
          subtitle={`Booked Profit: ${formatCurrency(summary.bookedGrossProfit ?? 0)} • ROAS: ${summary.roas === null ? 'N/A' : `${summary.roas}x`}`}
          accent="#2440EB"
          iconBg="#EEF2FF"
          icon={<TrendingUp size={16} />}
        />
      </div>

      {/* ROI by Channel Table */}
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
          Channel ROI & Unit Economics
        </h3>
        {loading ? (
          <div style={{ padding: 36, textAlign: 'center', color: '#64748B' }}>
            Calculating ROI breakdown...
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-responsive">
              <table className="table" style={{ minWidth: 920, fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr>
                  <th>Channel</th>
                  <th style={{ textAlign: 'right' }}>Ad Spend</th>
                  <th style={{ textAlign: 'right' }}>Unique Leads</th>
                  <th style={{ textAlign: 'right' }}>Qualified</th>
                  <th style={{ textAlign: 'right' }}>New Customers</th>
                  <th style={{ textAlign: 'right' }}>Booked Rev</th>
                  <th style={{ textAlign: 'right' }}>Collected Cash</th>
                  <th style={{ textAlign: 'right' }}>CPL</th>
                  <th style={{ textAlign: 'right' }}>CPQL</th>
                  <th style={{ textAlign: 'right' }}>CAC</th>
                  <th style={{ textAlign: 'right' }}>ROAS</th>
                </tr>
              </thead>
              <tbody>
                {(roiData?.byChannel || []).map((row, idx) => (
                  <tr key={idx}>
                    <td><ChannelPillBadge label={row.channel} channel={row.channel} /></td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(row.spend)}</td>
                    <td style={{ textAlign: 'right' }}><strong>{row.uniqueLeads}</strong></td>
                    <td style={{ textAlign: 'right' }}>{row.qualifiedLeads}</td>
                    <td style={{ textAlign: 'right', color: '#3452FF', fontWeight: 700 }}>{row.newCustomers}</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(row.bookedRevenue)}</td>
                    <td style={{ textAlign: 'right', color: '#2440EB', fontWeight: 700 }}>{formatCurrency(row.collectedRevenue)}</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(row.cpl)}</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(row.cpql)}</td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(row.cac)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{row.roas === null ? 'N/A' : `${row.roas}x`}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Recent Ad Spend Ledger */}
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
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
            Advertising Spend & Delivery Cost Ledger
          </h3>
        </div>
        {spendLogs.length === 0 ? (
          <div
            style={{
              padding: 36,
              textAlign: 'center',
              background: '#F8FAFC',
              border: '1px dashed #CBD5E1',
              borderRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: 14 }}>
              No Advertising Spend Logs Found in Date Range
            </div>
            <div style={{ fontSize: 12.5, color: '#64748B', maxWidth: 480 }}>
              Log daily Meta Ads / Google Ads spend manually or upload a CSV to unlock accurate CPL, CPQL, CAC & ROAS calculations.
            </div>
            {canLogSpend && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 4 }}
                onClick={() => setShowSpendModal(true)}
              >
                <Plus size={14} /> Log Ad Spend Entry
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <div className="table-responsive">
              <table className="table" style={{ fontVariantNumeric: 'tabular-nums' }}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Channel</th>
                  <th>Campaign</th>
                  <th style={{ textAlign: 'right' }}>Ad Spend</th>
                  <th style={{ textAlign: 'right' }}>Delivery Cost</th>
                  <th style={{ textAlign: 'right' }}>Clicks / Impr</th>
                </tr>
              </thead>
              <tbody>
                {spendLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{log.date}</td>
                    <td><ChannelPillBadge channel={log.canonicalChannel} /></td>
                    <td>{log.campaignName || log.campaignId || 'All Campaigns'}</td>
                    <td style={{ textAlign: 'right' }}><strong>{formatCurrency(log.spendAmount)}</strong></td>
                    <td style={{ textAlign: 'right' }}>{formatCurrency(log.deliveryCost)}</td>
                    <td style={{ textAlign: 'right' }}>{log.clicks || 0} / {log.impressions || 0}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Log Ad Spend Modal */}
      {showSpendModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              <h3 className="modal-title">Log Advertising & Delivery Cost</h3>
              <button type="button" className="modal-close" onClick={() => setShowSpendModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSaveSpend}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label required">Date</label>
                    <input
                      type="date"
                      className="form-input"
                      required
                      value={spendForm.date}
                      onChange={(e) => setSpendForm({ ...spendForm, date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Channel</label>
                    <select
                      className="form-select"
                      value={spendForm.canonicalChannel}
                      onChange={(e) => {
                        const ch = CHANNEL_OPTIONS.find((x) => x.value === e.target.value);
                        setSpendForm({
                          ...spendForm,
                          canonicalChannel: e.target.value,
                          source: ch ? ch.source : spendForm.source,
                          medium: ch ? ch.medium : spendForm.medium,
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
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Campaign Name</label>
                    <input
                      className="form-input"
                      placeholder="Optional exact campaign match"
                      value={spendForm.campaignName}
                      onChange={(e) => setSpendForm({ ...spendForm, campaignName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Campaign ID</label>
                    <input
                      className="form-input"
                      value={spendForm.campaignId}
                      onChange={(e) => setSpendForm({ ...spendForm, campaignId: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label required">Ad Spend Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      className="form-input"
                      value={spendForm.spendAmount}
                      onChange={(e) => setSpendForm({ ...spendForm, spendAmount: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Delivery / Production Cost (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-input"
                      value={spendForm.deliveryCost}
                      onChange={(e) => setSpendForm({ ...spendForm, deliveryCost: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Clicks</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={spendForm.clicks}
                      onChange={(e) => setSpendForm({ ...spendForm, clicks: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Impressions</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={spendForm.impressions}
                      onChange={(e) => setSpendForm({ ...spendForm, impressions: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowSpendModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Spend Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
