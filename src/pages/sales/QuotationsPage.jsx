import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { quotationsAPI, leadsAPI, clientsAPI } from '../../api';
import { Plus, Search, FileText, Send, Eye, Edit3, Trash2, Building, CheckCircle, XCircle, Clock, GitBranch, Share2, History, RotateCcw, Megaphone, Globe } from 'lucide-react';
import Swal from 'sweetalert2';
import ProposalCanvasModal from './ProposalCanvasModal';
import PaginationControls from '../../components/common/PaginationControls';

const QUOTATION_STATUSES = ['all', 'pending_approval', 'approved', 'rejected_approval', 'draft', 'sent', 'viewed', 'negotiation', 'accepted', 'rejected', 'expired', 'superseded'];

export default function QuotationsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const leadIdParam = searchParams.get('lead');
  const clientIdParam = searchParams.get('client');
  const urlStatusParam = searchParams.get('status') || '';
  const urlResetParam = searchParams.get('reset') || '';
  const hasUrlFilter = Boolean((urlStatusParam && QUOTATION_STATUSES.includes(urlStatusParam)) || urlResetParam);

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState(() => {
    if (urlStatusParam && QUOTATION_STATUSES.includes(urlStatusParam)) return urlStatusParam;
    if (urlResetParam) return 'all';
    return sessionStorage.getItem('quotations_statusTab') || 'all';
  });
  const [onlyLatest, setOnlyLatest] = useState(true);
  const [search, setSearch] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('quotations_search') || '')));
  const [quotationPage, setQuotationPage] = useState(() => {
    if (hasUrlFilter) return 1;
    const saved = sessionStorage.getItem('quotations_page');
    return saved ? parseInt(saved, 10) : 1;
  });

  const lastUrlKeyRef = useRef(searchParams.toString());

  useEffect(() => {
    const currentKey = searchParams.toString();
    if (currentKey === lastUrlKeyRef.current) return;
    lastUrlKeyRef.current = currentKey;
    if (!hasUrlFilter) return;
    if (urlStatusParam && QUOTATION_STATUSES.includes(urlStatusParam)) {
      setStatusTab(urlStatusParam);
    } else if (urlResetParam) {
      setStatusTab('all');
    }
    setSearch('');
    setQuotationPage(1);
  }, [searchParams, hasUrlFilter, urlStatusParam, urlResetParam]);
  const [leads, setLeads] = useState([]);
  const [clients, setClients] = useState([]);

  const [selectedQuotationIds, setSelectedQuotationIds] = useState([]);

  // Version History Modal State
  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [versionHistory, setVersionHistory] = useState([]);
  const [versionTargetQuote, setVersionTargetQuote] = useState(null);
  const [loadingVersions, setLoadingVersions] = useState(false);

  useEffect(() => {
    sessionStorage.setItem('quotations_statusTab', statusTab);
    sessionStorage.setItem('quotations_search', search);
    sessionStorage.setItem('quotations_page', quotationPage.toString());
    setSelectedQuotationIds([]);
  }, [statusTab, search, quotationPage]);

  // Proposal Canvas Modal State
  const [canvasModalOpen, setCanvasModalOpen] = useState(!!(leadIdParam || clientIdParam));
  const [activeQuotation, setActiveQuotation] = useState(null);
  const [isModalEditing, setIsModalEditing] = useState(!!(leadIdParam || clientIdParam));

  useEffect(() => {
    fetchQuotations();
    fetchLeadsAndClients();
  }, [statusTab, onlyLatest]);

  useEffect(() => {
    if (leadIdParam || clientIdParam) {
      setActiveQuotation(null);
      setIsModalEditing(true);
      setCanvasModalOpen(true);
    }
  }, [leadIdParam, clientIdParam]);

  const fetchQuotations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusTab !== 'all') params.status = statusTab;
      if (onlyLatest) params.onlyLatest = 'true';
      const { data } = await quotationsAPI.getAll(params);
      setQuotations(data.data.quotations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeadsAndClients = async () => {
    try {
      const [lRes, cRes] = await Promise.all([
        leadsAPI.getAll({ limit: 10000 }),
        clientsAPI.getAll({ limit: 10000 }),
      ]);
      setLeads(lRes.data.data.leads || []);
      setClients(cRes.data.data.clients || []);
    } catch {}
  };

  const getQuotationTemplateType = (q) => {
    if (q?.templateType) return q.templateType;
    const text = (q?.services || []).map(s => (s.name || '') + ' ' + (s.description || '')).join(' ').toLowerCase();
    if (text.includes('social') || text.includes('meta') || text.includes('reel') || text.includes('instagram') || text.includes('post') || text.includes('facebook') || text.includes('ad')) {
      return 'social_media';
    }
    return 'custom_web_app';
  };

  const handleOpenNew = () => {
    setActiveQuotation(null);
    setIsModalEditing(true);
    setCanvasModalOpen(true);
  };

  const handleOpenEdit = (q) => {
    setActiveQuotation(q);
    setIsModalEditing(true);
    setCanvasModalOpen(true);
  };

  const handleOpenPreview = (q) => {
    setActiveQuotation(q);
    setIsModalEditing(false);
    setCanvasModalOpen(true);
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await quotationsAPI.updateStatus(id, status);
      Swal.fire({
        icon: 'success',
        title: `Status set to ${status.toUpperCase()}`,
        timer: 1200,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      fetchQuotations();
      if (activeQuotation && activeQuotation._id === id) {
        setActiveQuotation(prev => ({ ...prev, status }));
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
    }
  };
  
  const handleApprove = async (id) => {
    try {
      await quotationsAPI.approve(id);
      Swal.fire({
        icon: 'success',
        title: 'Quotation Approved!',
        text: 'Proposal has been approved by SuperAdmin and is ready to email to the client.',
        confirmButtonColor: '#3452FF',
        timer: 2000,
      });
      fetchQuotations();
      if (activeQuotation && activeQuotation._id === id) {
        setActiveQuotation(prev => ({ ...prev, status: 'approved' }));
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Approval Failed', text: err.response?.data?.message || 'Could not approve quotation' });
    }
  };

  const handleReject = async (id) => {
    const { value: reason } = await Swal.fire({
      title: 'Reject Quotation Proposal?',
      input: 'text',
      inputLabel: 'Reason for rejection (sent to sales employee):',
      inputPlaceholder: 'e.g., Update pricing, add 18% GST, revise deliverables...',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      confirmButtonText: 'Reject Proposal',
    });

    if (reason !== undefined) {
      try {
        await quotationsAPI.reject(id, reason);
        Swal.fire({
          icon: 'info',
          title: 'Quotation Rejected',
          text: 'Sales employee notified to update quotation.',
          confirmButtonColor: '#3452FF',
          timer: 2000,
        });
        fetchQuotations();
        if (activeQuotation && activeQuotation._id === id) {
          setActiveQuotation(prev => ({ ...prev, status: 'rejected_approval', rejectionReason: reason }));
        }
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Could not reject quotation' });
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      if (newStatus === 'approved' && !isAdminOrManager) {
        return Swal.fire({
          icon: 'warning',
          title: 'Permission Denied',
          text: 'Only SuperAdmin / Admin can approve quotations.',
          confirmButtonColor: '#3452FF'
        });
      }
      await quotationsAPI.updateStatus(id, newStatus);
      Swal.fire({
        icon: 'success',
        title: 'Status Updated!',
        text: `Quotation status updated to ${newStatus.replace('_', ' ').toUpperCase()}`,
        timer: 1500,
        showConfirmButton: false
      });
      fetchQuotations();
      if (activeQuotation && activeQuotation._id === id) {
        setActiveQuotation(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: err.response?.data?.message || 'Could not update quotation status'
      });
    }
  };

  const handleRequestApproval = async (id) => {
    try {
      await quotationsAPI.requestApproval(id);
      Swal.fire({
        icon: 'success',
        title: 'Approval Requested!',
        text: 'Quotation submitted to SuperAdmin for verification.',
        confirmButtonColor: '#3452FF',
        timer: 2000,
      });
      fetchQuotations();
      if (activeQuotation && activeQuotation._id === id) {
        setActiveQuotation(prev => ({ ...prev, status: 'pending_approval' }));
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Could not request approval' });
    }
  };

  const handleDelete = async (id, quotationNo) => {
    const res = await Swal.fire({
      title: 'Delete Quotation?',
      text: `Are you sure you want to delete ${quotationNo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
      iconColor: '#EF4444',
    });
    if (res.isConfirmed) {
      try {
        await quotationsAPI.delete(id);
        Swal.fire({ icon: 'success', title: 'Deleted', timer: 1200, showConfirmButton: false, iconColor: '#3452FF' });
        fetchQuotations();
        if (activeQuotation && activeQuotation._id === id) {
          setCanvasModalOpen(false);
          setActiveQuotation(null);
        }
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete quotation' });
      }
    }
  };

  const handleCreateRevision = async (q) => {
    const nextVer = (q.version || 1) + 1;
    const { value: revisionReason } = await Swal.fire({
      title: `Create Revision (V${nextVer})?`,
      html: `
        <div style="text-align: left; font-size: 13.5px; color: #374151;">
          <p>Cloning quotation <strong>${q.quotationNo}</strong> to create <strong>Version ${nextVer}</strong>.</p>
          <p style="font-size: 12px; color: #64748b;">Previous version will be preserved as read-only history. You can then edit deliverables and negotiated rates on the new version.</p>
          <label style="display: block; font-weight: 600; margin-top: 10px; margin-bottom: 4px;">Reason for Revision (Optional):</label>
          <input id="swal-rev-reason" class="swal2-input" style="width: 100%; margin: 0; font-size: 13px;" placeholder="e.g. Applied 10% negotiated discount, adjusted scope" />
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: `Yes, Create V${nextVer}`,
      confirmButtonColor: '#3452FF',
      cancelButtonText: 'Cancel',
      preConfirm: () => {
        return (document.getElementById('swal-rev-reason')?.value || '').trim();
      }
    });

    if (revisionReason !== undefined) {
      Swal.fire({
        title: 'Creating Revision...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      try {
        const res = await quotationsAPI.createRevision(q._id, { revisionReason });
        const newRev = res.data?.data || res.data;
        Swal.fire({
          icon: 'success',
          title: `Revision ${newRev.quotationNo} Created!`,
          text: 'Opening proposal canvas to adjust scope and pricing.',
          timer: 1600,
          showConfirmButton: false
        });
        await fetchQuotations();
        handleOpenEdit(newRev);
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Could not create revision' });
      }
    }
  };

  const handleOpenVersionHistory = async (q) => {
    setVersionTargetQuote(q);
    setVersionModalOpen(true);
    setLoadingVersions(true);
    try {
      const res = await quotationsAPI.getVersions(q._id);
      setVersionHistory(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
      setVersionHistory([]);
    } finally {
      setLoadingVersions(false);
    }
  };

  const handleCopyPublicLink = (q) => {
    const publicUrl = `${window.location.origin}/proposals/view/${q._id}`;
    navigator.clipboard.writeText(publicUrl);
    Swal.fire({
      icon: 'success',
      title: 'Client Proposal Link Copied!',
      html: `
        <div style="text-align: left; font-size: 13px; color: #374151;">
          <p>The client portal link has been copied to your clipboard:</p>
          <input value="${publicUrl}" readonly class="swal2-input" style="width: 100%; margin: 6px 0 14px 0; font-size: 12px;" />
          <p style="font-size: 12px; color: #64748b;">Clients can view the proposal on any device, print PDF, and click <strong>"Accept & Authorize"</strong>.</p>
        </div>
      `,
      confirmButtonText: 'Got It',
      confirmButtonColor: '#3452FF'
    });
  };

  const handleSelectAllQuotations = (e) => {
    if (e.target.checked) {
      setSelectedQuotationIds(filteredQuotations.map(q => q._id));
    } else {
      setSelectedQuotationIds([]);
    }
  };

  const handleSelectOneQuotation = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedQuotationIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDeleteQuotations = async () => {
    if (!selectedQuotationIds.length) return;
    const res = await Swal.fire({
      title: `Delete ${selectedQuotationIds.length} Selected Quotations?`,
      text: 'Are you sure you want to delete these commercial proposals permanently? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: `Yes, Delete ${selectedQuotationIds.length} Quotations`,
      cancelButtonText: 'Cancel'
    });

    if (res.isConfirmed) {
      Swal.fire({
        title: 'Deleting Quotations...',
        text: 'Please wait while proposals are being removed...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      try {
        await quotationsAPI.bulkDelete(selectedQuotationIds);
        Swal.fire({
          icon: 'success',
          title: 'Quotations Deleted!',
          text: `${selectedQuotationIds.length} commercial proposals removed successfully.`,
          timer: 1500,
          showConfirmButton: false
        });
        setSelectedQuotationIds([]);
        fetchQuotations();
      } catch (err) {
        console.error('Bulk delete failed:', err);
        Swal.fire({
          icon: 'error',
          title: 'Bulk Delete Failed',
          text: err.response?.data?.message || 'Could not delete selected quotations'
        });
      }
    }
  };

  const handleSendEmail = async (q) => {
    const isSales = user?.role === 'sales';
    if (isSales && q.status !== 'approved' && q.status !== 'sent' && q.status !== 'viewed' && q.status !== 'accepted') {
      if (q.status === 'pending_approval') {
        return Swal.fire({
          icon: 'warning',
          title: 'Approval Pending',
          text: 'This quotation is currently PENDING SuperAdmin approval. You cannot send it to the client until SuperAdmin approves it.',
          confirmButtonColor: '#3452FF'
        });
      } else if (q.status === 'rejected_approval') {
        return Swal.fire({
          icon: 'error',
          title: 'Approval Rejected',
          text: `SuperAdmin rejected this quotation: "${q.rejectionReason || 'Requires revision'}". Please edit and request approval again.`,
          confirmButtonColor: '#3452FF'
        });
      } else {
        const reqRes = await Swal.fire({
          icon: 'question',
          title: 'SuperAdmin Approval Required',
          text: 'This quotation must be approved by SuperAdmin before emailing to client. Submit for approval now?',
          showCancelButton: true,
          confirmButtonColor: '#3452FF',
          confirmButtonText: 'Submit for Approval'
        });
        if (reqRes.isConfirmed) {
          handleRequestApproval(q._id);
        }
        return;
      }
    }

    const recipientEmail = q.client?.email || q.lead?.email;
    const res = await Swal.fire({
      title: 'Email Official Quotation?',
      html: `
        <div style="text-align: left; font-size: 14px; color: #334155;">
          <p><strong>Quotation:</strong> ${q.quotationNo || 'Proposal'}</p>
          <p><strong>Recipient:</strong> <span style="color:#3452FF; font-weight:700;">${recipientEmail || 'Lead / Client Email'}</span></p>
          <p style="font-size: 12px; color: #64748b; margin-top: 8px;">An official proposal with itemized services, pricing breakdown, bank details and terms will be dispatched to their inbox.</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
      confirmButtonText: 'Yes, Send Email Now',
      cancelButtonText: 'Cancel',
      allowOutsideClick: false,
    });

    if (res.isConfirmed) {
      Swal.fire({
        title: 'Dispatching Email...',
        text: 'Connecting to mail server and sending proposal...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      try {
        const response = await quotationsAPI.sendEmail(q._id);
        Swal.fire({
          icon: 'success',
          title: 'Quotation Emailed!',
          text: response.data?.message || `Proposal successfully dispatched to ${recipientEmail}`,
          confirmButtonColor: '#3452FF',
          timer: 2000,
          showConfirmButton: true,
        });
        fetchQuotations();
        setCanvasModalOpen(false);
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Email Dispatch Failed',
          text: err.response?.data?.message || 'Could not connect to SMTP server',
          confirmButtonColor: '#3452FF',
        });
      }
    }
  };

  const filteredQuotations = quotations.filter(q => {
    if (!search) return true;
    const term = search.toLowerCase();
    const targetName = (q.client?.name || q.lead?.name || '').toLowerCase();
    const targetComp = (q.client?.company || q.lead?.company || '').toLowerCase();
    const creatorName = (q.createdBy?.name || '').toLowerCase();
    const qNo = (q.quotationNo || '').toLowerCase();
    return qNo.includes(term) || targetName.includes(term) || targetComp.includes(term) || creatorName.includes(term);
  });

  const isAdminOrManager = user?.role === 'admin' || user?.role === 'management';

  const renderStatusBadge = (status, rejectionReason) => {
    switch (status) {
      case 'pending_approval':
        return (
          <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: '#FEF3C7', color: '#92400E', border: '1px solid #FDE68A', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={11} /> PENDING APPROVAL
          </span>
        );
      case 'approved':
        return (
          <span style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: '#DBEAFE', color: '#1D35C7', border: '1px solid #C7D2FE', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle size={11} /> APPROVED
          </span>
        );
      case 'rejected_approval':
        return (
          <span title={rejectionReason ? `Reason: ${rejectionReason}` : ''} style={{ fontSize: 11, fontWeight: 800, padding: '3px 8px', borderRadius: 6, background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'help' }}>
            <XCircle size={11} /> REJECTED
          </span>
        );
      case 'sent':
        return <span className="status-pill status-active">SENT</span>;
      case 'viewed':
        return <span className="status-pill status-contacted">VIEWED</span>;
      case 'accepted':
        return <span className="status-pill status-won">ACCEPTED</span>;
      case 'rejected':
        return <span className="status-pill status-lost">REJECTED</span>;
      default:
        return <span className="status-pill status-new">{status?.toUpperCase() || 'DRAFT'}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, minWidth: 0, boxSizing: 'border-box' }}>
      {/* Cobalt & Obsidian Hero Banner */}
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
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.22)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Sales Quotations & Proposals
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
              <FileText size={12} /> PROPOSAL PIPELINE
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#C7D2FE', opacity: 0.95 }}>
            {isAdminOrManager
              ? 'Review, approve, and track commercial proposals created by sales representatives'
              : 'Generate proposals, request SuperAdmin approval, and track client dispatches'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {selectedQuotationIds.length > 0 && (
            <button
              className="btn"
              style={{
                background: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.2)',
                cursor: 'pointer',
              }}
              onClick={handleBulkDeleteQuotations}
            >
              <Trash2 size={15} /> Delete Selected ({selectedQuotationIds.length})
            </button>
          )}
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
            onClick={handleOpenNew}
          >
            <Plus size={16} /> Generate New Quotation
          </button>
        </div>
      </div>

      {/* Main Card: Status Tabs + Filter Toolbar + Table */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Status Tabs Strip */}
        <div
          style={{
            flexShrink: 0,
            padding: '10px 14px',
            borderBottom: '1px solid #E2E8F0',
            background: '#FFFFFF',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            {QUOTATION_STATUSES.map((s) => {
              const isActive = statusTab === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setStatusTab(s);
                    setQuotationPage(1);
                    if (urlStatusParam || urlResetParam) {
                      const next = new URLSearchParams(searchParams);
                      next.delete('status');
                      next.delete('reset');
                      lastUrlKeyRef.current = next.toString();
                      setSearchParams(next, { replace: true });
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: isActive ? '1px solid #3452FF' : '1px solid #E2E8F0',
                    background: isActive ? '#3452FF' : '#F8FAFC',
                    color: isActive ? '#FFFFFF' : '#475569',
                    fontSize: 11.5,
                    fontWeight: isActive ? 700 : 600,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {s.replace('_', ' ').toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + Latest Toggle Bar */}
        <div
          style={{
            flexShrink: 0,
            padding: '10px 16px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div className="search-box" style={{ maxWidth: 440, flex: '1 1 260px', background: '#FFFFFF' }}>
            <Search size={15} />
            <input
              className="search-input"
              placeholder="Search by quote #, client, lead company, creator..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer',
              userSelect: 'none',
              background: '#FFFFFF',
              padding: '6px 12px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
            }}
          >
            <input
              type="checkbox"
              checked={onlyLatest}
              onChange={(e) => setOnlyLatest(e.target.checked)}
              style={{ width: 15, height: 15, accentColor: '#3452FF', cursor: 'pointer' }}
            />
            Latest Revisions Only
          </label>
        </div>

        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', flex: 1 }}>
            <div className="loading-spinner" style={{ margin: '0 auto 10px' }} />
            <div style={{ fontSize: 13, color: '#64748B' }}>Loading quotations...</div>
          </div>
        ) : filteredQuotations.length === 0 ? (
          <div className="empty-state" style={{ flex: 1 }}>
            <FileText size={36} />
            <h3>No Quotations Found</h3>
            <p>Generate formal commercial proposals for leads and client accounts.</p>
            <button className="btn btn-primary btn-sm" onClick={handleOpenNew}>
              <Plus size={14} /> Generate Quotation
            </button>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="table" style={{ width: '100%' }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#F8FAFC' }}>
                  <tr>
                    <th style={{ width: 38, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={filteredQuotations.length > 0 && selectedQuotationIds.length === filteredQuotations.length}
                        onChange={handleSelectAllQuotations}
                        style={{ cursor: 'pointer', width: 15, height: 15, accentColor: '#3452FF' }}
                      />
                    </th>
                    <th>Quotation #</th>
                    <th>Target Lead / Client</th>
                    {isAdminOrManager && <th>Created By</th>}
                    <th>Domain Category</th>
                    <th>Total Value</th>
                    <th>Valid Until</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right', minWidth: 280 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotations
                    .slice((quotationPage - 1) * 7, quotationPage * 7)
                    .map((q) => (
                    <tr key={q._id}>
                      <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedQuotationIds.includes(q._id)}
                          onChange={(e) => handleSelectOneQuotation(q._id, e)}
                          style={{ cursor: 'pointer', width: 15, height: 15, accentColor: '#3452FF' }}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 800, color: '#2440EB', fontSize: 13 }}>
                            {q.quotationNo}
                          </span>
                          <button
                            onClick={() => handleOpenVersionHistory(q)}
                            title="Click to view full revision history"
                            style={{
                              background: (q.version || 1) > 1 ? '#F3E8FF' : '#F1F5F9',
                              color: (q.version || 1) > 1 ? '#7E22CE' : '#475569',
                              border: '1px solid ' + ((q.version || 1) > 1 ? '#E9D5FF' : '#CBD5E1'),
                              fontSize: 10,
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: 4,
                              cursor: 'pointer'
                            }}
                          >
                            V{q.version || 1}
                          </button>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong style={{ color: '#0F172A', fontSize: 13 }}>
                            {q.customClientHeading || q.client?.company || q.lead?.company || q.client?.name || q.lead?.name || 'Valued Prospect'}
                          </strong>
                          {(q.client?.email || q.lead?.email) && (
                            <div style={{ fontSize: 11, color: '#64748B' }}>
                              {q.client?.email || q.lead?.email}
                            </div>
                          )}
                        </div>
                      </td>
                      {isAdminOrManager && (
                        <td>
                          <span style={{ fontWeight: 600, fontSize: 12.5, color: '#334155' }}>
                            {q.createdBy?.name || 'Admin'}
                          </span>
                        </td>
                      )}
                      <td>
                        {(() => {
                          const tplType = getQuotationTemplateType(q);
                          const isAds = /social|meta|ads|seo|google/i.test(tplType);
                          return (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              whiteSpace: 'nowrap',
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: 6,
                              background: isAds ? '#EFF6FF' : '#EEF2FF',
                              color: isAds ? '#1D4ED8' : '#2440EB',
                              border: `1px solid ${isAds ? '#BFDBFE' : '#C7D2FE'}`
                            }}>
                              {isAds ? (
                                <>
                                  <Megaphone size={12} style={{ marginRight: 4, display: 'inline' }} />
                                  Social Media & Ads
                                </>
                              ) : (
                                <>
                                  <Globe size={12} style={{ marginRight: 4, display: 'inline' }} />
                                  Web & Software
                                </>
                              )}
                            </span>
                          );
                        })()}
                      </td>
                      <td style={{ fontWeight: 700, color: '#0F172A', fontSize: 13.5, whiteSpace: 'nowrap' }}>
                        ₹{q.totalAmount?.toLocaleString() || 0}
                      </td>
                      <td style={{ fontSize: 12.5, color: '#64748B', whiteSpace: 'nowrap' }}>
                        {new Date(q.validUntil).toLocaleDateString()}
                      </td>
                      <td>
                        <select
                          className="status-select"
                          value={q.status || 'draft'}
                          onChange={(e) => handleStatusChange(q._id, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: 6,
                            fontSize: 10.5,
                            fontWeight: 800,
                            cursor: 'pointer',
                            outline: 'none',
                            textTransform: 'uppercase',
                            border: q.status === 'approved' ? '1px solid #C7D2FE' :
                                    q.status === 'pending_approval' ? '1px solid #FDE68A' :
                                    q.status === 'sent' ? '1px solid #BFDBFE' :
                                    q.status === 'accepted' ? '1px solid #C7D2FE' :
                                    q.status === 'rejected' || q.status === 'rejected_approval' ? '1px solid #FCA5A5' : '1px solid #CBD5E1',
                            background: q.status === 'approved' ? '#DBEAFE' :
                                        q.status === 'pending_approval' ? '#FEF3C7' :
                                        q.status === 'sent' ? '#EFF6FF' :
                                        q.status === 'accepted' ? '#EEF2FF' :
                                        q.status === 'rejected' || q.status === 'rejected_approval' ? '#FEE2E2' : '#F8FAFC',
                            color: q.status === 'approved' ? '#1D35C7' :
                                   q.status === 'pending_approval' ? '#92400E' :
                                   q.status === 'sent' ? '#1D4ED8' :
                                   q.status === 'accepted' ? '#2440EB' :
                                   q.status === 'rejected' || q.status === 'rejected_approval' ? '#991B1B' : '#475569',
                          }}
                        >
                          <option value="draft">DRAFT</option>
                          <option value="pending_approval">PENDING APPROVAL</option>
                          <option value="approved">APPROVED</option>
                          <option value="sent">SENT</option>
                          <option value="viewed">VIEWED</option>
                          <option value="negotiation">NEGOTIATION</option>
                          <option value="accepted">ACCEPTED</option>
                          <option value="rejected">REJECTED</option>
                          <option value="rejected_approval">REJECTED APPROVAL</option>
                          <option value="expired">EXPIRED</option>
                        </select>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {isAdminOrManager && q.status === 'pending_approval' && (
                            <>
                              <button
                                className="btn btn-sm"
                                style={{ background: '#3452FF', color: '#ffffff', padding: '4px 7px', display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, fontSize: 11, borderRadius: 6 }}
                                onClick={() => handleApprove(q._id)}
                                title="Approve Quotation"
                              >
                                <CheckCircle size={12} /> Approve
                              </button>
                              <button
                                className="btn btn-sm"
                                style={{ background: '#EF4444', color: '#ffffff', padding: '4px 7px', display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, fontSize: 11, borderRadius: 6 }}
                                onClick={() => handleReject(q._id)}
                                title="Reject Quotation"
                              >
                                <XCircle size={12} /> Reject
                              </button>
                            </>
                          )}

                          {!isAdminOrManager && (q.status === 'draft' || q.status === 'rejected_approval') && (
                            <button
                              className="btn btn-sm"
                              style={{ background: '#F59E0B', color: '#ffffff', padding: '4px 7px', display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, fontSize: 11, borderRadius: 6 }}
                              onClick={() => handleRequestApproval(q._id)}
                              title="Submit to SuperAdmin for Approval"
                            >
                              <Clock size={12} /> Request
                            </button>
                          )}

                          <button
                            className="btn btn-sm"
                            style={{
                              background: q.status === 'approved' || q.status === 'sent' || isAdminOrManager ? '#2440EB' : '#94a3b8',
                              color: '#ffffff',
                              padding: '4px 8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontWeight: 600,
                              fontSize: 11,
                              borderRadius: 6,
                              cursor: !isAdminOrManager && q.status === 'pending_approval' ? 'not-allowed' : 'pointer'
                            }}
                            onClick={() => handleSendEmail(q)}
                            title={q.status === 'pending_approval' && !isAdminOrManager ? 'Pending SuperAdmin Approval' : 'Send Proposal via Email'}
                          >
                            <Send size={12} /> Email
                          </button>

                          <button
                            className="btn btn-sm"
                            style={{ background: '#7C3AED', color: '#ffffff', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 11, borderRadius: 6 }}
                            onClick={() => handleCreateRevision(q)}
                            title={`Create Negotiation Revision V${(q.version || 1) + 1}`}
                          >
                            <GitBranch size={12} /> V{(q.version || 1) + 1}
                          </button>

                          <button
                            className="btn btn-sm"
                            style={{ background: '#2440EB', color: '#ffffff', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, fontSize: 11, borderRadius: 6 }}
                            onClick={() => handleCopyPublicLink(q)}
                            title="Copy Client Proposal Link (View, Print & 1-Click Acceptance)"
                          >
                            <Share2 size={12} /> Share
                          </button>

                          <button
                            className="btn btn-sm"
                            style={{ background: '#0284C7', color: '#ffffff', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, fontSize: 11, borderRadius: 6 }}
                            onClick={() => handleOpenPreview(q)}
                            title="Download / View Proposal Document"
                          >
                            <FileText size={12} /> View
                          </button>

                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, fontSize: 11, borderRadius: 6 }}
                            onClick={() => handleOpenEdit(q)}
                            title="Edit Quotation in Document Canvas"
                          >
                            <Edit3 size={12} style={{ color: '#3452FF' }} /> Edit
                          </button>

                          {isAdminOrManager && (
                            <button
                              className="btn btn-ghost btn-sm"
                              style={{ color: '#DC2626', padding: '4px 6px' }}
                              onClick={() => handleDelete(q._id, q.quotationNo)}
                              title="Delete Quotation"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ flexShrink: 0, borderTop: '1px solid #E2E8F0', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={quotationPage}
                totalPages={Math.ceil(filteredQuotations.length / 7) || 1}
                totalItems={filteredQuotations.length}
                itemsPerPage={7}
                onPageChange={setQuotationPage}
              />
            </div>
          </>
        )}
      </div>

      {/* UNIFIED PROPOSAL CANVAS MODAL (WYSIWYG DOCUMENT EDIT & PREVIEW) */}
      <ProposalCanvasModal
        isOpen={canvasModalOpen}
        onClose={() => {
          setCanvasModalOpen(false);
          setActiveQuotation(null);
        }}
        quotation={activeQuotation}
        initialIsEditing={isModalEditing}
        leads={leads}
        clients={clients}
        onSaved={(savedDoc) => {
          fetchQuotations();
          if (savedDoc) setActiveQuotation(savedDoc);
        }}
        onSendEmail={(id, quotationNo, recipientEmail) => {
          handleSendEmail(id, quotationNo, recipientEmail);
        }}
      />

      {/* Version History Modal */}
      {versionModalOpen && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="modal modal-lg" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <History size={18} color="#3452FF" />
                  Revision History: {versionTargetQuote?.rootQuotationNo || versionTargetQuote?.quotationNo}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
                  Audit trail of all commercial revisions, discounts and negotiations for this account.
                </p>
              </div>
              <button className="modal-close" onClick={() => setVersionModalOpen(false)}>×</button>
            </div>
            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {loadingVersions ? (
                <div style={{ padding: 30, textAlign: 'center' }}>
                  <div className="spinner" style={{ margin: '0 auto' }} />
                </div>
              ) : versionHistory.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                  No previous revisions found for this proposal.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {versionHistory.map(v => (
                    <div
                      key={v._id}
                      style={{
                        padding: '12px 16px',
                        borderRadius: 8,
                        border: v.isLatest ? '1.5px solid #3452FF' : '1px solid var(--border)',
                        background: v.isLatest ? '#F5F7FF' : 'var(--bg-secondary)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--text-heading)' }}>
                            {v.quotationNo}
                          </span>
                          <span className="badge" style={{ background: '#7E22CE', color: '#ffffff', fontWeight: 800, fontSize: 10 }}>
                            V{v.version || 1}
                          </span>
                          {v.isLatest && (
                            <span className="badge" style={{ background: '#3452FF', color: '#ffffff', fontWeight: 700, fontSize: 10 }}>
                              Active Version
                            </span>
                          )}
                          <span className={`badge badge-${v.status}`} style={{ textTransform: 'uppercase', fontSize: 10 }}>
                            {v.status}
                          </span>
                        </div>
                        {v.revisionReason && (
                          <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                            <strong>Revision Note:</strong> {v.revisionReason}
                          </div>
                        )}
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          Created by <strong>{v.createdBy?.name || 'Staff'}</strong> on {new Date(v.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div>
                          <div style={{ fontWeight: 900, color: '#3452FF', fontSize: 15 }}>
                            ₹{(v.totalAmount || 0).toLocaleString('en-IN')}
                          </div>
                          {v.discount > 0 && (
                            <div style={{ fontSize: 11, color: '#DC2626' }}>
                              Disc: ₹{v.discount.toLocaleString('en-IN')}
                            </div>
                          )}
                        </div>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: 11, padding: '4px 10px', gap: 4 }}
                          onClick={() => {
                            setVersionModalOpen(false);
                            handleOpenPreview(v);
                          }}
                        >
                          <Eye size={12} /> View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
