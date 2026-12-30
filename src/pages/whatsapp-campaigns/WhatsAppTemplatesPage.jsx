import React, { useState, useEffect } from 'react';
import {
  FileText, Plus, RefreshCw, Trash2, Edit3, CheckCircle2,
  Clock, AlertCircle, Eye, Sparkles, MessageSquare, Smartphone, X,
  ArrowLeft, Phone, Video, MoreVertical, Paperclip, Camera, Mic,
  Smile, ExternalLink, CornerDownLeft, Lock, Wifi, Check, CheckCheck
} from 'lucide-react';
import Swal from 'sweetalert2';
import { whatsappCampaignsAPI } from '../../api';

export default function WhatsAppTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    category: 'MARKETING',
    language: 'en',
    headerType: 'NONE',
    headerText: '',
    body: '',
    footer: '',
    buttons: [],
  });

  // Selected preview template
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await whatsappCampaignsAPI.getTemplates({
        category: categoryFilter === 'all' ? undefined : categoryFilter,
        search,
      });
      if (res.data?.success) {
        setTemplates(res.data.data || []);
        if (res.data.data?.length > 0 && !previewTemplate) {
          setPreviewTemplate(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load templates', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [categoryFilter]);

  const handleSyncMeta = async () => {
    try {
      setSyncing(true);
      const res = await whatsappCampaignsAPI.syncMetaTemplates();
      const inner = res.data?.data;
      const msg = inner?.message || res.data?.message || 'Templates synced with Meta Cloud API';
      if (res.data?.success && inner?.success !== false) {
        Swal.fire('Synced!', msg, 'success');
        fetchTemplates();
      } else {
        Swal.fire('Notice', msg || 'Could not sync Meta templates', 'info');
      }
    } catch (e) {
      Swal.fire('Sync Error', e.response?.data?.message || 'Failed to synchronize with Meta Cloud API', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleResetOfficial = async () => {
    const confirm = await Swal.fire({
      title: 'Load Official Reference Templates?',
      text: 'This will install 20 reference HiveRift WhatsApp templates as drafts, remove unverified local drafts, and sync against your Meta WABA.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Install & Sync',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#3452FF',
    });
    if (!confirm.isConfirmed) return;

    try {
      setSyncing(true);
      const res = await whatsappCampaignsAPI.resetOfficialTemplates();
      const inner = res.data?.data;
      const msg = inner?.message || res.data?.message || 'Reference templates installed and synced against Meta WABA.';
      if (res.data?.success) {
        Swal.fire({
          icon: 'success',
          title: 'Reference Templates Installed!',
          text: msg,
          confirmButtonColor: '#3452FF',
        });
        await fetchTemplates();
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to install official templates', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      displayName: '',
      category: 'MARKETING',
      language: 'en',
      headerType: 'NONE',
      headerText: '',
      body: 'Hello {{1}},\n\nWe have an exclusive offer regarding {{2}} for you.\n\nThank you,\nHiveRift Team',
      footer: 'HiveRift CRM',
      buttons: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (tpl) => {
    setEditingTemplate(tpl);
    setFormData({
      name: tpl.name,
      displayName: tpl.displayName,
      category: tpl.category || 'MARKETING',
      language: tpl.language || 'en',
      headerType: tpl.headerType || 'NONE',
      headerText: tpl.headerText || '',
      body: tpl.body || '',
      footer: tpl.footer || '',
      buttons: tpl.buttons || [],
    });
    setModalOpen(true);
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await whatsappCampaignsAPI.updateTemplate(editingTemplate._id, formData);
        Swal.fire('Saved!', 'Template updated successfully', 'success');
      } else {
        await whatsappCampaignsAPI.createTemplate(formData);
        Swal.fire('Created!', 'New WhatsApp template created', 'success');
      }
      setModalOpen(false);
      fetchTemplates();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to save template', 'error');
    }
  };

  const handleDeleteTemplate = async (id, name) => {
    const confirm = await Swal.fire({
      title: 'Delete Template?',
      text: `Are you sure you want to delete template '${name}'?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });

    if (confirm.isConfirmed) {
      try {
        await whatsappCampaignsAPI.deleteTemplate(id);
        Swal.fire('Deleted', 'Template removed', 'success');
        fetchTemplates();
      } catch (err) {
        Swal.fire('Error', 'Failed to delete template', 'error');
      }
    }
  };

  const renderSimulatedPreview = (text) => {
    let rendered = text || '';
    rendered = rendered.replace(/\{\{1\}\}/g, 'John Doe');
    rendered = rendered.replace(/\{\{2\}\}/g, 'Special Enterprise Package');
    rendered = rendered.replace(/\{\{3\}\}/g, 'HiveRift Solutions');
    rendered = rendered.replace(/\{\{(\d+)\}\}/g, 'Sample Value');
    return rendered;
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Top Emerald Hero Banner */}
      <div className="bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/15 text-indigo-100 border border-white/25 rounded-xl">
            <FileText size={26} />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                WhatsApp Message Templates
              </h1>
              <span className="text-xs bg-white/15 text-indigo-50 border border-white/25 font-semibold px-2.5 py-0.5 rounded-full">
                Meta Approved
              </span>
            </div>
            <p className="text-sm text-indigo-100/90 mt-0.5">
              Official pre-approved Meta message templates with dynamic placeholders for compliant outbound broadcast messaging.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleResetOfficial}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            <Sparkles size={16} className="text-indigo-200" />
            Install Official Library (20)
          </button>
          <button
            onClick={handleSyncMeta}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 rounded-xl text-sm font-semibold transition shadow-sm"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin text-indigo-200' : ''} />
            Sync with Meta
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl text-sm font-bold shadow-sm transition"
          >
            <Plus size={18} />
            Create Template
          </button>
        </div>
      </div>

      {/* Main Grid: List on Left (2 cols), Live Preview on Right (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Templates Table / List (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm flex items-center justify-between gap-4">
            <input
              type="text"
              placeholder="Search templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchTemplates()}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs px-3 py-2.5 rounded-lg flex-1 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 shadow-sm"
              >
                <option value="all">All Categories</option>
                <option value="MARKETING">Marketing</option>
                <option value="UTILITY">Utility</option>
                <option value="AUTHENTICATION">Authentication</option>
              </select>
              <button
                onClick={fetchTemplates}
                className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 rounded-lg border border-slate-200 shadow-sm"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin text-indigo-600' : ''} />
              </button>
            </div>
          </div>

          {/* Templates Card List */}
          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <RefreshCw size={28} className="animate-spin mx-auto text-indigo-600 mb-2" />
              <p className="text-xs font-medium text-slate-500">Loading approved templates...</p>
            </div>
          ) : templates.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 space-y-2 shadow-sm">
              <FileText size={32} className="mx-auto text-slate-300" />
              <p className="text-sm font-medium text-slate-500">No templates found</p>
              <button
                onClick={openCreateModal}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold inline-block mt-2 shadow-sm"
              >
                Create First Template
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {templates.map((tpl) => {
                const isSelected = previewTemplate?._id === tpl._id;
                return (
                  <div
                    key={tpl._id}
                    onClick={() => setPreviewTemplate(tpl)}
                    className={`p-4 rounded-xl border transition cursor-pointer shadow-sm ${
                      isSelected
                        ? 'bg-indigo-50/50 border-indigo-400'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">{tpl.displayName}</h3>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 font-semibold">
                            {tpl.category}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            tpl.status === 'APPROVED' && tpl.metaTemplateId
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {tpl.status === 'APPROVED' && tpl.metaTemplateId ? 'META VERIFIED • APPROVED' : `${tpl.status || 'DRAFT'} (NOT ON META)`}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-slate-500 mt-1">
                          Code: <strong className="text-slate-700">{tpl.name}</strong> • Language: {tpl.language}
                        </p>
                      </div>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEditModal(tpl)}
                          className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded transition"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteTemplate(tpl._id, tpl.displayName)}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 mt-3 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 font-sans">
                      {tpl.body}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-100">
                      <span>{tpl.variables?.length || 0} Dynamic Variables</span>
                      <span className="text-indigo-600 font-semibold hover:underline">
                        Click to Preview Phone Mockup &rarr;
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Phone Mockup Preview (1 Col) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-sm flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Smartphone size={18} className="text-indigo-600" />
              Live WhatsApp Mockup
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Sample Render</span>
          </div>

          {previewTemplate ? (
            <div className="w-[310px] sm:w-[325px] bg-slate-900 rounded-[48px] p-2.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] ring-1 ring-slate-800 border-[3px] border-slate-700/80 flex flex-col select-none transition-all duration-300">
              {/* Phone Inner Screen */}
              <div className="relative rounded-[38px] overflow-hidden flex flex-col bg-[#EFEAE2] min-h-[570px] shadow-inner border border-black/10">
                {/* Phone Status Bar */}
                <div className="bg-[#008069] text-white pt-2.5 pb-1 px-5 flex items-center justify-between text-[11px] font-semibold tracking-tight">
                  <span>9:41</span>
                  {/* Dynamic Island / Speaker Pill */}
                  <div className="w-20 h-4 bg-black rounded-full mx-auto -mt-1 shadow-inner flex items-center justify-end pr-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#111B21] border border-slate-800"></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-white/90">
                    <Wifi size={11} />
                    <div className="w-4 h-2 rounded-xs border border-white flex items-center p-0.5">
                      <div className="w-2.5 h-full bg-white rounded-2xs"></div>
                    </div>
                  </div>
                </div>

                {/* WhatsApp App Header Bar */}
                <div className="bg-[#008069] text-white px-3 py-2 flex items-center justify-between shadow-sm border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <ArrowLeft size={16} className="cursor-pointer hover:opacity-80" />
                    <div className="relative">
                      <div className="w-8 h-8 rounded-full bg-white text-[#008069] font-bold text-xs flex items-center justify-center shadow-xs">
                        HR
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-indigo-500 rounded-full border-2 border-white flex items-center justify-center">
                        <Check size={7} className="text-white" strokeWidth={3} />
                      </span>
                    </div>
                    <div className="leading-tight">
                      <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1">
                        HiveRift Official
                      </h4>
                      <p className="text-[9.5px] text-indigo-100/90 font-medium">Verified Business</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-white/90">
                    <Video size={15} className="cursor-pointer hover:opacity-80" />
                    <Phone size={14} className="cursor-pointer hover:opacity-80" />
                    <MoreVertical size={14} className="cursor-pointer hover:opacity-80" />
                  </div>
                </div>

                {/* Chat Canvas with WhatsApp Textured Wallpaper */}
                <div
                  className="p-3 flex-1 min-h-[410px] max-h-[440px] overflow-y-auto flex flex-col justify-end space-y-2"
                  style={{
                    backgroundColor: '#EFEAE2',
                    backgroundImage: 'radial-gradient(#d3cbb4 0.75px, transparent 0.75px)',
                    backgroundSize: '16px 16px',
                  }}
                >
                  {/* Date Pill */}
                  <div className="flex justify-center mb-1">
                    <span className="bg-white/90 text-slate-600 text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-[0_1px_0.5px_rgba(0,0,0,0.1)] uppercase tracking-wide">
                      Today
                    </span>
                  </div>

                  {/* Encryption Notice */}
                  <div className="mx-2 mb-2 p-1.5 bg-[#FFF3C2]/95 rounded-lg text-[9px] text-[#54656F] text-center shadow-2xs flex items-center justify-center gap-1 font-medium border border-amber-200/50">
                    <Lock size={9} className="text-amber-700 shrink-0" />
                    <span>Messages are end-to-end encrypted.</span>
                  </div>

                  {/* Outbound WhatsApp Message Card */}
                  <div className="bg-white rounded-2xl rounded-tl-sm p-3 shadow-[0_1px_1px_rgba(11,20,26,0.12)] border border-slate-200/40 text-slate-800 space-y-1.5 max-w-[94%] self-start">
                    {previewTemplate.headerText && (
                      <p className="font-bold text-[#111B21] text-xs border-b border-slate-100 pb-1">
                        {previewTemplate.headerText}
                      </p>
                    )}
                    <p className="whitespace-pre-line text-[12px] leading-relaxed text-[#111B21] font-sans">
                      {renderSimulatedPreview(previewTemplate.body)}
                    </p>
                    {previewTemplate.footer && (
                      <p className="text-[10px] text-[#667781] pt-1 border-t border-slate-100 font-normal">
                        {previewTemplate.footer}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-1 pt-0.5 text-[9.5px] text-[#667781] font-mono">
                      <span>12:00 PM</span>
                      <CheckCheck size={13} className="text-[#53bdeb]" strokeWidth={2.5} />
                    </div>
                  </div>

                  {/* WhatsApp Interactive Action Buttons */}
                  {previewTemplate.buttons && previewTemplate.buttons.length > 0 && (
                    <div className="max-w-[94%] space-y-1 self-start w-full">
                      {previewTemplate.buttons.map((b, i) => (
                        <div
                          key={i}
                          className="bg-white hover:bg-slate-50 transition border border-slate-200/70 rounded-xl py-2 px-3 text-center text-[#3452FF] font-semibold text-xs shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {b.type === 'URL' && <ExternalLink size={12} />}
                          {b.type === 'PHONE_NUMBER' && <Phone size={12} />}
                          {b.type === 'QUICK_REPLY' && <CornerDownLeft size={12} />}
                          <span>{b.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom WhatsApp Message Input Bar */}
                <div className="bg-[#F0F2F5] px-2 py-1.5 flex items-center gap-1.5 border-t border-slate-200/80 mt-auto">
                  <div className="flex items-center text-slate-500 pl-1">
                    <Smile size={18} className="cursor-pointer hover:text-slate-700" />
                  </div>
                  <div className="flex-1 bg-white rounded-full px-3 py-1.5 text-xs text-slate-400 flex items-center justify-between shadow-2xs">
                    <span>Message</span>
                    <div className="flex items-center gap-2 text-slate-400">
                      <Paperclip size={13} className="cursor-pointer hover:text-slate-600" />
                      <Camera size={13} className="cursor-pointer hover:text-slate-600" />
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#008069] text-white flex items-center justify-center shadow-xs cursor-pointer hover:bg-[#00705c]">
                    <Mic size={14} />
                  </div>
                </div>

                {/* iPhone Home Indicator */}
                <div className="bg-[#F0F2F5] pb-2 pt-0.5">
                  <div className="w-28 h-1 bg-slate-400/70 rounded-full mx-auto"></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-slate-400 text-xs font-medium">
              Select a template to preview
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Template Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingTemplate ? 'Edit WhatsApp Template' : 'Create Approved WhatsApp Template'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Meta Template Identifier (Code Name) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingTemplate}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. promotional_festival_v1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Display Label <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    placeholder="e.g. Festival Promotional Offer"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    <option value="MARKETING">Marketing</option>
                    <option value="UTILITY">Utility</option>
                    <option value="AUTHENTICATION">Authentication</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Header Text (Optional)</label>
                  <input
                    type="text"
                    value={formData.headerText}
                    onChange={(e) => setFormData({ ...formData, headerText: e.target.value })}
                    placeholder="e.g. Exclusive Business Alert"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Message Body (Use {'{{1}}'}, {'{{2}}'} for dynamic variables) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={5}
                  required
                  value={formData.body}
                  onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                  placeholder="Hello {{1}}, we are contacting you regarding {{2}}..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 font-sans focus:bg-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Footer Text (Optional)</label>
                <input
                  type="text"
                  value={formData.footer}
                  onChange={(e) => setFormData({ ...formData, footer: e.target.value })}
                  placeholder="e.g. HiveRift CRM • Reply STOP to unsubscribe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  {editingTemplate ? 'Save Template' : 'Create Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
