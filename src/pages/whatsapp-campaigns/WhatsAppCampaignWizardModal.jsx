import React, { useState, useEffect } from 'react';
import {
  X, Check, ChevronRight, ChevronLeft, Send, Users, UserCheck,
  FileText, Clock, AlertCircle, Sparkles, Smartphone, ShieldCheck,
  CheckCircle2, RefreshCw, Info, Sliders, User
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppCampaignWizardModal({ isOpen, onClose, onCampaignCreated }) {
  const { user } = useAuth();
  const role = (user?.role || '').toLowerCase().trim();
  const designation = (user?.designation || '').toLowerCase().trim();
  const isManagerOrAdmin =
    ['admin', 'super_admin', 'superadmin', 'management'].includes(role) ||
    Boolean(user?.isDepartmentHead) ||
    designation.includes('manager') ||
    designation.includes('head') ||
    designation.includes('lead');

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // STEP 1: Info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('bulk_broadcast');

  // STEP 2: Source
  const [leadSource, setLeadSource] = useState('crm_leads'); // 'crm_leads' or 'imported_leads'
  const [availableLeads, setAvailableLeads] = useState([]);
  const [totalAvailableLeads, setTotalAvailableLeads] = useState(0);
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [employees, setEmployees] = useState([]);
  const [batchFilter, setBatchFilter] = useState('all');
  const [batches, setBatches] = useState([]);
  const [leadSearch, setLeadSearch] = useState('');
  const [consentConfirmed, setConsentConfirmed] = useState(true);
  const [testPhonesText, setTestPhonesText] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  // STEP 3: Template & Mapping
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [variableMappings, setVariableMappings] = useState({});

  // STEP 4: Schedule & Interval
  const [scheduleType, setScheduleType] = useState('now');
  const [scheduledAt, setScheduledAt] = useState('');
  const [delaySeconds, setDelaySeconds] = useState(10);
  const [delayUnit, setDelayUnit] = useState('seconds'); // 'seconds' | 'minutes'
  const [isCustomDelay, setIsCustomDelay] = useState(false);
  const [customInputValue, setCustomInputValue] = useState('');
  const [syncingTemplates, setSyncingTemplates] = useState(false);

  // Load sales employees & import batches list
  useEffect(() => {
    if (isManagerOrAdmin) {
      whatsappCampaignsAPI.getSalesEmployees().then((res) => {
        if (res.data?.success) setEmployees(res.data.data || []);
      }).catch(() => {});
    }
    whatsappCampaignsAPI.getImportBatches().then((res) => {
      if (res.data?.success) setBatches(res.data.data || []);
    }).catch(() => {});
  }, [isManagerOrAdmin]);

  // Load preselected IDs from sessionStorage if user came from CRM Leads or Imported Leads page
  useEffect(() => {
    if (!isOpen) return;

    const preSource = sessionStorage.getItem('wa_campaign_lead_source');
    const preIdsRaw = sessionStorage.getItem('wa_campaign_recipient_ids');
    const preBatchId = sessionStorage.getItem('wa_campaign_batch_id');

    if (preSource) setLeadSource(preSource);
    if (preBatchId) setBatchFilter(preBatchId);
    if (preIdsRaw) {
      try {
        const parsed = JSON.parse(preIdsRaw);
        if (Array.isArray(parsed)) setSelectedLeadIds(parsed);
      } catch (e) {}
    }

    whatsappCampaignsAPI.getImportBatches().then((res) => {
      if (res.data?.success) setBatches(res.data.data || []);
    }).catch(() => {});

    loadTemplates();
  }, [isOpen]);

  const loadTemplates = async () => {
    try {
      const res = await whatsappCampaignsAPI.getTemplates({ status: 'APPROVED', metaVerifiedOnly: 'true' });
      if (res.data?.success) {
        const verified = (res.data.data || []).filter((t) => t.status === 'APPROVED' && t.metaTemplateId);
        setTemplates(verified);
        if (verified.length > 0 && (!selectedTemplateId || !verified.some((v) => v._id === selectedTemplateId))) {
          setSelectedTemplateId(verified[0]._id);
        } else if (verified.length === 0) {
          setSelectedTemplateId('');
        }
      }
    } catch (e) {}
  };

  const handleSyncTemplates = async () => {
    try {
      setSyncingTemplates(true);
      const res = await whatsappCampaignsAPI.syncMetaTemplates();
      const inner = res.data?.data;
      const msg = inner?.message || res.data?.message || 'Latest templates synchronized with Meta Cloud API.';
      if (res.data?.success) {
        const ok = inner?.success !== false;
        Swal.fire({
          icon: ok ? 'success' : 'warning',
          title: ok ? 'Meta Templates Synced' : 'Meta Sync Notice',
          text: msg,
          confirmButtonColor: '#3452FF',
          timer: ok ? 2000 : undefined,
        });
        await loadTemplates();
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Sync Failed',
        text: err.response?.data?.message || err.message,
        confirmButtonColor: '#3452FF',
      });
    } finally {
      setSyncingTemplates(false);
    }
  };

  // Fetch leads up to 5000 when leadSource or filters change
  useEffect(() => {
    if (!isOpen) return;
    const fetchSourceLeads = async () => {
      try {
        setLoadingLeads(true);
        const commonParams = { limit: 5000 };
        if (leadSearch.trim()) commonParams.search = leadSearch.trim();

        if (leadSource === 'crm_leads') {
          if (isManagerOrAdmin && employeeFilter !== 'all') {
            commonParams.assignedTo = employeeFilter;
          }
          const res = await whatsappCampaignsAPI.getCrmLeads(commonParams);
          if (res.data?.success) {
            const loaded = res.data.data.leads || [];
            setAvailableLeads(loaded);
            setTotalAvailableLeads(res.data.data.total ?? loaded.length);
          }
        } else {
          commonParams.status = 'active';
          if (isManagerOrAdmin && employeeFilter !== 'all') {
            commonParams.employeeId = employeeFilter;
          }
          if (batchFilter && batchFilter !== 'all') commonParams.batchId = batchFilter;
          const res = await whatsappCampaignsAPI.getImportedLeads(commonParams);
          if (res.data?.success) {
            const loaded = (res.data.data.leads || []).filter((l) => l.status !== 'unsubscribed' && l.whatsappOptIn !== false);
            setAvailableLeads(loaded);
            setTotalAvailableLeads(res.data.data.total ?? loaded.length);
            if (sessionStorage.getItem('wa_campaign_auto_select_batch') === 'true' && loaded.length > 0) {
              setSelectedLeadIds(loaded.slice(0, 5000).map((l) => l._id));
              sessionStorage.removeItem('wa_campaign_auto_select_batch');
              sessionStorage.removeItem('wa_campaign_batch_id');
            }
          }
        }
      } catch (e) {
      } finally {
        setLoadingLeads(false);
      }
    };
    fetchSourceLeads();
  }, [leadSource, isOpen, employeeFilter, batchFilter, leadSearch]);

  // Selected template object
  const currentTemplate = templates.find((t) => t._id === selectedTemplateId) || templates[0];

  // Extract variable numbers from template body
  const bodyText = currentTemplate?.body || '';
  const detectedVarNums = Array.from(new Set(bodyText.match(/\{\{(\d+)\}\}/g) || []))
    .map((m) => m.replace(/\D/g, ''))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

  // Set variable mappings dynamically based on detected template variables
  useEffect(() => {
    if (currentTemplate) {
      const newMappings = {};
      detectedVarNums.forEach((num, idx) => {
        newMappings[num] = idx === 0 ? 'name' : idx === 1 ? 'company' : idx === 2 ? 'email' : 'phoneNumber';
      });
      setVariableMappings(newMappings);
    }
  }, [selectedTemplateId, templates]);

  if (!isOpen) return null;

  const toggleSelectLead = (id) => {
    if (selectedLeadIds.includes(id)) {
      setSelectedLeadIds(selectedLeadIds.filter((x) => x !== id));
    } else {
      setSelectedLeadIds([...selectedLeadIds, id]);
    }
  };

  const selectAllAvailable = () => {
    const all = availableLeads.map((l) => l._id);
    setSelectedLeadIds(all);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim()) {
        Swal.fire('Campaign Name Required', 'Please enter a name for the campaign.', 'warning');
        return;
      }
    } else if (step === 2) {
      if (selectedLeadIds.length === 0) {
        Swal.fire('No Recipients Selected', 'Please select at least one lead for this campaign.', 'warning');
        return;
      }
      if (selectedLeadIds.length > 5000) {
        Swal.fire('Batch Limit Exceeded', 'Maximum 5,000 recipients allowed per campaign batch.', 'warning');
        return;
      }
    } else if (step === 3) {
      if (!selectedTemplateId) {
        Swal.fire('Template Required', 'Please select a WhatsApp message template.', 'warning');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleBack = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleLaunchCampaign = async () => {
    try {
      setSubmitting(true);
      const payload = {
        name,
        description,
        type,
        leadSource,
        templateId: selectedTemplateId,
        variableMappings,
        scheduleType,
        scheduledAt: scheduleType === 'scheduled' ? scheduledAt : undefined,
        delaySeconds: Number(delaySeconds) || 10,
        recipientIds: selectedLeadIds,
      };

      const res = await whatsappCampaignsAPI.createCampaign(payload);
      if (res.data?.success) {
        sessionStorage.removeItem('wa_campaign_lead_source');
        sessionStorage.removeItem('wa_campaign_recipient_ids');

        Swal.fire({
          icon: 'success',
          title: 'Campaign Launched!',
          text: `WhatsApp Campaign '${name}' is now queued and processing sequential broadcasts with ${delaySeconds}s intervals.`,
        });

        if (onCampaignCreated) onCampaignCreated(res.data.data);
        onClose();
      }
    } catch (err) {
      Swal.fire('Launch Error', err.response?.data?.message || 'Failed to start campaign', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalSeconds = (selectedLeadIds.length || 0) * (delaySeconds || 10);
  const estimatedMinutes = Math.ceil(totalSeconds / 60);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl p-6 md:p-8 space-y-6 shadow-2xl my-6 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={22} className="text-indigo-600" />
              Create WhatsApp Campaign
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              5-Step Broadcast Wizard • Cloud API Queue & Interval Delivery
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X size={22} />
          </button>
        </div>

        {/* Wizard Stepper Bar */}
        <div className="flex items-center justify-between px-2">
          {[
            { num: 1, label: 'Info' },
            { num: 2, label: 'Audience' },
            { num: 3, label: 'Template' },
            { num: 4, label: 'Interval & Schedule' },
            { num: 5, label: 'Confirm' },
          ].map((st) => (
            <div key={st.num} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                  step === st.num
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : step > st.num
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {step > st.num ? <Check size={14} /> : st.num}
              </div>
              <span className={`text-xs font-semibold hidden sm:inline ${step === st.num ? 'text-slate-900' : 'text-slate-400'}`}>
                {st.label}
              </span>
              {st.num < 5 && <div className="w-8 sm:w-12 h-0.5 bg-slate-200 ml-2"></div>}
            </div>
          ))}
        </div>

        {/* Wizard Step Content */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {/* STEP 1: Campaign Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Campaign Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. November Product Launch Broadcast"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Campaign Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the campaign goal, targeted audience, or objective..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Campaign Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none shadow-sm"
                >
                  <option value="bulk_broadcast">Bulk Broadcast (One-time)</option>
                  <option value="promotional">Promotional Offer</option>
                  <option value="follow_up">Sales Follow-Up</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 2: Lead Source Selection */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => { setLeadSource('crm_leads'); setSelectedLeadIds([]); }}
                  className={`p-4 rounded-2xl border cursor-pointer transition shadow-sm ${
                    leadSource === 'crm_leads'
                      ? 'bg-blue-50/70 border-blue-400'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className={leadSource === 'crm_leads' ? 'text-blue-600' : 'text-slate-400'} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Option A: CRM Leads</h4>
                      <p className="text-xs text-slate-500">Verified leads from main sales pipeline</p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => { setLeadSource('imported_leads'); setSelectedLeadIds([]); }}
                  className={`p-4 rounded-2xl border cursor-pointer transition shadow-sm ${
                    leadSource === 'imported_leads'
                      ? 'bg-indigo-50/70 border-indigo-400'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className={leadSource === 'imported_leads' ? 'text-indigo-600' : 'text-slate-400'} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Option B: Imported Leads</h4>
                      <p className="text-xs text-slate-500">Separate WhatsApp database collection</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lead Selector Table */}
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                  <input
                    type="text"
                    placeholder="Search leads by name, phone, or company..."
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    className="bg-white border border-slate-200 text-slate-800 text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500 flex-1 min-w-[180px]"
                  />

                  {leadSource === 'imported_leads' && batches.length > 0 && (
                    <select
                      value={batchFilter}
                      onChange={(e) => setBatchFilter(e.target.value)}
                      className="bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm max-w-[190px]"
                    >
                      <option value="all">All Import Batches</option>
                      {batches.map((b) => (
                        <option key={b._id || b.batchId} value={b.batchId}>
                          {b.batchId} ({b.importedCount})
                        </option>
                      ))}
                    </select>
                  )}

                  {isManagerOrAdmin && (
                    <select
                      value={employeeFilter}
                      onChange={(e) => setEmployeeFilter(e.target.value)}
                      className="bg-white border border-slate-200 text-slate-800 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium shadow-sm"
                    >
                      <option value="all">All Employees</option>
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>
                          {emp.name} ({emp.role})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {!isManagerOrAdmin && (
                  <div className="p-2.5 bg-blue-50/80 border border-blue-200/70 rounded-xl text-xs text-blue-800 flex items-center gap-2">
                    <UserCheck size={16} className="text-blue-600 shrink-0" />
                    <span>Viewing only your personal {leadSource === 'crm_leads' ? 'assigned CRM leads' : 'imported leads'}. Unsubscribed contacts are automatically excluded.</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">
                    Select Recipients (Selected: <strong className="text-indigo-700">{selectedLeadIds.length}</strong> / {totalAvailableLeads || availableLeads.length}, max 5,000)
                  </span>
                  <div className="flex items-center gap-3">
                    {selectedLeadIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedLeadIds([])}
                        className="text-rose-600 hover:text-rose-700 font-semibold"
                      >
                        Clear Selection
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={selectAllAvailable}
                      className="text-indigo-600 hover:text-indigo-700 font-bold"
                    >
                      Select All Loaded ({availableLeads.length})
                    </button>
                  </div>
                </div>

                {loadingLeads ? (
                  <p className="text-xs text-slate-400 py-6 text-center">Loading audience...</p>
                ) : availableLeads.length === 0 ? (
                  <p className="text-xs text-slate-400 py-6 text-center">No leads available from this source</p>
                ) : (
                  <div className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[440px] text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200 font-bold">
                        <tr>
                          <th className="py-2 px-3 w-8">#</th>
                          <th className="py-2 px-3">Name</th>
                          <th className="py-2 px-3">Phone</th>
                          <th className="py-2 px-3">Company</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {availableLeads.map((l) => {
                          const isSel = selectedLeadIds.includes(l._id);
                          const ph = l.phone || l.phoneNumber;
                          return (
                            <tr
                              key={l._id}
                              onClick={() => toggleSelectLead(l._id)}
                              className={`hover:bg-slate-50 cursor-pointer ${
                                isSel ? 'bg-indigo-50/60' : ''
                              }`}
                            >
                              <td className="py-2 px-3">
                                <input
                                  type="checkbox"
                                  checked={isSel}
                                  onChange={() => {}}
                                  className="rounded text-indigo-600 focus:ring-0"
                                />
                              </td>
                              <td className="py-2 px-3 font-semibold text-slate-900">{l.name}</td>
                              <td className="py-2 px-3 font-mono text-indigo-700 font-semibold">{ph}</td>
                              <td className="py-2 px-3 text-slate-500">{l.company || '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Template & Variable Mapping */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div>
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      Select Approved Meta WhatsApp Template <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Official pre-approved templates synced from Meta WhatsApp Cloud API.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSyncTemplates}
                    disabled={syncingTemplates}
                    title="Fetch latest approved templates from Meta WhatsApp Business Account"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-bold transition disabled:opacity-50 shadow-2xs"
                  >
                    <RefreshCw size={12} className={syncingTemplates ? 'animate-spin text-indigo-600' : 'text-indigo-700'} />
                    <span>{syncingTemplates ? 'Syncing...' : 'Sync with Meta'}</span>
                  </button>
                </div>

                {templates.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
                    <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">No Meta-Approved Templates Found</p>
                      <p className="mt-0.5">Click <strong>Sync with Meta</strong> above to fetch templates approved on your WhatsApp Business Account.</p>
                    </div>
                  </div>
                ) : (
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-indigo-500 font-semibold shadow-sm"
                  >
                    {templates.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.displayName} ({t.name} • {t.language || 'en'}) — {t.category}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Informative explanation note */}
              <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
                <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Meta Policy Requirement:</strong> Outbound WhatsApp broadcasts require pre-approved message templates. Normal freeform text cannot be broadcast. When you select a template, dynamic variables like <code>{`{{1}}`}</code> (Name) will be auto-replaced for each lead.
                </p>
              </div>

              {currentTemplate && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Variable Mappings */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Map Template Variables
                    </h4>
                    {detectedVarNums.length === 0 ? (
                      <div className="p-3 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-xl text-xs space-y-1">
                        <p className="font-semibold flex items-center gap-1.5">
                          <CheckCircle2 size={14} className="text-indigo-600 inline" />
                          Fixed Content Template
                        </p>
                        <p className="text-[11px] text-indigo-700">
                          This template (like <code>hello_world</code>) does not require any dynamic body parameters. Messages will be sent directly.
                        </p>
                      </div>
                    ) : (
                      <>
                        <p className="text-[11px] text-slate-500">
                          Map dynamic placeholders in the template to lead properties:
                        </p>

                        <div className="space-y-3">
                          {detectedVarNums.map((num) => (
                            <div key={num} className="flex items-center gap-2">
                              <span className="font-mono text-xs px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-indigo-700 font-bold shadow-xs">
                                {`{{${num}}}`}
                              </span>
                              <select
                                value={variableMappings[num] || (num === '1' ? 'name' : num === '2' ? 'company' : 'name')}
                                onChange={(e) => setVariableMappings({ ...variableMappings, [num]: e.target.value })}
                                className="bg-white border border-slate-200 text-xs text-slate-800 p-2 rounded-lg flex-1 shadow-xs font-medium focus:outline-none focus:border-indigo-500"
                              >
                                <option value="name">Lead Name</option>
                                <option value="company">Company Name</option>
                                <option value="email">Email</option>
                                <option value="phoneNumber">Phone Number</option>
                              </select>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Message Body Preview */}
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Template Message Preview
                    </h4>
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed font-sans min-h-[160px] shadow-xs">
                      {currentTemplate.body}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Scheduling & Interval */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 block">
                  Delivery Timing
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => setScheduleType('now')}
                    className={`p-4 rounded-2xl border cursor-pointer transition shadow-sm ${
                      scheduleType === 'now'
                        ? 'bg-indigo-50/70 border-indigo-400'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <h4 className="text-sm font-bold text-slate-900">Send Immediately</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Start queue processing as soon as confirmed</p>
                  </div>

                  <div
                    onClick={() => setScheduleType('scheduled')}
                    className={`p-4 rounded-2xl border cursor-pointer transition shadow-sm ${
                      scheduleType === 'scheduled'
                        ? 'bg-purple-50/70 border-purple-400'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <h4 className="text-sm font-bold text-slate-900">Schedule for Later</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Set future start date & time</p>
                  </div>
                </div>

                {scheduleType === 'scheduled' && (
                  <div className="pt-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Start Date & Time (Local Time)
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                )}
              </div>

              {/* Crucial Configurable Interval Delay */}
              <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Clock size={18} className="text-indigo-600" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Configurable Delay Between Messages
                    </h4>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">
                    Controls sequential pause between individual outbound messages. You can choose a quick preset or type any custom delay (seconds or minutes) to protect your WhatsApp account standing.
                  </p>
                </div>

                {/* Preset Option Buttons */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                    Choose Preset or Custom Time:
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {[
                      { sec: 5, label: '5s (Fast Test)' },
                      { sec: 10, label: '10 Seconds' },
                      { sec: 30, label: '30 Seconds' },
                      { sec: 60, label: '1 Minute' },
                      { sec: 120, label: '2 Minutes' },
                    ].map((it) => (
                      <button
                        key={it.sec}
                        type="button"
                        onClick={() => {
                          setDelaySeconds(it.sec);
                          setIsCustomDelay(false);
                          setCustomInputValue('');
                        }}
                        className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 shadow-2xs ${
                          !isCustomDelay && delaySeconds === it.sec
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Clock size={13} />
                        {it.label}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomDelay(true);
                        const initial = customInputValue || String(delaySeconds || 15);
                        setCustomInputValue(initial);
                        const num = Math.max(1, parseInt(initial, 10) || 15);
                        setDelaySeconds(delayUnit === 'minutes' ? num * 60 : num);
                      }}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 shadow-2xs ${
                        isCustomDelay
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Sliders size={13} />
                      Custom Delay...
                    </button>
                  </div>
                </div>

                {/* Custom Time Input Area (Shown when Custom Delay is selected) */}
                {isCustomDelay && (
                  <div className="p-4 bg-white border border-indigo-300 rounded-xl space-y-2.5 shadow-xs">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sliders size={14} className="text-indigo-600" />
                      Enter Custom Delay Value:
                    </label>

                    <div className="flex items-center gap-3">
                      <div className="relative flex-1">
                        <input
                          type="number"
                          min="1"
                          max="3600"
                          value={customInputValue}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCustomInputValue(val);
                            const num = Math.max(1, parseInt(val, 10) || 1);
                            setDelaySeconds(delayUnit === 'minutes' ? num * 60 : num);
                          }}
                          placeholder="e.g. 15, 25, 45, 90..."
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500 shadow-inner"
                        />
                      </div>

                      <select
                        value={delayUnit}
                        onChange={(e) => {
                          const unit = e.target.value;
                          setDelayUnit(unit);
                          const num = Math.max(1, parseInt(customInputValue, 10) || 10);
                          setDelaySeconds(unit === 'minutes' ? num * 60 : num);
                        }}
                        className="bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
                      >
                        <option value="seconds">Seconds</option>
                        <option value="minutes">Minutes</option>
                      </select>
                    </div>

                    <p className="text-[11px] text-slate-500 leading-normal">
                      Har message bhejne ke baad system <strong>{delaySeconds} seconds</strong> ({delayUnit === 'minutes' ? `${customInputValue || 1} min` : `${delaySeconds}s`}) ka pause lega, fir agle lead ko message bhejega.
                    </p>
                  </div>
                )}

                {/* Active Delay Summary Badge */}
                <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-indigo-600 shrink-0" />
                    <span className="text-indigo-950 font-semibold">
                      Active Delay: <strong className="text-indigo-700 underline">{delaySeconds}s</strong> {delaySeconds >= 60 ? `(${Math.floor(delaySeconds / 60)}m ${delaySeconds % 60 ? (delaySeconds % 60) + 's' : ''})` : ''} per message
                    </span>
                  </div>
                  <div className="text-slate-600 font-medium text-[11.5px]">
                    Est. Duration for {selectedLeadIds.length} recipients: <strong className="text-slate-900 font-bold">~{estimatedMinutes} minute{estimatedMinutes > 1 ? 's' : ''}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Final Confirmation */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck size={18} className="text-indigo-600" />
                  Campaign Execution Summary
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Campaign Name</span>
                    <p className="font-bold text-slate-900 mt-0.5">{name}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Target Audience</span>
                    <p className="font-bold text-indigo-700 mt-0.5">
                      {selectedLeadIds.length} {leadSource === 'crm_leads' ? 'CRM Leads' : 'Imported Leads'}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Selected Template</span>
                    <p className="font-bold text-slate-900 mt-0.5 truncate">{currentTemplate?.displayName}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Delay Interval</span>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {delaySeconds}s {delaySeconds >= 60 ? `(${Math.floor(delaySeconds / 60)}m ${delaySeconds % 60 ? (delaySeconds % 60) + 's' : ''})` : ''} / lead
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Estimated Duration</span>
                    <p className="font-bold text-cyan-700 mt-0.5">~{estimatedMinutes} Minutes</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                    <span className="text-slate-500">Schedule</span>
                    <p className="font-bold text-slate-900 mt-0.5 capitalize">{scheduleType}</p>
                  </div>
                </div>
              </div>

              {/* Quick Test Campaign (2-5 opted-in numbers) */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Smartphone size={14} className="text-indigo-600" />
                    Optional: Send Test Message (1–5 opted-in numbers)
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Comma-separated 10-digit numbers e.g. 9876543210, 9123456789"
                    value={testPhonesText}
                    onChange={(e) => setTestPhonesText(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    disabled={sendingTest || !testPhonesText.trim()}
                    onClick={async () => {
                      const nums = testPhonesText
                        .split(/[,\s]+/)
                        .map((s) => s.trim())
                        .filter(Boolean);
                      try {
                        setSendingTest(true);
                        const res = await whatsappCampaignsAPI.sendTestCampaign({
                          phoneNumbers: nums,
                          templateId: selectedTemplateId,
                          variableMappings,
                        });
                        const okCount = (res.data?.results || []).filter((r) => r.success).length;
                        Swal.fire(
                          'Test Dispatch Complete',
                          `${okCount}/${nums.length} test message(s) dispatched via Meta Cloud API.`,
                          okCount > 0 ? 'success' : 'warning',
                        );
                      } catch (err) {
                        Swal.fire('Test Failed', err.response?.data?.message || 'Failed to send test campaign', 'error');
                      } finally {
                        setSendingTest(false);
                      }
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold disabled:opacity-40"
                  >
                    {sendingTest ? 'Sending...' : 'Send Test'}
                  </button>
                </div>
              </div>

              {/* Consent & Opt-out Policy Confirmation */}
              <label className="flex items-start gap-2.5 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl cursor-pointer text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={consentConfirmed}
                  onChange={(e) => setConsentConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <strong>Opt-in & Compliance Confirmation:</strong> I confirm these recipients are opted-in contacts. Any unsubscribed/STOP contacts are automatically excluded by the queue worker.
                </span>
              </label>

              <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-800 font-medium flex items-center gap-2">
                <CheckCircle2 size={16} className="text-indigo-600 shrink-0" />
                <span>Ready to broadcast. The background queue worker will process recipients sequentially at {delaySeconds}s intervals using Meta WhatsApp Cloud API.</span>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={step === 1 ? onClose : handleBack}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
          >
            <ChevronLeft size={16} />
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm active:scale-95"
            >
              Continue
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLaunchCampaign}
              disabled={submitting || !consentConfirmed}
              className="flex items-center gap-2 px-7 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm active:scale-95 disabled:opacity-50"
            >
              <Send size={16} />
              {submitting ? 'Launching...' : 'Confirm & Launch Campaign'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
