import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leadsAPI, clientsAPI, usersAPI, attributionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Phone, Mail, MessageSquare, Calendar, Clock, User, FileText, ArrowLeft, Plus,
  Award, Edit3, MapPin, Building, DollarSign, CheckCircle2, XCircle, ChevronRight,
  AlertTriangle, ExternalLink, Sparkles, UserCheck, PhoneCall, ThumbsUp,
  ClipboardList, Trophy, RotateCcw, ArrowRight, Megaphone, GitBranch
} from 'lucide-react';
import Swal from 'sweetalert2';

const LEAD_STATUSES = ['new', 'assigned', 'not_connected', 'contacted', 'interested', 'requirement', 'quotation', 'negotiation', 'won', 'lost'];
const LEAD_SOURCES = ['Facebook Ads', 'META', 'google', 'website', 'referral', 'calling', 'whatsapp', 'other'];

const PIPELINE_STAGES = [
  { id: 'new', label: 'New', desc: 'Incoming inquiry' },
  { id: 'assigned', label: 'Assigned', desc: 'Rep allocated' },
  { id: 'contacted', label: 'Contacted', desc: 'Initial contact' },
  { id: 'interested', label: 'Interested', desc: 'Qualified need' },
  { id: 'requirement', label: 'Requirement', desc: 'Scoping deliverables' },
  { id: 'quotation', label: 'Quotation', desc: 'Proposal sent' },
  { id: 'negotiation', label: 'Negotiation', desc: 'Terms & pricing' },
  { id: 'won', label: 'Closed Won', desc: 'Active Client' },
];

const normalizeMeetingMode = (mode) => {
  if (!mode) return 'online';
  const m = String(mode).toLowerCase().trim();
  if (m.includes('call') || m.includes('phone')) return 'call';
  if (m.includes('offline')) return 'offline';
  return 'online';
};

const extractMeetingMode = (lead) => {
  const req = lead?.requirement || '';
  if (req.includes('[MODE:offline]')) return 'offline';
  if (req.includes('[MODE:call]')) return 'call';
  if (req.includes('[MODE:online]')) return 'online';
  return normalizeMeetingMode(lead?.meetingMode || lead?.meeting_mode || lead?.meetingType);
};

const cleanRequirementText = (req) => {
  if (!req) return '';
  return req.replace(/\[MODE:(online|offline|call)\]/gi, '').trim();
};

const formatRequirementWithMode = (reqText, mode) => {
  const clean = cleanRequirementText(reqText);
  const tag = `[MODE:${mode || 'online'}]`;
  return clean ? `${clean}\n${tag}` : tag;
};

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdminOrManager = ['admin', 'management', 'superadmin', 'super_admin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [clients, setClients] = useState([]);
  const [salesUsers, setSalesUsers] = useState([]);

  // Edit Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Follow-up Modal
  const [showFollowupModal, setShowFollowupModal] = useState(false);
  const [followupData, setFollowupData] = useState({
    date: new Date().toISOString().split('T')[0],
    timeText: '04:30',
    amPm: 'PM',
    type: 'call',
    notes: '',
    outcome: '',
    nextAction: ''
  });

  // Notes
  const [noteText, setNoteText] = useState('');

  // Attribution, Qualification Rubric & Appointment
  const [attributionDetail, setAttributionDetail] = useState(null);
  const [showQualifyModal, setShowQualifyModal] = useState(false);
  const [qualifyForm, setQualifyForm] = useState({
    isQualified: true,
    contactable: true,
    relevantServiceNeed: true,
    budgetFit: true,
    decisionAuthority: true,
    timeline: '',
    serviceCategory: '',
    notes: '',
  });
  const [showApptModal, setShowApptModal] = useState(false);
  const [apptForm, setApptForm] = useState({
    appointmentDate: '',
    meetingMode: 'online',
    notes: '',
  });

  useEffect(() => {
    fetchLead();
    fetchSalesUsers();
  }, [id]);

  const fetchLead = async () => {
    setLoading(true);
    try {
      const { data } = await leadsAPI.getOne(id);
      const loadedLead = data.data;
      setLead(loadedLead);
      if (loadedLead?.qualification) {
        setQualifyForm({
          isQualified: Boolean(loadedLead.qualification.isQualified),
          contactable: Boolean(loadedLead.qualification.contactable),
          relevantServiceNeed: Boolean(loadedLead.qualification.relevantServiceNeed),
          budgetFit: Boolean(loadedLead.qualification.budgetFit),
          decisionAuthority: Boolean(loadedLead.qualification.decisionAuthority),
          timeline: loadedLead.qualification.timeline || '',
          serviceCategory: loadedLead.serviceCategory || '',
          notes: loadedLead.qualification.notes || '',
        });
      } else {
        setQualifyForm((prev) => ({
          ...prev,
          serviceCategory: loadedLead?.serviceCategory || '',
        }));
      }
      attributionAPI
        .getLeadAttributionDetail(id)
        .then((res) => setAttributionDetail(res.data?.data || null))
        .catch(() => setAttributionDetail(null));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalesUsers = async () => {
    try {
      const { data } = await usersAPI.getAll({ limit: 100 });
      const allUsers = data.data.users || [];
      const filtered = allUsers.filter(u => {
        const r = (u.role || '').toLowerCase().trim();
        const d = (u.department || '').toLowerCase().trim();
        const isSales = r === 'sales' || r.includes('sales') || r === 'admin' || r === 'super_admin' || r === 'superadmin' || r === 'management' || r === 'sub_admin' || d === 'sales';
        const isOtherDept = ['hr', 'digital_marketing', 'development'].includes(r);
        return isSales && !isOtherDept;
      });
      setSalesUsers(filtered);
    } catch { }
  };

  const handleOpenEdit = () => {
    if (!lead) return;
    const mode = extractMeetingMode(lead);
    const cleanReq = cleanRequirementText(lead.requirement);
    setEditFormData({
      name: lead.name || '',
      company: lead.company || '',
      phone: lead.phone || '',
      whatsapp: lead.whatsapp || '',
      email: lead.email || '',
      city: lead.city || '',
      requirement: cleanReq,
      source: lead.source || 'website',
      meetingMode: mode,
      estimatedValue: lead.estimatedValue || '',
      assignedTo: lead.assignedTo?._id || lead.assignedTo || ''
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editFormData };
      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });
      if (editFormData.estimatedValue) payload.estimatedValue = Number(editFormData.estimatedValue);
      const chosenMode = editFormData.meetingMode || 'online';
      payload.meetingMode = chosenMode;
      payload.requirement = formatRequirementWithMode(editFormData.requirement, chosenMode);

      const res = await leadsAPI.update(id, payload);
      const updated = res.data?.data || res.data;
      if (updated) {
        setLead(prev => ({ ...prev, ...payload, ...updated }));
      }
      Swal.fire({ icon: 'success', title: 'Lead Updated!', text: 'Contact details updated successfully', timer: 1500, showConfirmButton: false });
      setShowEditModal(false);
      await fetchLead();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Update Failed', text: err.response?.data?.message || 'Could not update lead' });
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!newStatus || newStatus === lead.status) return;

    if (newStatus === 'won') {
      return handleMarkWonAndConvert();
    }

    if (newStatus === 'lost') {
      return handleMarkLost();
    }

    if (newStatus === 'quotation' && (!lead.quotations || lead.quotations.length === 0)) {
      const res = await Swal.fire({
        title: 'Progress to Quotation Stage',
        text: 'Would you like to open the Proposal Canvas to create a quotation now?',
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Yes, Create Quotation',
        cancelButtonText: 'Just Update Stage',
        confirmButtonColor: '#3452FF',
      });
      try {
        await leadsAPI.updateStatus(id, 'quotation');
        if (res.isConfirmed) {
          navigate(`/quotations?lead=${id}`);
          return;
        }
        Swal.fire({ icon: 'success', title: 'Stage Updated to Quotation', timer: 1200, showConfirmButton: false });
        fetchLead();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
      }
      return;
    }

    try {
      await leadsAPI.updateStatus(id, newStatus);
      Swal.fire({
        icon: 'success',
        title: 'Pipeline Stage Updated',
        text: `Stage changed to ${newStatus.replace('_', ' ').toUpperCase()}`,
        timer: 1200,
        showConfirmButton: false
      });
      fetchLead();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
    }
  };

  const handleQuickAssign = async (newAssigneeId) => {
    try {
      await leadsAPI.assign(id, newAssigneeId);
      const assigneeName = salesUsers.find(u => u._id === newAssigneeId)?.name;
      Swal.fire({
        icon: 'success',
        title: assigneeName ? `Assigned to ${assigneeName}` : 'Lead Unassigned',
        timer: 1200,
        showConfirmButton: false
      });
      fetchLead();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Lead assignment failed' });
    }
  };

  const handleMarkLost = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Mark Deal as Closed Lost',
      html: `
        <div style="text-align: left; font-size: 13px;">
          <label style="font-weight: 600; display: block; margin-bottom: 6px; color: #374151;">Select Reason for Loss *</label>
          <select id="swal-lost-reason" class="swal2-input" style="width: 100%; margin: 0 0 14px 0; font-size: 13px; height: 42px; border: 1px solid #d1d5db; border-radius: 6px;">
            <option value="">-- Choose Reason --</option>
            <option value="Price / Budget Constraint">Price / Budget Constraint</option>
            <option value="Chose Competitor">Chose Competitor</option>
            <option value="Scope / Requirement Not Matching">Scope / Requirement Not Matching</option>
            <option value="Project Postponed / Client Not Ready">Project Postponed / Client Not Ready</option>
            <option value="Unreachable / No Response After Multiple Attempts">Unreachable / No Response After Multiple Attempts</option>
            <option value="Invalid / Fake Inquiry">Invalid / Fake Inquiry</option>
            <option value="Other">Other Reason</option>
          </select>
          <label style="font-weight: 600; display: block; margin-bottom: 6px; color: #374151;">Additional Context / Notes</label>
          <textarea id="swal-lost-notes" class="swal2-textarea" style="width: 100%; margin: 0; font-size: 13px; height: 75px; border: 1px solid #d1d5db; border-radius: 6px;" placeholder="Provide brief context on why this deal was lost..."></textarea>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Confirm Closed Lost',
      confirmButtonColor: '#DC2626',
      preConfirm: () => {
        const reason = document.getElementById('swal-lost-reason').value;
        const notes = document.getElementById('swal-lost-notes').value;
        if (!reason) {
          Swal.showValidationMessage('Please select a reason for losing this lead');
          return false;
        }
        return notes ? `${reason} - ${notes}` : reason;
      }
    });

    if (formValues) {
      try {
        await leadsAPI.updateStatus(id, 'lost', formValues);
        Swal.fire({
          icon: 'info',
          title: 'Opportunity Closed Lost',
          text: 'Lost reason recorded in timeline audit notes.',
          timer: 1600,
          showConfirmButton: false
        });
        fetchLead();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not record status' });
      }
    }
  };

  const handleReopenLead = async () => {
    const res = await Swal.fire({
      title: 'Reopen Lead Opportunity?',
      text: 'This will reset the lead to Active Contacted status and clear the lost reason.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Reopen Lead',
      confirmButtonColor: '#3452FF'
    });
    if (res.isConfirmed) {
      try {
        await leadsAPI.updateStatus(id, 'contacted');
        Swal.fire({ icon: 'success', title: 'Lead Reopened', timer: 1200, showConfirmButton: false });
        fetchLead();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not reopen lead' });
      }
    }
  };

  const handleAdvanceStage = () => {
    const mainStages = ['new', 'assigned', 'contacted', 'interested', 'requirement', 'quotation', 'negotiation', 'won'];
    const currentIndex = mainStages.indexOf(lead.status);
    if (currentIndex >= 0 && currentIndex < mainStages.length - 1) {
      const nextStage = mainStages[currentIndex + 1];
      handleStatusChange(nextStage);
    } else if (lead.status === 'not_connected' || lead.status === 'not_picked') {
      handleStatusChange('contacted');
    }
  };

  const handleAddFollowup = async (e) => {
    e.preventDefault();
    try {
      let combinedDate = followupData.date;
      if (followupData.date) {
        const rawTime = (followupData.timeText || '04:30').trim();
        const parts = rawTime.replace(/[^0-9:]/g, '').split(':');
        let h12 = parseInt(parts[0] || '4', 10);
        let m = parseInt(parts[1] || '30', 10);

        if (isNaN(h12) || h12 < 1 || h12 > 12) h12 = 4;
        if (isNaN(m) || m < 0 || m > 59) m = 0;

        const isPm = (followupData.amPm || 'PM') === 'PM';
        let h24 = h12;
        if (isPm) {
          if (h24 < 12) h24 += 12;
        } else {
          if (h24 === 12) h24 = 0;
        }

        const h24Str = String(h24).padStart(2, '0');
        const mStr = String(m).padStart(2, '0');
        combinedDate = new Date(`${followupData.date}T${h24Str}:${mStr}:00`).toISOString();
      }

      const payload = {
        date: combinedDate,
        type: followupData.type,
        notes: followupData.notes,
        outcome: followupData.outcome,
        nextAction: followupData.nextAction,
      };

      Object.keys(payload).forEach(k => {
        if (payload[k] === '' || payload[k] === null || payload[k] === undefined) delete payload[k];
      });

      await leadsAPI.addFollowup(id, payload);
      Swal.fire({ icon: 'success', title: 'Follow-up Scheduled', timer: 1500, showConfirmButton: false });
      setShowFollowupModal(false);
      setFollowupData({
        date: new Date().toISOString().split('T')[0],
        timeText: '04:30',
        amPm: 'PM',
        type: 'call',
        notes: '',
        outcome: '',
        nextAction: ''
      });
      fetchLead();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Failed to schedule follow-up' });
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await leadsAPI.addNote(id, noteText);
      setNoteText('');
      Swal.fire({ icon: 'success', title: 'Note Added', timer: 1200, showConfirmButton: false });
      fetchLead();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not add note' });
    }
  };

  const handleMarkWonAndConvert = async () => {
    const res = await Swal.fire({
      title: 'Convert Lead to Active Client?',
      text: `Are you sure you want to mark "${lead.name}" as WON? This will automatically create an active client record.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
      confirmButtonText: 'Yes, Convert to Client',
    });
    if (res.isConfirmed) {
      try {
        await leadsAPI.updateStatus(id, 'won');
        Swal.fire({
          icon: 'success',
          title: 'Deal Won & Client Created!',
          text: 'Lead successfully converted to an Active Client.',
          timer: 2000,
          showConfirmButton: false
        });
        fetchLead();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Conversion Failed', text: err.response?.data?.message || 'Could not convert lead' });
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="card" style={{ padding: 40, textAlign: 'center' }}>
        <h3>Lead Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>The lead you are looking for does not exist or has been removed.</p>
        <button className="btn btn-secondary" onClick={() => navigate('/leads')}>Back to Leads</button>
      </div>
    );
  }

  const currentMeetingMode = extractMeetingMode(lead);

  return (
    <div>
      {/* Top Navigation */}
      <div style={{ marginBottom: 16 }}>
        <button className="btn btn-ghost" onClick={() => navigate('/leads')} style={{ paddingLeft: 0, gap: 4 }}>
          <ArrowLeft size={16} /> Back to Sales Leads
        </button>
      </div>

      {/* Header Info Banner */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div className="avatar avatar-lg" style={{ fontSize: 20 }}>
              {lead.name.charAt(0)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'var(--text-heading)' }}>{lead.name}</h1>
                <span className={`badge badge-${lead.status}`}>{lead.status.toUpperCase()}</span>
                <span className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--primary)', fontWeight: 700 }}>
                  {lead.leadId}
                </span>
                {currentMeetingMode === 'offline' ? (
                  <span className="badge" style={{ background: '#faf5ff', color: '#7e22ce', border: '1px solid #f3e8ff', fontWeight: 600, fontSize: 11 }}>
                    Offline Meeting
                  </span>
                ) : currentMeetingMode === 'call' ? (
                  <span className="badge" style={{ background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', fontWeight: 600, fontSize: 11 }}>
                    Phone Call
                  </span>
                ) : (
                  <span className="badge" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe', fontWeight: 600, fontSize: 11 }}>
                    Online Meeting
                  </span>
                )}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
                {lead.company || 'Individual Lead'} • Source: <strong>{lead.source && (lead.source.toUpperCase() === 'FACEBOOK' || lead.source.toUpperCase() === 'META') ? 'META' : lead.source}</strong> {lead.city ? `• City: ${lead.city}` : ''}
              </div>

              {lead.nextFollowup && (
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 8,
                  padding: '5px 12px',
                  borderRadius: 8,
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  color: '#991B1B',
                  fontSize: 12.5,
                  fontWeight: 800
                }}>
                  <Calendar size={14} color="#DC2626" />
                  <span>Scheduled Follow-up: {new Date(lead.nextFollowup).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} at {new Date(lead.nextFollowup).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {/* Edit Lead Button */}
            <button className="btn btn-secondary" onClick={handleOpenEdit}>
              <Edit3 size={15} style={{ color: 'var(--primary)' }} /> Edit Lead
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setShowQualifyModal(true)}
              style={{
                borderColor: lead.qualification?.isQualified ? '#3452FF' : undefined,
                color: lead.qualification?.isQualified ? '#3452FF' : undefined,
              }}
            >
              <CheckCircle2 size={15} /> {lead.qualification?.isQualified ? 'Qualified Lead' : 'Qualify Lead'}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowApptModal(true)}>
              <Calendar size={15} /> {lead.appointmentBookedAt ? 'Reschedule Appt' : 'Book Appointment'}
            </button>
            {lead.status !== 'won' && (
              <button className="btn btn-primary" style={{ background: '#3452FF' }} onClick={handleMarkWonAndConvert}>
                <Award size={16} /> Mark Won & Convert
              </button>
            )}
            <button className="btn btn-secondary" onClick={() => navigate(`/quotations?lead=${lead._id}`)}>
              <FileText size={16} /> Create Quotation
            </button>
            <button className="btn btn-primary" onClick={() => setShowFollowupModal(true)}>
              <Plus size={16} /> Add Follow-up
            </button>
          </div>
        </div>

        {/* Quick Actions Row */}
        <div style={{ display: 'flex', gap: 16, marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <a href={`tel:${lead.phone}`} className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
            <Phone size={14} color="#2563EB" /> Call: {lead.phone}
          </a>
          {lead.whatsapp && (
            <a href={`https://wa.me/${lead.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
              <MessageSquare size={14} color="#3452FF" /> WhatsApp: {lead.whatsapp}
            </a>
          )}
          {lead.email && (
            <a href={`mailto:${lead.email}`} className="btn btn-ghost btn-sm" style={{ textDecoration: 'none' }}>
              <Mail size={14} color="#8B5CF6" /> Email: {lead.email}
            </a>
          )}
        </div>

        {/* Professional Sales Pipeline Header & Stepper */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Pipeline Stage Progression:
              </span>
              <span className={`badge badge-${lead.status}`} style={{ fontWeight: 800, textTransform: 'uppercase', fontSize: 11, padding: '3px 10px' }}>
                {lead.status.replace('_', ' ')}
              </span>
            </div>

            {/* Stage Quick Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {lead.status !== 'won' && lead.status !== 'lost' && (
                <>
                  <button
                    className="btn btn-sm"
                    onClick={handleAdvanceStage}
                    style={{
                      background: '#3452FF',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 14px',
                      borderRadius: 6
                    }}
                  >
                    Advance Stage <ArrowRight size={14} />
                  </button>
                  <button
                    className="btn btn-sm btn-ghost"
                    onClick={handleMarkLost}
                    style={{
                      color: '#DC2626',
                      fontWeight: 600,
                      fontSize: 12,
                      border: '1px solid #FCA5A5',
                      padding: '5px 12px',
                      borderRadius: 6
                    }}
                  >
                    <XCircle size={14} /> Mark Lost
                  </button>
                </>
              )}

              {lead.status === 'lost' && (
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={handleReopenLead}
                  style={{ gap: 6, fontWeight: 700, borderColor: '#3452FF', color: '#3452FF' }}
                >
                  <RotateCcw size={14} /> Reopen Lead
                </button>
              )}

              {lead.status === 'won' && (
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigate('/clients')}
                  style={{ gap: 6, fontWeight: 700, borderColor: '#3452FF', color: '#2440EB' }}
                >
                  <ExternalLink size={14} /> View Client Directory
                </button>
              )}
            </div>
          </div>

          {/* Stepper Chevron Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))',
            gap: 6,
            background: 'var(--bg-secondary)',
            padding: 6,
            borderRadius: 10,
            border: '1px solid var(--border)'
          }}>
            {PIPELINE_STAGES.map((stg, idx) => {
              const activeIdx = PIPELINE_STAGES.findIndex(s => s.id === lead.status);
              const isCurrent = lead.status === stg.id;
              const isPassed = activeIdx > idx;

              return (
                <div
                  key={stg.id}
                  onClick={() => handleStatusChange(stg.id)}
                  title={`Click to set stage to ${stg.label}`}
                  style={{
                    cursor: 'pointer',
                    padding: '8px 10px',
                    borderRadius: 7,
                    textAlign: 'center',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    background: isCurrent
                      ? (stg.id === 'won' ? '#3452FF' : '#3452FF')
                      : isPassed
                      ? '#EEF2FF'
                      : 'var(--bg-primary)',
                    color: isCurrent
                      ? '#FFFFFF'
                      : isPassed
                      ? '#2440EB'
                      : 'var(--text-secondary)',
                    border: isCurrent
                      ? '1.5px solid transparent'
                      : isPassed
                      ? '1px solid #C7D2FE'
                      : '1px solid var(--border)',
                    boxShadow: isCurrent ? '0 2px 8px rgba(52, 82, 255, 0.25)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, marginBottom: 2 }}>
                    {isPassed ? (
                      <CheckCircle2 size={13} color="#3452FF" />
                    ) : isCurrent ? (
                      <span style={{
                        display: 'inline-block',
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: '#FFFFFF',
                        boxShadow: '0 0 6px #fff'
                      }} />
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.6 }}>{idx + 1}.</span>
                    )}
                    <span style={{ fontSize: 12, fontWeight: isCurrent ? 800 : 600 }}>{stg.label}</span>
                  </div>
                  <div style={{
                    fontSize: 10,
                    opacity: isCurrent ? 0.9 : 0.7,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {stg.desc}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Call Attempt Sub-State Banner */}
          {(lead.status === 'not_connected' || lead.status === 'not_picked') && (
            <div style={{
              marginTop: 12,
              background: '#FFFBEB',
              border: '1px solid #FCD34D',
              padding: '10px 14px',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <PhoneCall size={18} color="#D97706" />
                <div>
                  <div style={{ fontWeight: 700, color: '#92400E', fontSize: 13 }}>
                    Call Status: Not Connected / Unreachable
                  </div>
                  <div style={{ fontSize: 12, color: '#B45309' }}>
                    Prospect did not answer. Schedule a callback or attempt WhatsApp outreach.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowFollowupModal(true)}>
                  Schedule Callback
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: '#3452FF', color: '#fff' }}
                  onClick={() => handleStatusChange('contacted')}
                >
                  Mark Contacted
                </button>
              </div>
            </div>
          )}

          {/* Closed Lost Audit Banner */}
          {lead.status === 'lost' && (
            <div style={{
              marginTop: 12,
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              padding: '12px 16px',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10
            }}>
              <div>
                <div style={{ fontWeight: 800, color: '#991B1B', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <XCircle size={16} color="#DC2626" /> Opportunity Closed Lost
                </div>
                <div style={{ fontSize: 12.5, color: '#B91C1C', marginTop: 3 }}>
                  <strong>Documented Reason:</strong> {lead.lostReason || 'No specific reason provided'}
                </div>
              </div>
              <button className="btn btn-sm btn-secondary" onClick={handleReopenLead} style={{ gap: 6, fontWeight: 700, borderColor: '#3452FF', color: '#3452FF' }}>
                <RotateCcw size={13} /> Reopen Opportunity
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid: Details + Timeline & Notes */}
      <div className="crm-grid-split-1-2" style={{ gap: 24 }}>
        {/* Left Column Container */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Lead Info Profile Card */}
          <div className="card">
          <h3 className="card-title" style={{ marginBottom: 16 }}>Lead Profile & Requirements</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Contact Name</div>
              <div style={{ fontWeight: 600, color: 'var(--text-heading)', fontSize: 15 }}>{lead.name}</div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Company</div>
              <div style={{ fontWeight: 500 }}>{lead.company || '-'}</div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Phone & WhatsApp</div>
              <div style={{ fontWeight: 600, color: '#3452FF' }}>{lead.phone}</div>
              {lead.whatsapp && lead.whatsapp !== lead.phone && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>WA: {lead.whatsapp}</div>
              )}
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Email</div>
              <div style={{ fontWeight: 500 }}>{lead.email || '-'}</div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>City / Location</div>
              <div style={{ fontWeight: 500 }}>{lead.city || '-'}</div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Estimated Value</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                ₹{lead.estimatedValue?.toLocaleString() || 0}
              </div>
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 4 }}>Assigned Sales Representative</div>
              {isAdminOrManager ? (
                <select
                  className="form-select"
                  style={{ fontWeight: 600, fontSize: 13, maxWidth: 260 }}
                  value={lead.assignedTo?._id || lead.assignedTo || ''}
                  onChange={e => handleQuickAssign(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {salesUsers.map(u => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role?.toUpperCase()})
                    </option>
                  ))}
                </select>
              ) : (
                <div style={{ fontWeight: 600 }}>{lead.assignedTo?.name || 'Unassigned'}</div>
              )}
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Scheduled Follow-up Date & Time</div>
              {lead.nextFollowup ? (
                <div style={{ fontWeight: 800, color: '#DC2626', fontSize: 13.5, marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={14} color="#DC2626" />
                  {new Date(lead.nextFollowup).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} at {new Date(lead.nextFollowup).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
                </div>
              ) : (
                <div style={{ fontWeight: 500, color: 'var(--text-muted)' }}>Not Scheduled</div>
              )}
            </div>

            <div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Detailed Requirements</div>
              <div style={{
                background: 'var(--bg-secondary)',
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: 13,
                marginTop: 4,
                lineHeight: 1.5,
                color: 'var(--text-heading)'
              }}>
                {cleanRequirementText(lead.requirement) || 'No detailed requirements provided yet.'}
              </div>
            </div>

            {(lead.metaLeadId || lead.source?.toUpperCase() === 'META' || lead.source?.toLowerCase().includes('facebook')) && (
              <div style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 8,
                background: 'linear-gradient(135deg, #eff6ff 0%, #e0f2fe 100%)',
                border: '1px solid #bfdbfe',
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1e40af', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Megaphone size={15} style={{ color: '#1d4ed8' }} />
                  <span>Meta Lead Ad Attribution</span>
                </div>
                <div className="crm-grid-2-responsive" style={{ gap: 8, fontSize: 12 }}>
                  <div>
                    <span style={{ color: '#4b5563', display: 'block' }}>Platform</span>
                    <strong style={{ color: '#1e3a8a' }}>{lead.platform || 'Meta Lead Ad'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#4b5563', display: 'block' }}>Meta Lead ID</span>
                    <strong style={{ color: '#1e3a8a' }}>{lead.metaLeadId || '-'}</strong>
                  </div>
                  {lead.campaignName && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: '#4b5563', display: 'block' }}>Campaign</span>
                      <strong style={{ color: '#1e3a8a' }}>{lead.campaignName}</strong>
                    </div>
                  )}
                  {lead.adSetName && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: '#4b5563', display: 'block' }}>Ad Set</span>
                      <strong style={{ color: '#1e3a8a' }}>{lead.adSetName}</strong>
                    </div>
                  )}
                  {lead.adName && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: '#4b5563', display: 'block' }}>Ad Name</span>
                      <strong style={{ color: '#1e3a8a' }}>{lead.adName}</strong>
                    </div>
                  )}
                  {lead.formName && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: '#4b5563', display: 'block' }}>Form</span>
                      <strong style={{ color: '#1e3a8a' }}>{lead.formName}</strong>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Multi-Touch Marketing Attribution Section */}
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              <GitBranch size={15} color="#3452FF" />
              Marketing Attribution
            </h3>
            {lead.qualification?.isQualified && (
              <span className="badge badge-won">Sales Qualified</span>
            )}
          </div>

          {(() => {
            const attr = attributionDetail?.attribution;
            const touchpoints = attributionDetail?.touchpoints || [];
            const primary = attr?.lastNonDirectTouch || attr?.firstTouch || {};
            const originLabel = (lead.originType || (lead.metaLeadId ? 'meta_instant_form' : lead.googleLeadId ? 'google_ads_lead_form' : lead.source === 'website' ? 'website_form' : 'manual')).replace(/_/g, ' ');
            const fmtTouch = (snap) =>
              snap
                ? `${String(snap.canonicalChannel || snap.source || 'direct').replace(/_/g, ' ')} (${snap.source || '-'} / ${snap.medium || '-'})`
                : 'Not recorded';

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5 }}>
                <div className="crm-grid-2-responsive" style={{ gap: 8 }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Lead Origin</span>
                    <strong style={{ textTransform: 'capitalize' }}>{originLabel}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Consent Status</span>
                    <strong>{attr?.consentStatus || 'n/a'}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>First Touch (Immutable)</span>
                    <strong>{fmtTouch(attr?.firstTouch)}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Last Non-Direct Touch</span>
                    <strong style={{ color: '#3452FF' }}>{fmtTouch(attr?.lastNonDirectTouch)}</strong>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Latest Touch</span>
                    <strong>{fmtTouch(attr?.latestTouch)}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Source / Medium</span>
                    <span>{primary.source || lead.utmSource || lead.source || '-'} / {primary.medium || lead.utmMedium || '-'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Campaign</span>
                    <span>{primary.campaign || lead.utmCampaign || lead.campaignName || '-'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Content / Term</span>
                    <span>{primary.content || lead.utmContent || '-'} / {primary.term || lead.utmTerm || '-'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: 11 }}>Landing / Referrer</span>
                    <span style={{ wordBreak: 'break-all' }}>{primary.landingPath || lead.landingPath || '-'} {primary.referrerHost || lead.referrerHost ? `← ${primary.referrerHost || lead.referrerHost}` : ''}</span>
                  </div>
                  {(lead.gclid || lead.fbclid || lead.adId || lead.adSetId || lead.appointmentBookedAt) && (
                    <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: 8, borderRadius: 6 }}>
                      {lead.appointmentBookedAt && (
                        <div><strong>Appointment:</strong> {new Date(lead.appointmentBookedAt).toLocaleString('en-IN')}</div>
                      )}
                      {(lead.gclid || lead.fbclid) && (
                        <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                          {lead.gclid ? `gclid=${lead.gclid} ` : ''}{lead.fbclid ? `fbclid=${lead.fbclid}` : ''}
                        </div>
                      )}
                      {(lead.adId || lead.adSetId) && (
                        <div style={{ fontFamily: 'monospace', fontSize: 11 }}>
                          {lead.adSetId ? `adset=${lead.adSetId} ` : ''}{lead.adId ? `ad=${lead.adId}` : ''}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {attr?.updatedAt && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Attribution Timestamp: {new Date(attr.updatedAt).toLocaleString('en-IN')}
                  </div>
                )}

                <div style={{ marginTop: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6 }}>
                    Attribution Timeline ({touchpoints.length} visits)
                  </div>
                  {touchpoints.length === 0 ? (
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Single-touch / direct platform creation recorded.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {touchpoints.map((tp, idx) => (
                        <div key={tp._id || idx} style={{ borderLeft: '2px solid #3452FF', paddingLeft: 8, fontSize: 11.5 }}>
                          <div><strong>{String(tp.canonicalChannel || tp.source).replace(/_/g, ' ')}</strong> • {tp.landingPath || '/'}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 10.5 }}>
                            {new Date(tp.timestamp || tp.createdAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Proposals & Quotations Card */}
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              <FileText size={15} color="#3452FF" />
              Proposals & Quotations ({lead.quotations?.length || 0})
            </h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => navigate(`/quotations?lead=${lead._id}`)}
              style={{ fontSize: 11, padding: '4px 10px', gap: 4 }}
            >
              <Plus size={13} /> New Quote
            </button>
          </div>
          {lead.quotations && lead.quotations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lead.quotations.map(q => (
                <div
                  key={q._id}
                  onClick={() => navigate(`/quotations?lead=${lead._id}`)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-secondary)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s ease',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#3452FF')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: 12.5 }}>{q.quotationNo}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(q.createdAt).toLocaleDateString()} • {q.templateType ? q.templateType.replace('_', ' ').toUpperCase() : 'STANDARD'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#3452FF', fontSize: 13 }}>₹{q.totalAmount?.toLocaleString('en-IN') || 0}</div>
                    <span className={`badge badge-${q.status}`} style={{ fontSize: 9.5, padding: '1px 6px' }}>{q.status.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '16px 12px', color: 'var(--text-muted)', fontSize: 12, background: 'var(--bg-secondary)', borderRadius: 8 }}>
              <div>No quotations generated yet</div>
              <button
                className="btn btn-sm"
                onClick={() => navigate(`/quotations?lead=${lead._id}`)}
                style={{ marginTop: 8, background: '#3452FF', color: '#fff', fontSize: 11, padding: '4px 12px' }}
              >
                + Create Proposal
              </button>
            </div>
          )}
        </div>
      </div>

        {/* Right Column: Follow-ups & Notes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Notes Section */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>Internal Collaboration Notes</h3>
            <form onSubmit={handleAddNote} style={{ marginBottom: 16 }}>
              <textarea
                className="form-textarea"
                rows="2"
                placeholder="Add a quick note or update about this lead..."
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
              />
              <div style={{ textAlign: 'right', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary btn-sm">Add Note</button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lead.notes && lead.notes.length > 0 ? (
                lead.notes.map((note, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 8, fontSize: 13 }}>
                    <div style={{ color: 'var(--text-heading)', whiteSpace: 'pre-wrap' }}>{note.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      By <strong>{note.createdBy?.name || 'Staff'}</strong> • {new Date(note.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 12 }}>No notes added yet.</div>
              )}
            </div>
          </div>

          {/* Follow-up Timeline */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 className="card-title" style={{ margin: 0 }}>Follow-up Activity Timeline</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowFollowupModal(true)}>
                <Plus size={14} /> Schedule Follow-up
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {lead.followups && lead.followups.length > 0 ? (
                lead.followups.map((f, idx) => (
                  <div key={idx} style={{ borderLeft: '3px solid var(--primary)', paddingLeft: 12, paddingBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
                      <span>
                        <strong>{f.type?.toUpperCase()}</strong>
                        {f.createdBy?.name && <span style={{ marginLeft: 6, color: 'var(--text-muted)' }}>(by {f.createdBy.name})</span>}
                        {' '}• {new Date(f.date).toLocaleDateString()}
                      </span>
                      <span className={`badge badge-${f.status}`}>{f.status}</span>
                    </div>
                    {f.notes && <div style={{ fontSize: 13, marginTop: 4, color: 'var(--text-heading)' }}>{f.notes}</div>}
                    {f.nextAction && <div style={{ fontSize: 12, color: 'var(--primary)', marginTop: 2 }}>Next Action: {f.nextAction}</div>}
                  </div>
                ))
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 12 }}>No follow-ups logged yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Lead Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">Edit Lead Details ({lead.leadId})</h3>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Contact Name</label>
                    <input
                      className="form-input"
                      required
                      value={editFormData.name}
                      onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input
                      className="form-input"
                      value={editFormData.company}
                      onChange={e => setEditFormData({ ...editFormData, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Phone Number</label>
                    <input
                      className="form-input"
                      required
                      value={editFormData.phone}
                      onChange={e => setEditFormData({ ...editFormData, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">WhatsApp Number</label>
                    <input
                      className="form-input"
                      value={editFormData.whatsapp}
                      onChange={e => setEditFormData({ ...editFormData, whatsapp: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      value={editFormData.email}
                      onChange={e => setEditFormData({ ...editFormData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City / Location</label>
                    <input
                      className="form-input"
                      value={editFormData.city}
                      onChange={e => setEditFormData({ ...editFormData, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Requirement Details</label>
                  <textarea
                    className="form-textarea"
                    rows="3"
                    value={editFormData.requirement}
                    onChange={e => setEditFormData({ ...editFormData, requirement: e.target.value })}
                  />
                </div>

                {/* Meeting Type / Mode Selection */}
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label required" style={{ fontWeight: 700 }}>Meeting Type / Mode</label>
                  {(() => {
                    const currentMode = normalizeMeetingMode(editFormData.meetingMode);
                    return (
                      <div className="crm-grid-3-responsive" style={{ gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setEditFormData({ ...editFormData, meetingMode: 'online' })}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: currentMode === 'online' ? '1.5px solid #0284c7' : '1px solid #cbd5e1',
                            background: currentMode === 'online' ? '#f0f9ff' : '#ffffff',
                            color: currentMode === 'online' ? '#0369a1' : '#475569',
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          Online Meeting
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditFormData({ ...editFormData, meetingMode: 'offline' })}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: currentMode === 'offline' ? '1.5px solid #7e22ce' : '1px solid #cbd5e1',
                            background: currentMode === 'offline' ? '#faf5ff' : '#ffffff',
                            color: currentMode === 'offline' ? '#7e22ce' : '#475569',
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          Offline Meeting
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditFormData({ ...editFormData, meetingMode: 'call' })}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: currentMode === 'call' ? '1.5px solid #3452FF' : '1px solid #cbd5e1',
                            background: currentMode === 'call' ? '#EEF2FF' : '#ffffff',
                            color: currentMode === 'call' ? '#2440EB' : '#475569',
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          Phone Call
                        </button>
                      </div>
                    );
                  })()}
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Lead Source</label>
                    <select
                      className="form-select"
                      value={editFormData.source}
                      onChange={e => setEditFormData({ ...editFormData, source: e.target.value })}
                    >
                      {LEAD_SOURCES.map(s => (
                        <option key={s} value={s}>{s.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estimated Value (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={editFormData.estimatedValue}
                      onChange={e => setEditFormData({ ...editFormData, estimatedValue: e.target.value })}
                    />
                  </div>

                  {isAdminOrManager ? (
                    <div className="form-group">
                      <label className="form-label">Assign Sales Rep</label>
                      <select
                        className="form-select"
                        value={editFormData.assignedTo}
                        onChange={e => setEditFormData({ ...editFormData, assignedTo: e.target.value })}
                      >
                        <option value="">Select Executive</option>
                        {salesUsers.map(u => (
                          <option key={u._id} value={u._id}>{u.name} ({u.role?.toUpperCase()})</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Assigned Executive</label>
                      <input
                        className="form-input"
                        disabled
                        value={`${lead?.assignedTo?.name || user?.name || 'You'} (${lead?.assignedTo?.role?.toUpperCase() || 'Sales'})`}
                        style={{ background: '#f8fafc', color: '#3452FF', fontWeight: 700, borderColor: '#C7D2FE' }}
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Follow-up Modal */}
      {showFollowupModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Schedule Follow-up for {lead?.name || 'Lead'}</h3>
              <button className="modal-close" onClick={() => setShowFollowupModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddFollowup}>
              <div className="modal-body">
                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label required">Follow-up Date</label>
                    <input
                      type="date"
                      className="form-input"
                      required
                      value={followupData.date}
                      onChange={e => setFollowupData({ ...followupData, date: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Follow-up Time</label>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px 6px 4px 12px',
                        background: '#FFFFFF',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        gap: '8px',
                      }}
                    >
                      <Clock size={16} color="#64748B" style={{ flexShrink: 0 }} />
                      <input
                        type="text"
                        placeholder="04:30"
                        value={followupData.timeText || ''}
                        onChange={e => setFollowupData({ ...followupData, timeText: e.target.value })}
                        style={{
                          border: 'none',
                          outline: 'none',
                          width: '100%',
                          fontSize: '13.5px',
                          fontWeight: '700',
                          color: 'var(--text-heading)',
                          background: 'transparent',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setFollowupData({ ...followupData, amPm: followupData.amPm === 'PM' ? 'AM' : 'PM' })}
                        style={{
                          padding: '5px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          fontWeight: '900',
                          fontSize: '12.5px',
                          cursor: 'pointer',
                          flexShrink: 0,
                          background: followupData.amPm === 'PM' ? '#DBEAFE' : '#EEF2FF',
                          color: followupData.amPm === 'PM' ? '#1E40AF' : '#3452FF',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                        }}
                      >
                        {followupData.amPm || 'PM'}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Interaction Type</label>
                    <select
                      className="form-select"
                      value={followupData.type}
                      onChange={e => setFollowupData({ ...followupData, type: e.target.value })}
                    >
                      <option value="call">Phone Call</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                      <option value="meeting">Meeting</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Discussion Notes</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Client wants detailed quote by tomorrow..."
                    value={followupData.notes}
                    onChange={e => setFollowupData({ ...followupData, notes: e.target.value })}
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Outcome</label>
                    <input
                      className="form-input"
                      placeholder="Positive / Interested"
                      value={followupData.outcome}
                      onChange={e => setFollowupData({ ...followupData, outcome: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Next Action Item</label>
                    <input
                      className="form-input"
                      placeholder="Send Quotation PDF"
                      value={followupData.nextAction}
                      onChange={e => setFollowupData({ ...followupData, nextAction: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowFollowupModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Follow-up</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sales Qualification Rubric Modal */}
      {showQualifyModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              <h3 className="modal-title">Sales Qualification Rubric — {lead.leadId}</h3>
              <button type="button" className="modal-close" onClick={() => setShowQualifyModal(false)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await leadsAPI.qualifyLead(id, qualifyForm);
                  Swal.fire({ icon: 'success', title: 'Qualification Saved', timer: 1300, showConfirmButton: false });
                  setShowQualifyModal(false);
                  fetchLead();
                } catch (err) {
                  Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Could not update qualification' });
                }
              }}
            >
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={qualifyForm.isQualified}
                    onChange={(e) => setQualifyForm({ ...qualifyForm, isQualified: e.target.checked })}
                  />
                  Mark as Validated Qualified Lead (triggers qualify_lead event)
                </label>
                {[
                  ['contactable', '1. Contactable (verified phone/email reachable)'],
                  ['relevantServiceNeed', '2. Relevant Service Need matching HiveRift'],
                  ['budgetFit', '3. Budget Fit confirmed'],
                  ['decisionAuthority', '4. Decision Authority identified'],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={qualifyForm[key]}
                      onChange={(e) => setQualifyForm({ ...qualifyForm, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">5. Expected Timeline</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Immediate / 30 days"
                      value={qualifyForm.timeline}
                      onChange={(e) => setQualifyForm({ ...qualifyForm, timeline: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Service Category</label>
                    <input
                      className="form-input"
                      placeholder="e.g. custom_crm, ecommerce"
                      value={qualifyForm.serviceCategory}
                      onChange={(e) => setQualifyForm({ ...qualifyForm, serviceCategory: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Qualification Notes</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    value={qualifyForm.notes}
                    onChange={(e) => setQualifyForm({ ...qualifyForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowQualifyModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Qualification</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Book Appointment Modal */}
      {showApptModal && (
        <div className="modal-overlay">
          <div className="modal modal-md">
            <div className="modal-header">
              <h3 className="modal-title">Book Discovery Appointment — {lead.leadId}</h3>
              <button type="button" className="modal-close" onClick={() => setShowApptModal(false)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await leadsAPI.bookAppointment(id, apptForm);
                  Swal.fire({ icon: 'success', title: 'Appointment Confirmed', timer: 1300, showConfirmButton: false });
                  setShowApptModal(false);
                  fetchLead();
                } catch (err) {
                  Swal.fire({ icon: 'error', title: 'Booking Failed', text: err.response?.data?.message || 'Could not book appointment' });
                }
              }}
            >
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label required">Appointment Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    className="form-input"
                    value={apptForm.appointmentDate}
                    onChange={(e) => setApptForm({ ...apptForm, appointmentDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Meeting Mode</label>
                  <select
                    className="form-select"
                    value={apptForm.meetingMode}
                    onChange={(e) => setApptForm({ ...apptForm, meetingMode: e.target.value })}
                  >
                    <option value="online">Online Video Call</option>
                    <option value="offline">In-Person Office Meeting</option>
                    <option value="call">Phone Consultation</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Agenda / Notes</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    value={apptForm.notes}
                    onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowApptModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Confirm Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
