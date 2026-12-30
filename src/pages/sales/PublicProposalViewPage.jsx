import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { quotationsAPI } from '../../api';
import { CheckCircle2, MessageSquare, Printer, Clock, AlertTriangle, ArrowRight, ShieldCheck, Sparkles, Phone, Mail, Globe, MapPin } from 'lucide-react';
import Swal from 'sweetalert2';

export default function PublicProposalViewPage() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProposal();
  }, [id]);

  const fetchProposal = async () => {
    setLoading(true);
    try {
      const res = await quotationsAPI.getPublic(id);
      setQuotation(res.data?.data || res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Proposal could not be loaded or has expired.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAcceptProposal = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Accept & Approve Proposal',
      html: `
        <div style="text-align: left; font-size: 13px; color: #374151;">
          <p style="margin-bottom: 12px;">You are approving quotation <strong>${quotation.quotationNo}</strong> for <strong>₹${quotation.totalAmount?.toLocaleString('en-IN')}</strong>.</p>
          
          <label style="display: block; font-weight: 600; margin-bottom: 4px;">Approved By (Your Full Name) *:</label>
          <input id="swal-approved-name" class="swal2-input" style="width: 100%; margin: 0 0 10px 0; font-size: 13px;" placeholder="e.g. John Doe" />

          <label style="display: block; font-weight: 600; margin-bottom: 4px;">Official Email Address (Optional):</label>
          <input id="swal-approved-email" class="swal2-input" type="email" style="width: 100%; margin: 0 0 10px 0; font-size: 13px;" placeholder="name@company.com" />

          <label style="display: block; font-weight: 600; margin-bottom: 4px;">Approval Notes / Purchase Order No. (Optional):</label>
          <input id="swal-approved-notes" class="swal2-input" style="width: 100%; margin: 0; font-size: 13px;" placeholder="e.g. Approved as per discussion / PO-9812" />
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Yes, Approve Proposal',
      confirmButtonColor: '#3452FF',
      cancelButtonText: 'Cancel',
      focusConfirm: false,
      preConfirm: () => {
        const approvedByName = (document.getElementById('swal-approved-name')?.value || '').trim();
        const approvedByEmail = (document.getElementById('swal-approved-email')?.value || '').trim();
        const notes = (document.getElementById('swal-approved-notes')?.value || '').trim();

        if (!approvedByName) {
          Swal.showValidationMessage('Please enter the name of the person approving this proposal');
          return false;
        }
        return { approvedByName, approvedByEmail, notes };
      }
    });

    if (formValues) {
      setSubmitting(true);
      try {
        await quotationsAPI.acceptPublic(id, formValues);
        Swal.fire({
          icon: 'success',
          title: 'Proposal Approved!',
          text: `Thank you, ${formValues.approvedByName}! Your approval has been recorded. Our team will contact you shortly with the onboarding details.`,
          confirmButtonColor: '#3452FF',
        });
        fetchProposal();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Approval Failed', text: err.response?.data?.message || 'Failed to record approval' });
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleRequestChanges = async () => {
    const { value: feedback } = await Swal.fire({
      title: 'Request Revisions or Clarifications',
      input: 'textarea',
      inputLabel: 'Describe your requirements or questions:',
      inputPlaceholder: 'e.g. Please clarify milestone payment stages or update item deliverables...',
      showCancelButton: true,
      confirmButtonText: 'Submit Request',
      confirmButtonColor: '#3452FF',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Please write your feedback or required changes';
        }
      }
    });

    if (feedback) {
      setSubmitting(true);
      try {
        await quotationsAPI.requestChangesPublic(id, { feedback });
        Swal.fire({
          icon: 'info',
          title: 'Revision Request Sent',
          text: 'Our team will review your notes and prepare an updated quotation revision shortly.',
          confirmButtonColor: '#3452FF'
        });
        fetchProposal();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Submission Failed', text: err.response?.data?.message || 'Could not send feedback' });
      } finally {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f8fafc' }}>
        <div className="spinner" style={{ width: 44, height: 44, borderWidth: 3 }}></div>
        <div style={{ marginTop: 16, color: '#64748b', fontSize: 14, fontWeight: 600 }}>Loading Official Proposal...</div>
      </div>
    );
  }

  if (error || !quotation) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: 20 }}>
        <div style={{ maxWidth: 480, background: '#fff', padding: 36, borderRadius: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.06)', textAlign: 'center' }}>
          <AlertTriangle size={48} color="#dc2626" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Proposal Not Accessible</h2>
          <p style={{ color: '#64748b', fontSize: 14, lineHeight: 1.6 }}>{error || 'This proposal could not be retrieved. The link may have expired or been replaced by a newer revision.'}</p>
        </div>
      </div>
    );
  }

  const clientInfo = quotation.client || quotation.lead || {};
  const clientName = quotation.customClientHeading || clientInfo.company || clientInfo.name || 'Valued Client';
  const isAccepted = quotation.status === 'accepted';
  const isNegotiating = quotation.status === 'negotiation';

  return (
    <div style={{ background: '#f1f5f9', minHeight: '100vh', padding: '24px 16px', boxSizing: 'border-box' }}>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #fff !important; }
          #proposal-sheet { box-shadow: none !important; margin: 0 !important; width: 100% !important; max-width: 100% !important; }
        }
      `}</style>

      {/* Top Floating Action Bar */}
      <div className="no-print" style={{
        maxWidth: 860,
        margin: '0 auto 16px',
        background: '#ffffff',
        borderRadius: 10,
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 800, color: '#3452FF', fontSize: 16 }}>{quotation.quotationNo}</span>
          <span style={{
            background: isAccepted ? '#EEF2FF' : isNegotiating ? '#fff7ed' : '#eff6ff',
            color: isAccepted ? '#2440EB' : isNegotiating ? '#c2410c' : '#1d4ed8',
            border: '1px solid ' + (isAccepted ? '#C7D2FE' : isNegotiating ? '#fed7aa' : '#bfdbfe'),
            fontSize: 11,
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: 6,
            textTransform: 'uppercase'
          }}>
            {quotation.status}
          </span>
          {quotation.version > 1 && (
            <span style={{ background: '#f3e8ff', color: '#7e22ce', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 6 }}>
              Revision V{quotation.version}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={handlePrint}
            style={{
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              color: '#334155',
              fontWeight: 600,
              padding: '7px 14px',
              borderRadius: 6,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13
            }}
          >
            <Printer size={15} /> Print / Save PDF
          </button>

          {!isAccepted && (
            <>
              <button
                onClick={handleRequestChanges}
                disabled={submitting}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  color: '#475569',
                  fontWeight: 600,
                  padding: '7px 14px',
                  borderRadius: 6,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13
                }}
              >
                <MessageSquare size={15} /> Request Changes
              </button>

              <button
                onClick={handleAcceptProposal}
                disabled={submitting}
                style={{
                  background: '#3452FF',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  padding: '8px 18px',
                  borderRadius: 6,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13,
                  boxShadow: '0 2px 8px rgba(52, 82, 255, 0.3)'
                }}
              >
                <CheckCircle2 size={16} /> Accept Proposal
              </button>
            </>
          )}

          {isAccepted && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#3452FF', fontWeight: 800, fontSize: 13 }}>
              <ShieldCheck size={18} /> Accepted & Authorized
            </div>
          )}
        </div>
      </div>

      {/* Main A4 Document Sheet */}
      <div id="proposal-sheet" style={{
        maxWidth: 860,
        margin: '0 auto',
        background: '#ffffff',
        borderRadius: 8,
        boxShadow: '0 4px 25px rgba(0,0,0,0.08)',
        padding: '36px 40px',
        boxSizing: 'border-box',
        color: '#1e293b',
        fontFamily: `'Segoe UI', Arial, sans-serif`
      }}>
        {/* Document Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2.5px solid #3452FF', paddingBottom: 20, marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#3452FF', letterSpacing: '-0.02em' }}>
              HIVERIFT SOFTWARES PVT. LTD.
            </h1>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Enterprise Software, Web & Digital Growth Solutions
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2, display: 'flex', gap: 14, alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Globe size={13} /> www.hiverift.com</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Mail size={13} /> info@hiverift.com</span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Commercial Quotation</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#3452FF', marginTop: 2 }}>{quotation.quotationNo}</div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
              Date: <strong>{new Date(quotation.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
            </div>
            {quotation.validUntil && (
              <div style={{ fontSize: 12, color: '#b91c1c', marginTop: 2 }}>
                Valid Until: <strong>{new Date(quotation.validUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Client & Proposal Info Banner */}
        <div className="crm-grid-2-responsive" style={{ gap: 20, background: '#f8fafc', padding: 18, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 4 }}>Prepared For:</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>{clientName}</div>
            {clientInfo.phone && <div style={{ fontSize: 13, color: '#475569', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={13} style={{ color: '#3452FF' }} /> {clientInfo.phone}</div>}
            {clientInfo.email && <div style={{ fontSize: 13, color: '#475569', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={13} style={{ color: '#3452FF' }} /> {clientInfo.email}</div>}
            {clientInfo.city && <div style={{ fontSize: 13, color: '#475569', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={13} style={{ color: '#3452FF' }} /> {clientInfo.city}</div>}
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: 4 }}>Proposal Subject:</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#3452FF' }}>{quotation.headerTitle || 'Commercial Proposal'}</div>
            {quotation.subTitle && <div style={{ fontSize: 13, color: '#475569', marginTop: 2 }}>{quotation.subTitle}</div>}
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 6 }}>
              Prepared by: <strong>{quotation.createdBy?.name || 'Account Director'}</strong>
            </div>
          </div>
        </div>

        {/* Section 1: Executive Summary */}
        {quotation.executiveSummary && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 800, color: '#3452FF', borderBottom: '1.5px solid #e2e8f0', paddingBottom: 6, marginBottom: 10, textTransform: 'uppercase' }}>
              {quotation.section1Title || '1. EXECUTIVE SUMMARY & OBJECTIVES'}
            </h3>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: '#334155', margin: 0, whiteSpace: 'pre-line' }}>
              {quotation.executiveSummary}
            </p>
          </div>
        )}

        {/* Section 2: Scope & Commercial Deliverables */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#3452FF', borderBottom: '1.5px solid #e2e8f0', paddingBottom: 6, marginBottom: 12, textTransform: 'uppercase' }}>
            {quotation.section2Title || '2. SCOPE OF WORK & COMMERCIAL DELIVERABLES'}
          </h3>

          <div className="table-container">
            <table style={{ width: '100%', minWidth: 540, borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#3452FF', color: '#ffffff' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', borderRadius: '6px 0 0 0' }}># Deliverable Description</th>
                  <th style={{ padding: '10px 12px', textAlign: 'center', width: 80 }}>Qty</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', width: 120 }}>Rate (₹)</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', width: 130, borderRadius: '0 6px 0 0' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {(quotation.services || []).map((s, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                    <td style={{ padding: '12px 12px' }}>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{s.name}</div>
                      {s.description && (
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 3, lineHeight: 1.5 }}>{s.description}</div>
                      )}
                    </td>
                    <td style={{ padding: '12px 12px', textAlign: 'center', color: '#475569' }}>{s.quantity || 1}</td>
                    <td style={{ padding: '12px 12px', textAlign: 'right', color: '#475569' }}>₹{(s.rate || 0).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px 12px', textAlign: 'right', fontWeight: 800, color: '#3452FF' }}>₹{(s.amount || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Breakdown Summary */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
            <div style={{ width: 280 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13, color: '#475569' }}>
                <span>Subtotal:</span>
                <span>₹{(quotation.subtotal || 0).toLocaleString('en-IN')}</span>
              </div>
              {quotation.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13, color: '#b91c1c' }}>
                  <span>Discount:</span>
                  <span>- ₹{quotation.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              {quotation.taxAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 13, color: '#475569' }}>
                  <span>GST ({quotation.taxPercent || 18}%):</span>
                  <span>+ ₹{quotation.taxAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                marginTop: 6,
                borderTop: '2px solid #3452FF',
                fontSize: 16,
                fontWeight: 900,
                color: '#3452FF'
              }}>
                <span>Total Investment:</span>
                <span>₹{(quotation.totalAmount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Bank Details */}
        <div style={{ marginBottom: 24, background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <h4 style={{ fontSize: 13, fontWeight: 800, color: '#3452FF', margin: '0 0 10px 0', textTransform: 'uppercase' }}>
            {quotation.section3Title || '3. OFFICIAL BANK DETAILS FOR WIRE / UPI TRANSFER'}
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10, fontSize: 12.5 }}>
            <div><span style={{ color: '#64748b' }}>Account Name:</span> <strong>HiveRift Softwares Pvt. Ltd.</strong></div>
            <div><span style={{ color: '#64748b' }}>Account No:</span> <strong>50200088921820</strong></div>
            <div><span style={{ color: '#64748b' }}>Bank:</span> <strong>HDFC Bank Ltd.</strong></div>
            <div><span style={{ color: '#64748b' }}>IFSC Code:</span> <strong>HDFC0001234</strong></div>
            <div><span style={{ color: '#64748b' }}>Account Type:</span> <strong>Current Account</strong></div>
            <div><span style={{ color: '#64748b' }}>UPI / VPA:</span> <strong>hiverift@hdfcbank</strong></div>
          </div>
        </div>

        {/* Section 4: Terms & Conditions */}
        {quotation.termsAndConditions && (
          <div style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#3452FF', margin: '0 0 8px 0', textTransform: 'uppercase' }}>
              {quotation.section4Title || '4. TERMS & CONDITIONS'}
            </h4>
            <div style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              {quotation.termsAndConditions}
            </div>
          </div>
        )}

        {/* Acceptance Authorization Stamp */}
        <div style={{ marginTop: 32, paddingTop: 20, borderTop: '2px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Authorized Signatory:</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#3452FF', marginTop: 4 }}>HiveRift Softwares Pvt. Ltd.</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Automated Digital Authentication</div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Client Authorization:</div>
            {isAccepted ? (
              <div style={{ marginTop: 4, display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#3452FF', fontWeight: 800, fontSize: 13, background: '#EEF2FF', padding: '4px 10px', borderRadius: 6, border: '1px solid #C7D2FE' }}>
                  <CheckCircle2 size={15} /> Approved by {quotation.approvedByName || quotation.signerName || clientName}
                </div>
                {quotation.approvedByEmail && (
                  <div style={{ fontSize: 11, color: '#64748b' }}>Email: {quotation.approvedByEmail}</div>
                )}
                {quotation.clientAcceptedAt && (
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>On {new Date(quotation.clientAcceptedAt).toLocaleString('en-IN')}</div>
                )}
              </div>
            ) : (
              <div style={{ marginTop: 4, color: '#94a3b8', fontStyle: 'italic', fontSize: 12 }}>
                Pending Approval
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
