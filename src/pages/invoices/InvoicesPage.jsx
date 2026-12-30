import { useState, useEffect } from 'react';
import {
  FileText, Plus, Search, Printer, Mail, Edit2, Trash2,
  DollarSign, CheckCircle2, Clock, Eye, Send, X, Building,
  Landmark, CreditCard
} from 'lucide-react';
import { invoicesAPI, clientsAPI, accountsAPI } from '../../api';
import InvoiceEditorModal from './InvoiceEditorModal';
import InvoicePrintView from './InvoicePrintView';
import Swal from 'sweetalert2';
import PaginationControls from '../../components/common/PaginationControls';

const INVOICE_STATUS_TABS = [
  { id: 'all', label: 'All Invoices' },
  { id: 'draft', label: 'Draft' },
  { id: 'sent', label: 'Sent' },
  { id: 'partially_paid', label: 'Partial' },
  { id: 'paid', label: 'Paid' },
  { id: 'overdue', label: 'Overdue' },
];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState(null);
  const [clients, setClients] = useState([]);
  const [companyAccounts, setCompanyAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => sessionStorage.getItem('invoices_search') || '');
  const [statusFilter, setStatusFilter] = useState(() => sessionStorage.getItem('invoices_statusFilter') || 'all');
  const [invoicePage, setInvoicePage] = useState(() => {
    const saved = sessionStorage.getItem('invoices_page');
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    sessionStorage.setItem('invoices_search', search);
    sessionStorage.setItem('invoices_statusFilter', statusFilter);
    sessionStorage.setItem('invoices_page', invoicePage.toString());
  }, [search, statusFilter, invoicePage]);

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [invoiceToEdit, setInvoiceToEdit] = useState(null);
  const [printInvoice, setPrintInvoice] = useState(null);
  const [emailModalInvoice, setEmailModalInvoice] = useState(null);
  const [emailTo, setEmailTo] = useState('');
  const [emailCustomMessage, setEmailCustomMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  // Payment Recording Modal (Connected to Accounts)
  const [paymentModalInvoice, setPaymentModalInvoice] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentAccount, setPaymentAccount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [recordingPayment, setRecordingPayment] = useState(false);

  useEffect(() => {
    fetchData();
  }, [statusFilter, search]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, statsRes, clientRes, accRes] = await Promise.all([
        invoicesAPI.getAll({ search, status: statusFilter, limit: 100 }),
        invoicesAPI.getStats(),
        clientsAPI.getAll({ limit: 10000 }),
        accountsAPI.getAccounts(),
      ]);
      setInvoices(invRes.data?.data?.invoices || []);
      setStats(statsRes.data?.data || null);
      setClients(clientRes.data?.data?.clients || []);
      const accList = Array.isArray(accRes.data?.data) ? accRes.data.data : Array.isArray(accRes.data) ? accRes.data : [];
      setCompanyAccounts(accList);
    } catch (err) {
      console.error('Failed to fetch invoices', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setInvoiceToEdit(null);
    setEditorOpen(true);
  };

  const handleEdit = (inv) => {
    setInvoiceToEdit(inv);
    setEditorOpen(true);
  };

  const handleDelete = async (inv) => {
    const result = await Swal.fire({
      title: 'Delete Invoice?',
      text: `Are you sure you want to delete Invoice #${inv.invoiceNo}? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Yes, Delete',
    });

    if (result.isConfirmed) {
      try {
        await invoicesAPI.delete(inv._id);
        Swal.fire({
          icon: 'success',
          title: 'Deleted',
          text: `Invoice #${inv.invoiceNo} has been deleted.`,
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
        fetchData();
      } catch (err) {
        Swal.fire('Error', 'Failed to delete invoice', 'error');
      }
    }
  };

  const handleOpenEmailModal = (inv) => {
    setEmailModalInvoice(inv);
    let defaultEmail = inv.client?.email || '';
    if (!defaultEmail) {
      const match = (inv.billTo || '').match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
      if (match && match.length > 0) defaultEmail = match[0];
    }
    setEmailTo(defaultEmail);
    setEmailCustomMessage(`Please find attached Invoice #${inv.invoiceNo} for your reference. Kindly process the payment before the due date.`);
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!emailTo.trim()) {
      Swal.fire('Email Required', 'Please enter a recipient email address', 'warning');
      return;
    }

    setSendingEmail(true);
    try {
      await invoicesAPI.sendEmail(emailModalInvoice._id, {
        email: emailTo.trim(),
        customMessage: emailCustomMessage.trim(),
      });
      Swal.fire({
        icon: 'success',
        title: 'Invoice Sent!',
        text: `Invoice #${emailModalInvoice.invoiceNo} has been emailed to ${emailTo}.`,
        timer: 1800,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      setEmailModalInvoice(null);
      fetchData();
    } catch (err) {
      Swal.fire('Failed', err.response?.data?.message || 'Could not send invoice email', 'error');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleOpenPaymentModal = (inv) => {
    setPaymentModalInvoice(inv);
    setPaymentAmount(inv.balanceDue || 0);
    const defaultAcc = companyAccounts.find((a) => a.isDefault) || companyAccounts[0];
    setPaymentAccount(inv.depositAccount?._id || inv.depositAccount || defaultAcc?._id || '');
    setPaymentMethod('bank_transfer');
    setPaymentRef(inv.invoiceNo ? `PAY-${inv.invoiceNo}` : '');
    setPaymentNotes(`Payment for Invoice #${inv.invoiceNo}`);
    setPaymentDate(new Date().toISOString().split('T')[0]);
  };

  const handleRecordPaymentSubmit = async (e) => {
    e.preventDefault();
    const amt = Number(paymentAmount);
    if (!amt || amt <= 0) {
      Swal.fire('Invalid Amount', 'Please enter a valid payment amount greater than zero', 'warning');
      return;
    }
    if (!paymentAccount) {
      Swal.fire('Account Required', 'Please select a company financial account to deposit this payment into', 'warning');
      return;
    }

    setRecordingPayment(true);
    try {
      const res = await invoicesAPI.recordPayment(paymentModalInvoice._id, {
        amount: amt,
        accountId: paymentAccount,
        paymentMethod,
        referenceNo: paymentRef.trim(),
        notes: paymentNotes.trim(),
        date: paymentDate,
      });

      const accName = res.data?.data?.account?.name || 'Company Account';
      Swal.fire({
        icon: 'success',
        title: 'Payment Deposited!',
        html: `Payment of <b>₹${amt.toLocaleString()}</b> successfully recorded and deposited into <b>${accName}</b>!`,
        timer: 2000,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      setPaymentModalInvoice(null);
      fetchData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to record payment', 'error');
    } finally {
      setRecordingPayment(false);
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'paid':
        return <span className="badge badge-won">PAID</span>;
      case 'partially_paid':
        return <span className="badge badge-requirement">PARTIAL</span>;
      case 'sent':
        return <span className="badge badge-new">SENT</span>;
      case 'overdue':
        return <span className="badge badge-lost">OVERDUE</span>;
      default:
        return <span className="badge badge-todo">DRAFT</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, minWidth: 0, boxSizing: 'border-box' }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          flexShrink: 0,
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Invoices Management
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
              <FileText size={12} /> LIVE BILLING MODULE
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Generate, track, print, and email official client invoices with live balance tracking.
          </p>
        </div>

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
          onClick={handleCreateNew}
        >
          <Plus size={16} /> Create Invoice
        </button>
      </div>

      {/* Top KPI Metric Cards */}
      <div className="grid-4" style={{ flexShrink: 0, gap: 14 }}>
        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #2563EB',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
            <FileText size={20} />
          </div>
          <div>
            <div className="kpi-value">{stats?.totalInvoices || 0}</div>
            <div className="kpi-label">Total Invoices</div>
            <div className="kpi-growth positive">
              {stats?.paidCount || 0} Paid • {stats?.draftCount || 0} Draft
            </div>
          </div>
        </div>

        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #7C3AED',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#F5F3FF', color: '#7C3AED' }}>
            <DollarSign size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#4F46E5' }}>
              ₹{(stats?.totalInvoiced || 0).toLocaleString()}
            </div>
            <div className="kpi-label">Total Invoiced Value</div>
            <div className="kpi-growth positive">Gross Billing Amount</div>
          </div>
        </div>

        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #3452FF',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#EEF2FF', color: '#3452FF' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#2440EB' }}>
              ₹{(stats?.totalPaid || 0).toLocaleString()}
            </div>
            <div className="kpi-label">Total Collected</div>
            <div className="kpi-growth positive">Cleared Receipts</div>
          </div>
        </div>

        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #D97706',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#FFFBEB', color: '#D97706' }}>
            <Clock size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: (stats?.totalBalanceDue || 0) > 0 ? '#D97706' : '#2440EB' }}>
              ₹{(stats?.totalBalanceDue || 0).toLocaleString()}
            </div>
            <div className="kpi-label">Balance Due</div>
            <div className={`kpi-growth ${(stats?.totalBalanceDue || 0) > 0 ? 'negative' : 'positive'}`}>
              {(stats?.totalBalanceDue || 0) > 0 ? 'Outstanding Receivables' : 'All Cleared'}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Table Card: Segmented Tabs + Search Bar + Register */}
      <div
        className="card"
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        {/* Filter & Search Header Bar */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 16px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              gap: 6,
              padding: 4,
              background: '#FFFFFF',
              borderRadius: 10,
              border: '1px solid #E2E8F0',
              overflowX: 'auto',
            }}
          >
            {INVOICE_STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: isActive ? '#3452FF' : 'transparent',
                    color: isActive ? '#FFFFFF' : '#475569',
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="search-box" style={{ maxWidth: 340, flex: '1 1 220px', background: '#FFFFFF' }}>
            <Search size={15} />
            <input
              className="search-input"
              type="text"
              placeholder="Search by invoice #, bill to, or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
            <div className="loading-spinner" style={{ margin: '0 auto 12px' }} />
            Loading invoices...
          </div>
        ) : invoices.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '52px 20px', color: 'var(--text-muted)' }}>
            <FileText size={44} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.35 }} />
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-heading)', margin: '0 0 6px 0' }}>
              No Invoices Found
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 16px 0' }}>
              Generate formal tax invoices for your clients and track payment receipts.
            </p>
            <button className="btn btn-primary btn-sm" onClick={handleCreateNew}>
              <Plus size={14} /> Create First Invoice
            </button>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                  <tr>
                    <th>Invoice No</th>
                    <th>Bill To / Client</th>
                    <th>Invoice Date</th>
                    <th>Due Date</th>
                    <th>Total Amount (₹)</th>
                    <th>Paid (₹)</th>
                    <th>Balance Due (₹)</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices
                    .slice((invoicePage - 1) * 10, invoicePage * 10)
                    .map((inv) => {
                    const curr = inv.currency || '₹';
                    return (
                      <tr key={inv._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--primary)' }}>
                            <FileText size={15} /> #{inv.invoiceNo}
                          </div>
                          {inv.poNumber && (
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>PO: {inv.poNumber}</div>
                          )}
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-heading)', fontSize: 13, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {inv.billTo?.split('\n')[0] || 'Unknown Recipient'}
                          </div>
                          {inv.client?.company && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Building size={11} /> {inv.client.company}
                            </div>
                          )}
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {inv.date ? new Date(inv.date).toLocaleDateString() : '-'}
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : 'Due on Receipt'}
                        </td>
                        <td style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-heading)' }}>
                          {curr}{Number(inv.total || 0).toLocaleString()}
                        </td>
                        <td style={{ fontWeight: 600, fontSize: 13, color: '#1D35C7' }}>
                          {curr}{Number(inv.amountPaid || 0).toLocaleString()}
                        </td>
                        <td style={{ fontWeight: 800, fontSize: 13, color: (inv.balanceDue || 0) > 0 ? '#D97706' : '#3452FF' }}>
                          {curr}{Number(inv.balanceDue || 0).toLocaleString()}
                        </td>
                        <td>{getStatusBadge(inv.status)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {(inv.balanceDue || 0) > 0 && (
                              <button
                                type="button"
                                onClick={() => handleOpenPaymentModal(inv)}
                                className="btn btn-sm"
                                style={{
                                  padding: '4px 10px',
                                  background: '#3452FF',
                                  color: '#ffffff',
                                  border: 'none',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                }}
                                title="Receive Payment & Deposit into Account"
                              >
                                <DollarSign size={13} />
                                Deposit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setPrintInvoice(inv)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 8px' }}
                              title="Print / Save PDF"
                            >
                              <Printer size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEmailModal(inv)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 8px', color: '#2563EB' }}
                              title="Email Invoice to Client"
                            >
                              <Mail size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEdit(inv)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 8px' }}
                              title="Edit Invoice"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(inv)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '4px 8px', color: '#EF4444' }}
                              title="Delete Invoice"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={invoicePage}
                totalPages={Math.ceil(invoices.length / 10) || 1}
                totalItems={invoices.length}
                itemsPerPage={10}
                onPageChange={setInvoicePage}
              />
            </div>
          </>
        )}
      </div>

      {/* Interactive Invoice Editor Modal */}
      {editorOpen && (
        <InvoiceEditorModal
          isOpen={editorOpen}
          onClose={() => {
            setEditorOpen(false);
            setInvoiceToEdit(null);
          }}
          invoiceToEdit={invoiceToEdit}
          onSaved={() => fetchData()}
          clients={clients}
        />
      )}

      {/* Printable Invoice View */}
      {printInvoice && (
        <InvoicePrintView
          invoice={printInvoice}
          onClose={() => setPrintInvoice(null)}
        />
      )}

      {/* Quick Email Dispatch Modal */}
      {emailModalInvoice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={(e) => e.target === e.currentTarget && setEmailModalInvoice(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 480,
              background: '#ffffff',
              borderRadius: 14,
              padding: 24,
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
              animation: 'slideUp 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: '#EAF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563EB' }}>
                  <Send size={16} />
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--text-heading)' }}>
                  Email Invoice #{emailModalInvoice.invoiceNo}
                </h3>
              </div>
              <button
                onClick={() => setEmailModalInvoice(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSendEmail}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label">
                  Recipient Email Address <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="client@company.com"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label">
                  Custom Message (optional)
                </label>
                <textarea
                  rows={4}
                  className="form-textarea"
                  value={emailCustomMessage}
                  onChange={(e) => setEmailCustomMessage(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEmailModalInvoice(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="btn btn-primary"
                >
                  {sendingEmail ? (
                    <>
                      <div className="loading-spinner" style={{ width: 14, height: 14 }} /> Sending...
                    </>
                  ) : (
                    <>
                      <Send size={14} /> Send Invoice Email
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receive Payment & Deposit into Account Modal */}
      {paymentModalInvoice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1050,
            backdropFilter: 'blur(3px)',
            padding: 16,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 16,
              width: '100%',
              maxWidth: 480,
              padding: 24,
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)',
              border: '1px solid #E2E8F0',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D35C7' }}>
                  <Landmark size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                    Receive & Deposit Payment
                  </h3>
                  <div style={{ fontSize: 12, color: '#64748B' }}>
                    Invoice #{paymentModalInvoice.invoiceNo} — {paymentModalInvoice.billTo?.split('\n')[0]}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setPaymentModalInvoice(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Balance Due Notice */}
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 14px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 11, color: '#64748B', display: 'block', fontWeight: 600 }}>Invoice Total</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>
                  {paymentModalInvoice.currency || '₹'}{Number(paymentModalInvoice.total || 0).toLocaleString()}
                </span>
              </div>
              <div>
                <span style={{ fontSize: 11, color: '#1D35C7', display: 'block', fontWeight: 600 }}>Already Paid</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#1D35C7' }}>
                  {paymentModalInvoice.currency || '₹'}{Number(paymentModalInvoice.amountPaid || 0).toLocaleString()}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 11, color: '#DC2626', display: 'block', fontWeight: 600 }}>Balance Due</span>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#DC2626' }}>
                  {paymentModalInvoice.currency || '₹'}{Number(paymentModalInvoice.balanceDue || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                  Payment Amount to Deposit ({paymentModalInvoice.currency || '₹'}) <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="1"
                  max={paymentModalInvoice.balanceDue || undefined}
                  required
                  className="form-input"
                  style={{ fontWeight: 700, fontSize: 14 }}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>
                  Deposit Into Account <span style={{ color: '#EF4444' }}>*</span>
                </label>
                <select
                  required
                  className="form-select"
                  value={paymentAccount}
                  onChange={(e) => setPaymentAccount(e.target.value)}
                  style={{ fontWeight: 600 }}
                >
                  <option value="">Select Company Account...</option>
                  {companyAccounts.map((acc) => (
                    <option key={acc._id} value={acc._id}>
                      {acc.name} — Current Balance: ₹{Number(acc.currentBalance || 0).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="crm-grid-2-responsive" style={{ gap: 10 }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>Payment Method</label>
                  <select
                    className="form-select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="bank_transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                    <option value="upi">UPI / GPay / PhonePe</option>
                    <option value="cheque">Cheque</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other Gateway</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>Payment Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>UTR / Txn Reference (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. UTR1234567890 or Cheque #..."
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: 12 }}>Notes (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Part payment received via client bank account..."
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12, borderTop: '1px solid #E2E8F0', paddingTop: 14 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPaymentModalInvoice(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={recordingPayment}
                  className="btn btn-primary"
                  style={{ background: '#3452FF', borderColor: '#3452FF', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  {recordingPayment ? 'Depositing...' : 'Confirm Deposit into Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
