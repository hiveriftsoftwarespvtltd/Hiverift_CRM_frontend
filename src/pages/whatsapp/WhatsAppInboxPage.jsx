import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MessageSquare,
  Send,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  Search,
  User,
  Phone,
  PhoneCall,
  RefreshCw,
  Sparkles,
  ArrowLeft,
  Loader2,
  Filter,
  Users,
  Image as ImageIcon,
  Paperclip,
  X,
  FileText,
  ExternalLink,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  UserCheck,
  UploadCloud,
  ShieldCheck,
  Radio,
  FileSpreadsheet,
  Download,
  Eye,
  Smile,
  Megaphone,
  AlertTriangle,
  Info,
  Building2,
  Mail,
  Hash,
  PanelRightOpen,
  PanelRightClose,
  Ban,
  StickyNote,
} from 'lucide-react';
import { whatsappCampaignsAPI } from '../../api';

// Formatting helpers
function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDateDivider(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  ) {
    return 'TODAY';
  }

  if (
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear()
  ) {
    return 'YESTERDAY';
  }

  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
}

function getMediaUrl(mediaUrl, mediaId) {
  if (mediaUrl) {
    if (mediaUrl.startsWith('http://') || mediaUrl.startsWith('https://') || mediaUrl.startsWith('data:')) {
      return mediaUrl;
    }
    const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
    const baseUrl = envUrl.replace(/\/api\/v1\/?$/, '');
    return `${baseUrl}${mediaUrl.startsWith('/') ? '' : '/'}${mediaUrl}`;
  }
  if (mediaId) {
    const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
    const baseUrl = envUrl.replace(/\/api\/v1\/?$/, '');
    return `${baseUrl}/api/v1/meta/whatsapp/media/${mediaId}`;
  }
  return null;
}

export default function WhatsAppInboxPage() {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase().trim();
  const designation = (user?.designation || '').toLowerCase().trim();
  const isSuperAdmin = ['super_admin', 'superadmin', 'admin'].includes(userRole);
  const isSalesHead =
    isSuperAdmin ||
    userRole === 'management' ||
    Boolean(user?.isDepartmentHead) ||
    designation.includes('manager') ||
    designation.includes('head') ||
    designation.includes('lead');

  const [searchParams, setSearchParams] = useSearchParams();
  // Extract all URL params passed from LeadsPage / ImportedLeadsPage
  const urlLeadId = searchParams.get('leadId') || '';
  const urlCrmLeadId = searchParams.get('crmLeadId') || '';
  const urlImportedLeadId = searchParams.get('importedLeadId') || '';
  const urlPhone = searchParams.get('phone') || '';
  const urlName = searchParams.get('name') || '';
  const hasLeadParam = !!(urlLeadId || urlCrmLeadId || urlImportedLeadId || urlPhone);

  // Track if we already attempted init-conversation for this URL
  const initAttemptedRef = useRef(false);

  // Core State
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [stats, setStats] = useState({ totalConversations: 0, unreadConversations: 0, activeWindowConversations: 0 });
  const [templates, setTemplates] = useState([]);
  const [salesEmployees, setSalesEmployees] = useState([]);

  // UI & Loading States
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentType, setAttachmentType] = useState('image'); // 'image' | 'document'
  const [attachmentName, setAttachmentName] = useState('');
  const [showAttachmentInput, setShowAttachmentInput] = useState(false);

  // Filters & Search
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'unread', 'assigned_me', 'crm_lead', 'imported_lead', 'direct_whatsapp', 'campaign_replies'
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('latest'); // 'latest', 'oldest', 'unread'
  const [selectedEmployeeFilter, setSelectedEmployeeFilter] = useState('');

  // Modals
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateParams, setTemplateParams] = useState({});
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [reassignTargetId, setReassignTargetId] = useState('');
  const [reassigning, setReassigning] = useState(false);
  const [previewMediaUrl, setPreviewMediaUrl] = useState(null);

  // Customer Details & Internal Notes Panel
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Lead Search (from inbox search bar)
  const [leadSearchResults, setLeadSearchResults] = useState({ crmLeads: [], importedLeads: [] });
  const [loadingLeadSearch, setLoadingLeadSearch] = useState(false);
  const [initializingConv, setInitializingConv] = useState(false);

  // Mobile navigation
  const [mobileShowChat, setMobileShowChat] = useState(false);

  // Filter Pills Scroll & Wrap Controls
  const [isPillsExpanded, setIsPillsExpanded] = useState(false);
  const pillsScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkPillsScroll = () => {
    const el = pillsScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  const scrollPills = (direction) => {
    if (pillsScrollRef.current) {
      pillsScrollRef.current.scrollBy({
        left: direction === 'left' ? -150 : 150,
        behavior: 'smooth',
      });
      setTimeout(checkPillsScroll, 200);
    }
  };

  const messagesEndRef = useRef(null);
  const activeConvRef = useRef(activeConversation);
  activeConvRef.current = activeConversation;
  const fetchSeqRef = useRef(0);
  const isFirstSearchRunRef = useRef(true);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch Conversations & Stats (with request sequence guard & strict unread filter)
  const fetchConversations = async (silent = false) => {
    const seq = ++fetchSeqRef.current;
    const currentFilter = activeFilter;
    if (!silent) setLoadingConversations(true);
    try {
      const params = {
        filter: currentFilter,
        search: searchQuery,
        sort: sortOption,
        employeeId: selectedEmployeeFilter || undefined,
      };
      const [convRes, statsRes] = await Promise.all([
        whatsappCampaignsAPI.getInboxConversations(params),
        whatsappCampaignsAPI.getInboxStats(),
      ]);

      // Ignore stale out-of-order responses if a newer filter/search request was triggered
      if (seq !== fetchSeqRef.current) return [];

      let list = convRes.data?.data?.conversations || [];
      // Strict client-side safeguard for Unread tab so read chats never slip in
      if (currentFilter === 'unread') {
        list = list.filter((c) => Number(c.unreadCount || 0) > 0);
      }
      setConversations(list);

      if (statsRes.data?.data) {
        setStats(statsRes.data.data);
      }

      return list;
    } catch (err) {
      console.error('Failed to load conversations:', err);
      return [];
    } finally {
      if (!silent && seq === fetchSeqRef.current) setLoadingConversations(false);
    }
  };

  // 1b. Initialize conversation from URL params (when navigating from LeadsPage or ImportedLeadsPage)
  const initConversationFromUrl = async () => {
    if (!hasLeadParam || initAttemptedRef.current) return;
    initAttemptedRef.current = true;
    setInitializingConv(true);
    try {
      const dto = {
        leadId: urlLeadId || undefined,
        crmLeadId: urlCrmLeadId || undefined,
        importedLeadId: urlImportedLeadId || undefined,
        phone: urlPhone || undefined,
        name: urlName || undefined,
      };
      const res = await whatsappCampaignsAPI.initInboxConversation(dto);
      const conv = res.data?.data;
      if (conv?._id) {
        // Insert conversation into the list at top if not already present, then select it
        setConversations((prev) => {
          const exists = prev.find((c) => c._id === conv._id);
          return exists ? prev : [conv, ...prev];
        });
        setActiveFilter('all');
        selectConversation(conv);
        // Clear URL params to avoid re-init on refresh
        setSearchParams({});
      }
    } catch (err) {
      console.error('Failed to initialize WhatsApp conversation for lead:', err);
    } finally {
      setInitializingConv(false);
    }
  };

  // 2. Fetch Active Conversation Messages
  const fetchMessages = async (convId, silent = false) => {
    if (!convId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await whatsappCampaignsAPI.getInboxMessages(convId);
      if (res.data?.data) {
        setMessages(res.data.data.messages || []);
        if (res.data.data.conversation) {
          setActiveConversation(res.data.data.conversation);
        }
      }
    } catch (err) {
      console.error('Failed to load messages for conversation:', err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  // 3. Select Conversation
  const selectConversation = (conv) => {
    setActiveConversation(conv);
    setMobileShowChat(true);
    fetchMessages(conv._id);
    // Mark as read in local list & stats optimistically
    if ((conv.unreadCount || 0) > 0) {
      setStats((prev) => ({
        ...prev,
        unreadConversations: Math.max(0, (prev.unreadConversations || 0) - 1),
      }));
    }
    setConversations((prev) =>
      prev.map((c) => (c._id === conv._id ? { ...c, unreadCount: 0 } : c)),
    );
  };

  // 4. Initial Load: Load templates, employees AND run URL-param init-conversation
  useEffect(() => {
    const loadBootstrap = async () => {
      try {
        const [templatesRes, empRes] = await Promise.all([
          whatsappCampaignsAPI.getTemplates({ limit: 100 }).catch(() => ({ data: [] })),
          isSalesHead ? whatsappCampaignsAPI.getSalesEmployees().catch(() => ({ data: [] })) : Promise.resolve({ data: { data: [] } }),
        ]);
        const rawTemplates = Array.isArray(templatesRes.data?.data)
          ? templatesRes.data.data
          : Array.isArray(templatesRes.data?.data?.templates)
          ? templatesRes.data.data.templates
          : Array.isArray(templatesRes.data?.templates)
          ? templatesRes.data.templates
          : Array.isArray(templatesRes.data)
          ? templatesRes.data
          : [];
        setTemplates(rawTemplates);
        setSalesEmployees(empRes.data?.data || []);
      } catch (e) {
        // silent
      }

      if (hasLeadParam) {
        await initConversationFromUrl();
      }
    };
    loadBootstrap();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSalesHead]);

  // Trigger conversation fetch when filters/sort/employee change
  useEffect(() => {
    fetchConversations();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, sortOption, selectedEmployeeFilter]);

  // Debounced search — search both conversations AND CRM leads (always uses latest ref)
  useEffect(() => {
    if (isFirstSearchRunRef.current) {
      isFirstSearchRunRef.current = false;
      return;
    }
    const timer = setTimeout(async () => {
      fetchConversationsRef.current(true);
      // Also search CRM & imported leads when query has 2+ chars
      if (searchQuery.trim().length >= 2) {
        setLoadingLeadSearch(true);
        try {
          const res = await whatsappCampaignsAPI.searchInboxLeads({ q: searchQuery.trim() });
          setLeadSearchResults(res.data?.data || { crmLeads: [], importedLeads: [] });
        } catch {
          setLeadSearchResults({ crmLeads: [], importedLeads: [] });
        } finally {
          setLoadingLeadSearch(false);
        }
      } else {
        setLeadSearchResults({ crmLeads: [], importedLeads: [] });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Keep a ref to latest fetchConversations so polling never uses stale filter/search closures
  const fetchConversationsRef = useRef(fetchConversations);
  fetchConversationsRef.current = fetchConversations;

  // 5. Polling for real-time updates (every 6 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversationsRef.current(true);
      if (activeConvRef.current?._id) {
        fetchMessages(activeConvRef.current._id, true);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 6. Send Free-Form Text or Media Reply
  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!activeConversation) return;

    const trimmedText = textInput.trim();
    if (!trimmedText && !attachmentUrl) return;

    setSendingMessage(true);
    try {
      const payload = {
        text: trimmedText || undefined,
        mediaUrl: attachmentUrl || undefined,
        mediaType: attachmentType || undefined,
        fileName: attachmentName || undefined,
      };

      const res = await whatsappCampaignsAPI.sendInboxMessage(activeConversation._id, payload);
      if (res.data?.data) {
        // Append sent message immediately
        setMessages((prev) => [...prev, res.data.data]);
        setTextInput('');
        setAttachmentUrl('');
        setAttachmentName('');
        setShowAttachmentInput(false);
        // Refresh conversation state
        fetchConversations(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to dispatch WhatsApp reply.');
    } finally {
      setSendingMessage(false);
    }
  };

  // Helper to extract all required parameters/variables from a template
  const extractTemplateVariables = (tpl) => {
    if (!tpl) return [];
    const text = tpl.body || tpl.bodyText || '';
    const matches = text.match(/\{\{(\d+)\}\}/g) || [];
    const indexes = Array.from(new Set(matches.map((m) => parseInt(m.replace(/\D/g, ''), 10))))
      .sort((a, b) => a - b);

    return indexes.map((num) => {
      const varName = (tpl.variables && tpl.variables[num - 1]) || '';
      let label = varName ? `{{${num}}} (${varName})` : `{{${num}}} Parameter ${num}`;
      let placeholder = varName ? `Enter ${varName}` : `Value for {{${num}}}`;

      if (num === 1) {
        label = varName ? `{{1}} (${varName})` : '{{1}} (Customer Name)';
        placeholder = 'e.g. Vineet';
      }

      return {
        index: num,
        key: String(num),
        label,
        placeholder,
      };
    });
  };

  // 7. Send Template Reply (for when 24h window is open OR closed)
  const handleSendTemplate = async () => {
    if (!activeConversation || !selectedTemplate) return;

    setSendingMessage(true);
    try {
      const vars = extractTemplateVariables(selectedTemplate);
      const paramsList = vars.map((v) => {
        const val = (templateParams[v.key] || '').trim();
        return val || (v.index === 1 ? (activeConversation.contactName || 'Customer') : '-');
      });

      let rendered = selectedTemplate.body || selectedTemplate.bodyText || '';
      vars.forEach((v, idx) => {
        const val = paramsList[idx] || '';
        rendered = rendered.replace(new RegExp(`\\{\\{${v.index}\\}\\}`, 'g'), val);
      });

      const payload = {
        templateName: selectedTemplate.name,
        parameters: paramsList,
        renderedMessage: rendered,
      };

      const res = await whatsappCampaignsAPI.sendInboxMessage(activeConversation._id, payload);
      if (res.data?.data) {
        setMessages((prev) => [...prev, res.data.data]);
        setShowTemplateModal(false);
        setSelectedTemplate(null);
        setTemplateParams({});
        fetchConversations(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to send WhatsApp template.');
    } finally {
      setSendingMessage(false);
    }
  };

  // 8. Reassign Conversation to Employee
  const handleReassignConversation = async () => {
    if (!activeConversation || !reassignTargetId) return;
    setReassigning(true);
    try {
      await whatsappCampaignsAPI.assignInboxConversation(activeConversation._id, reassignTargetId);
      setShowReassignModal(false);
      setReassignTargetId('');
      fetchMessages(activeConversation._id);
      fetchConversations(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reassign conversation.');
    } finally {
      setReassigning(false);
    }
  };

  // 9. Init conversation from search results (click on a CRM or Imported Lead to start chat)
  const handleStartChatWithLead = async (dto) => {
    setInitializingConv(true);
    try {
      const res = await whatsappCampaignsAPI.initInboxConversation(dto);
      const conv = res.data?.data;
      if (conv?._id) {
        setConversations((prev) => {
          const exists = prev.find((c) => c._id === conv._id);
          return exists ? prev.map((c) => (c._id === conv._id ? conv : c)) : [conv, ...prev];
        });
        setActiveFilter('all');
        selectConversation(conv);
        setSearchQuery('');
        setLeadSearchResults({ crmLeads: [], importedLeads: [] });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start chat with lead');
    } finally {
      setInitializingConv(false);
    }
  };

  // 10. Add Internal Team Note on Conversation
  const handleAddInternalNote = async (e) => {
    e.preventDefault();
    if (!activeConversation?._id || !noteInput.trim()) return;
    setSavingNote(true);
    try {
      const res = await whatsappCampaignsAPI.addInboxInternalNote(
        activeConversation._id,
        noteInput.trim()
      );
      if (res.data?.success) {
        const updatedNotes = res.data.data?.notes || [];
        setActiveConversation((prev) => (prev ? { ...prev, notes: updatedNotes } : prev));
        setConversations((prev) =>
          prev.map((c) => (c._id === activeConversation._id ? { ...c, notes: updatedNotes } : c))
        );
        setNoteInput('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save internal note.');
    } finally {
      setSavingNote(false);
    }
  };

  // Filter Pills configuration
  const filterPills = [
    { id: 'all', label: 'All', fullLabel: 'All Chats', count: stats.totalConversations },
    { id: 'unread', label: 'Unread', fullLabel: 'Unread Messages', count: stats.unreadConversations },
    { id: 'assigned_me', label: 'Assigned', fullLabel: 'Assigned to Me' },
    { id: 'crm_lead', label: 'CRM Leads', fullLabel: 'CRM Leads' },
    { id: 'imported_lead', label: 'Imported', fullLabel: 'Imported Leads' },
    { id: 'direct_whatsapp', label: 'Direct', fullLabel: 'Direct WhatsApp Contacts' },
    { id: 'campaign_replies', label: 'Campaigns', fullLabel: 'Campaign Replies' },
  ];

  // Strict safeguard so Unread tab never renders already-read chats
  const visibleConversations = useMemo(() => {
    if (activeFilter === 'unread') {
      return conversations.filter((c) => Number(c.unreadCount || 0) > 0);
    }
    return conversations;
  }, [conversations, activeFilter]);

  return (
    <div className="space-y-4 min-w-0">
      {/* Top Emerald Hero Banner & Quick Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-br from-indigo-950 via-indigo-800 to-indigo-600 text-white p-4 md:px-5 rounded-2xl shadow-lg shadow-indigo-900/15">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-indigo-100">
            <MessageSquare size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2 flex-wrap">
              WhatsApp Inbox
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-300 animate-pulse"></span>
                Official Cloud API Live
              </span>
            </h1>
            <p className="text-xs text-indigo-100/90 mt-0.5">
              Two-way messaging, incoming campaign replies, 24-hour customer service window & template dispatcher.
            </p>
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-indigo-50">
            <span className="font-bold text-white">{stats.totalConversations}</span> Total Chats
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white text-indigo-900 font-semibold flex items-center gap-1.5 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
            <span className="font-extrabold">{stats.unreadConversations}</span> Unread
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/25 text-indigo-50 font-medium">
            <span className="font-bold text-white">{stats.activeWindowConversations}</span> 24h Window Active
          </div>
          <button
            onClick={() => fetchConversations()}
            title="Refresh inbox"
            className="p-2 text-white bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl transition"
          >
            <RefreshCw size={16} className={loadingConversations ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Main WhatsApp Web Split Layout */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex h-[calc(100vh-210px)] min-h-[580px]">
        {/* ================= LEFT PANEL: CONVERSATIONS LIST ================= */}
        <div
          className={`${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          } w-full md:w-[400px] lg:w-[440px] flex-col border-r border-slate-200 bg-slate-50/50 flex-shrink-0`}
        >
          {/* Search Bar */}
          <div className="p-3 border-b border-slate-200 bg-white space-y-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, phone, or message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100/80 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter Pills with Horizontal Scroll Controls & Expand Toggle */}
            <div className="relative">
              <div className="flex items-center gap-1">
                {/* Left Scroll Arrow */}
                {!isPillsExpanded && canScrollLeft && (
                  <button
                    onClick={() => scrollPills('left')}
                    className="p-1 rounded-full bg-white border border-slate-200 shadow-xs text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition flex-shrink-0"
                    title="Scroll left"
                  >
                    <ChevronLeft size={13} />
                  </button>
                )}

                {/* Pills Track */}
                <div
                  ref={pillsScrollRef}
                  onScroll={checkPillsScroll}
                  onWheel={(e) => {
                    if (!isPillsExpanded && e.deltaY !== 0) {
                      pillsScrollRef.current.scrollLeft += e.deltaY;
                      checkPillsScroll();
                    }
                  }}
                  className={`${
                    isPillsExpanded
                      ? 'flex flex-wrap gap-1.5 py-0.5'
                      : 'flex items-center gap-1.5 overflow-x-auto py-0.5 scroll-smooth select-none'
                  } flex-1 text-[11px]`}
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {filterPills.map((pill) => (
                    <button
                      key={pill.id}
                      onClick={() => setActiveFilter(pill.id)}
                      title={pill.fullLabel || pill.label}
                      className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition flex items-center gap-1 flex-shrink-0 ${
                        activeFilter === pill.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      <span>{pill.label}</span>
                      {pill.count !== undefined && pill.count > 0 && (
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                            activeFilter === pill.id ? 'bg-white text-indigo-800' : 'bg-indigo-500 text-white'
                          }`}
                        >
                          {pill.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Right Scroll Arrow */}
                {!isPillsExpanded && canScrollRight && (
                  <button
                    onClick={() => scrollPills('right')}
                    className="p-1 rounded-full bg-white border border-slate-200 shadow-xs text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition flex-shrink-0"
                    title="Scroll right"
                  >
                    <ChevronRight size={13} />
                  </button>
                )}

                {/* Wrap/Expand Toggle */}
                <button
                  onClick={() => setIsPillsExpanded(!isPillsExpanded)}
                  className={`p-1 rounded-md border transition flex-shrink-0 ${
                    isPillsExpanded
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                  title={isPillsExpanded ? 'Collapse to single row' : 'Show all filter tags'}
                >
                  {isPillsExpanded ? <ChevronUp size={13} /> : <Filter size={13} />}
                </button>
              </div>
            </div>

            {/* Sorting & Employee Filter Row */}
            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
              <div className="flex items-center gap-1.5">
                <span>Sort:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="latest">Latest Message</option>
                  <option value="unread">Unread First</option>
                  <option value="oldest">Oldest Message</option>
                </select>
              </div>

              {/* Sales Head Employee Filter */}
              {isSalesHead && salesEmployees.length > 0 && (
                <div className="flex items-center gap-1">
                  <span>Assigned:</span>
                  <select
                    value={selectedEmployeeFilter}
                    onChange={(e) => setSelectedEmployeeFilter(e.target.value)}
                    className="max-w-[130px] truncate bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="">All Team</option>
                    {salesEmployees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Initializing conversation banner */}
          {initializingConv && (
            <div className="px-3 py-2 bg-indigo-50 border-b border-indigo-200 text-xs text-indigo-800 flex items-center gap-2">
              <Loader2 size={12} className="animate-spin text-indigo-600 flex-shrink-0" />
              <span>Opening WhatsApp conversation...</span>
            </div>
          )}

          {/* Lead Search Results Panel — appears below search bar when query matches leads */}
          {searchQuery.trim().length >= 2 && (leadSearchResults.crmLeads.length > 0 || leadSearchResults.importedLeads.length > 0) && (
            <div className="border-b border-slate-200 bg-white pb-1">
              <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
                <User size={11} />
                <span>Leads – Click to Start Chat</span>
                {loadingLeadSearch && <Loader2 size={10} className="animate-spin text-slate-400" />}
              </div>
              {leadSearchResults.crmLeads.map((lead) => (
                <button
                  key={lead._id}
                  onClick={() => handleStartChatWithLead({ leadId: lead._id, phone: lead.whatsapp || lead.phone, name: lead.name })}
                  className="w-full text-left px-3 py-2 hover:bg-indigo-50 transition flex items-center gap-2"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-xs flex-shrink-0">
                    {(lead.name || 'L').charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 truncate">{lead.name}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                      <span className="font-mono">{lead.whatsapp || lead.phone}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200">CRM</span>
                      <span className="text-slate-400">{lead.leadId}</span>
                    </div>
                  </div>
                  <MessageSquare size={14} className="text-indigo-500 flex-shrink-0" />
                </button>
              ))}
              {leadSearchResults.importedLeads.map((lead) => (
                <button
                  key={lead._id}
                  onClick={() => handleStartChatWithLead({ importedLeadId: lead._id, phone: lead.phoneNumber || lead.phone, name: lead.name })}
                  className="w-full text-left px-3 py-2 hover:bg-purple-50 transition flex items-center gap-2"
                >
                  <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center font-bold text-purple-700 text-xs flex-shrink-0">
                    {(lead.name || 'I').charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-slate-900 truncate">{lead.name}</div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                      <span className="font-mono">{lead.phoneNumber || lead.phone}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-bold border border-purple-200">Imported</span>
                    </div>
                  </div>
                  <MessageSquare size={14} className="text-indigo-500 flex-shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingConversations ? (
              <div className="py-16 text-center text-slate-400 space-y-2">
                <Loader2 size={24} className="animate-spin mx-auto text-indigo-500" />
                <p className="text-xs">Loading conversations...</p>
              </div>
            ) : visibleConversations.length === 0 ? (
              <div className="py-16 text-center text-slate-400 space-y-2 px-6">
                <MessageSquare size={36} className="mx-auto text-slate-300 stroke-[1.5]" />
                <p className="text-sm font-semibold text-slate-700">
                  {activeFilter === 'unread' ? 'No unread messages' : 'No conversations found'}
                </p>
                <p className="text-xs text-slate-400">
                  {activeFilter === 'unread'
                    ? 'All customer messages have been read.'
                    : searchQuery || activeFilter !== 'all'
                    ? 'No chats match the current search or filter criteria. Search for a lead name or phone above to start a new chat.'
                    : 'When customers reply to WhatsApp campaigns or message your business, their chats will appear here.'}
                </p>
              </div>
            ) : (
              visibleConversations.map((conv) => {
                const isSelected = activeConversation?._id === conv._id;
                const hasUnread = conv.unreadCount > 0;
                const isWindowOpen = conv.isWindowOpen;

                return (
                  <div
                    key={conv._id}
                    onClick={() => selectConversation(conv)}
                    className={`p-3 cursor-pointer transition flex items-start gap-3 hover:bg-slate-100/80 ${
                      isSelected ? 'bg-indigo-50/70 border-l-4 border-indigo-500' : 'bg-white'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center font-bold text-slate-700 text-sm shadow-xs uppercase">
                        {(conv.contactName || 'W').charAt(0)}
                      </div>
                      {/* Window Active Indicator Ring */}
                      {isWindowOpen && (
                        <span
                          className="absolute bottom-0 right-0 w-3 h-3 bg-indigo-500 border-2 border-white rounded-full"
                          title={`24h Window Active (${conv.windowRemainingFormatted || 'Active'})`}
                        />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {conv.contactName || 'WhatsApp Contact'}
                        </span>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">
                          {formatTime(conv.lastMessageAt)}
                        </span>
                      </div>

                      {/* Source & Phone Badges */}
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <span className="text-[10px] text-slate-500 font-mono">
                          +{conv.phoneNumber}
                        </span>

                        {conv.sourceType === 'crm_lead' && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                            CRM Lead
                          </span>
                        )}
                        {conv.sourceType === 'imported_lead' && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 font-semibold border border-purple-200">
                            Imported
                          </span>
                        )}
                        {conv.sourceType === 'direct_whatsapp' && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                            WhatsApp
                          </span>
                        )}

                        {conv.lastCampaignName && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 font-medium border border-amber-200 truncate max-w-[120px] inline-flex items-center gap-1">
                            <Megaphone size={9} className="text-amber-600 flex-shrink-0" />
                            <span className="truncate">{conv.lastCampaignName}</span>
                          </span>
                        )}
                      </div>

                      {/* Last Message Preview & Unread Badge */}
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-slate-600 truncate flex items-center gap-1">
                          {conv.lastMessageDirection === 'outgoing' ? (
                            <CheckCheck size={13} className="text-slate-400 flex-shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
                          )}
                          <span className={hasUnread ? 'font-semibold text-slate-900' : 'text-slate-500'}>
                            {conv.lastMessage || 'No messages yet'}
                          </span>
                        </p>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {hasUnread && (
                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Assigned Employee / 24h Window Subtext */}
                      <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                        <span className="truncate max-w-[150px]">
                          {conv.assignedEmployeeId?.name ? `Assigned: ${conv.assignedEmployeeId.name}` : 'Unassigned'}
                        </span>
                        <span className={`inline-flex items-center gap-1 font-medium ${isWindowOpen ? 'text-indigo-600' : 'text-slate-400'}`}>
                          {isWindowOpen ? (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                              <span>24h: {conv.windowRemainingFormatted}</span>
                            </>
                          ) : (
                            <>
                              <Clock size={10} className="text-slate-400" />
                              <span>24h Expired</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT PANEL: ACTIVE CHAT SCREEN ================= */}
        <div
          className={`${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          } flex-1 flex-col bg-[#F0F2F5] min-w-0 h-full relative`}
        >
          {activeConversation ? (
            <>
              {/* Chat Top Header */}
              <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setMobileShowChat(false)}
                    className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                  >
                    <ArrowLeft size={18} />
                  </button>

                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center font-bold text-white text-sm shadow-xs flex-shrink-0">
                    {(activeConversation.contactName || 'W').charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900 truncate">
                        {activeConversation.contactName || 'WhatsApp Contact'}
                      </h2>
                      <span className="text-xs text-slate-500 font-mono">
                        +{activeConversation.phoneNumber}
                      </span>
                    </div>

                    {/* Metadata tags */}
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 flex-wrap">
                      {activeConversation.crmLeadId && (
                        <Link
                          to={`/leads/${activeConversation.crmLeadId._id || activeConversation.crmLeadId.leadId}`}
                          className="text-blue-600 hover:underline flex items-center gap-1 font-medium"
                          title="Open CRM Lead details"
                        >
                          <ExternalLink size={11} />
                          Lead ID: {activeConversation.crmLeadId.leadId || 'CRM Lead'}
                        </Link>
                      )}

                      {activeConversation.lastCampaignName && (
                        <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 font-medium inline-flex items-center gap-1">
                          <Megaphone size={11} className="text-amber-600 flex-shrink-0" />
                          <span>Campaign: {activeConversation.lastCampaignName}</span>
                        </span>
                      )}

                      <span className="text-slate-500">
                        Assigned:{' '}
                        <strong className="text-slate-700">
                          {activeConversation.assignedEmployeeId?.name || 'Unassigned'}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Reassign Button (Managers / Admins only) */}
                  {isSalesHead && (
                    <button
                      onClick={() => {
                        setReassignTargetId(activeConversation.assignedEmployeeId?._id || '');
                        setShowReassignModal(true);
                      }}
                      className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition"
                      title="Reassign conversation to another sales employee"
                    >
                      <UserCheck size={14} className="text-slate-500" />
                      <span>Reassign</span>
                    </button>
                  )}

                  {/* Direct Call Link */}
                  <a
                    href={`tel:+${activeConversation.phoneNumber}`}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                    title="Call customer via phone"
                  >
                    <PhoneCall size={16} />
                  </a>

                  {/* Refresh Messages */}
                  <button
                    onClick={() => fetchMessages(activeConversation._id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                    title="Refresh conversation"
                  >
                    <RefreshCw size={16} className={loadingMessages ? 'animate-spin' : ''} />
                  </button>

                  {/* Customer Details & Notes Toggle */}
                  <button
                    onClick={() => setShowDetailsPanel((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
                      showDetailsPanel
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Toggle Customer Details & Internal Notes"
                  >
                    {showDetailsPanel ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
                    <span className="hidden sm:inline">Details</span>
                    {(activeConversation.notes?.length || 0) > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-white text-[10px]">
                        {activeConversation.notes.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* 24-Hour Customer Window Status Banner */}
              <div
                className={`px-4 py-2 text-xs flex items-center justify-between border-b ${
                  activeConversation.isWindowOpen
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <div className="flex items-center gap-2 font-medium">
                  {activeConversation.isWindowOpen ? (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse flex-shrink-0"></span>
                      <span>
                        <strong>24-Hour Window Open:</strong> You can send free-form text messages, images, and
                        documents. (Expires in {activeConversation.windowRemainingFormatted}).
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
                      <span>
                        <strong>24-Hour Customer Window Closed:</strong> WhatsApp policy requires sending an approved
                        template to re-engage with this customer.
                      </span>
                    </>
                  )}
                </div>

                {/* Quick Template Picker button */}
                <button
                  onClick={() => setShowTemplateModal(true)}
                  className={`text-[11px] px-2.5 py-1 rounded font-semibold transition flex items-center gap-1 ${
                    activeConversation.isWindowOpen
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-amber-600 text-white hover:bg-amber-700 shadow-xs'
                  }`}
                >
                  <Sparkles size={12} />
                  <span>Send Approved Template</span>
                </button>
              </div>

              {/* Chat Messages Feed Area */}
              <div
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"
              >
                {loadingMessages ? (
                  <div className="py-20 text-center text-slate-400 space-y-2">
                    <Loader2 size={24} className="animate-spin mx-auto text-indigo-500" />
                    <p className="text-xs">Loading message history...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 space-y-2">
                    <MessageSquare size={36} className="mx-auto text-slate-300 stroke-[1.5]" />
                    <p className="text-sm font-semibold text-slate-600">No messages in this chat yet</p>
                    <p className="text-xs text-slate-400">
                      Send a message below or wait for the customer to reply.
                    </p>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isOutgoing = msg.direction === 'outgoing';
                    const prevMsg = messages[index - 1];
                    const dateDivider = formatDateDivider(msg.timestamp);
                    const prevDateDivider = prevMsg ? formatDateDivider(prevMsg.timestamp) : null;
                    const showDateHeader = dateDivider && dateDivider !== prevDateDivider;

                    const mediaSrc = getMediaUrl(msg.mediaUrl, msg.mediaId);
                    const isImage = msg.messageType === 'image' || (!msg.messageType && mediaSrc && !msg.fileName?.endsWith('.pdf'));
                    const isDoc = msg.messageType === 'document' || msg.fileName?.endsWith('.pdf');
                    const isCampaignBroadcast = !!msg.campaignId || !!msg.campaignName;

                    return (
                      <React.Fragment key={msg._id || index}>
                        {/* Date Divider */}
                        {showDateHeader && (
                          <div className="flex justify-center my-3">
                            <span className="px-3 py-1 bg-white/90 border border-slate-200 text-slate-600 rounded-full text-[10px] font-bold shadow-2xs tracking-wider">
                              {dateDivider}
                            </span>
                          </div>
                        )}

                        {/* Message Bubble Container */}
                        <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[78%] md:max-w-[65%] rounded-2xl p-3 shadow-xs relative text-xs ${
                              isOutgoing
                                ? 'bg-[#DCF8C6] border border-[#C5E1A5] text-slate-900 rounded-br-xs'
                                : 'bg-white border border-slate-200 text-slate-900 rounded-bl-xs'
                            }`}
                          >
                            {/* Campaign Badge if sent via campaign broadcast */}
                            {isCampaignBroadcast && (
                              <div className="mb-1.5 pb-1 border-b border-indigo-300/60 flex items-center justify-between gap-2 text-[10px] font-semibold text-indigo-800">
                                <span className="inline-flex items-center gap-1">
                                  <Megaphone size={11} className="text-indigo-700 flex-shrink-0" />
                                  <span>Campaign: {msg.campaignName || 'Broadcast'}</span>
                                </span>
                                {msg.templateName && (
                                  <span className="bg-indigo-200/80 px-1.5 py-0.2 rounded font-mono text-[9px]">
                                    {msg.templateName}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Media Attachment Rendering */}
                            {isImage && mediaSrc && (
                              <div className="mb-2 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 max-w-[280px]">
                                <img
                                  src={mediaSrc}
                                  alt="WhatsApp Image"
                                  className="w-full h-auto max-h-[220px] object-cover cursor-pointer hover:opacity-95 transition"
                                  onClick={() => setPreviewMediaUrl(mediaSrc)}
                                />
                              </div>
                            )}

                            {isDoc && (
                              <div className="mb-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText size={20} className="text-red-500 flex-shrink-0" />
                                  <span className="font-semibold text-xs text-slate-800 truncate">
                                    {msg.fileName || 'Document.pdf'}
                                  </span>
                                </div>
                                {mediaSrc && (
                                  <a
                                    href={mediaSrc}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1 text-slate-600 hover:text-indigo-600"
                                    title="Download Document"
                                  >
                                    <Download size={15} />
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Text Message Content */}
                            <p className="whitespace-pre-wrap break-words leading-relaxed">
                              {msg.messageContent || msg.message}
                            </p>

                            {/* Message Footer: Timestamp, Sender, Delivery Status */}
                            <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] text-slate-500 select-none">
                              {isOutgoing && msg.sentByName && (
                                <span className="text-slate-600 italic">by {msg.sentByName} •</span>
                              )}
                              <span>{formatTime(msg.timestamp)}</span>

                              {isOutgoing && (
                                <span className="ml-0.5">
                                  {msg.status === 'read' ? (
                                    <CheckCheck size={14} className="text-[#34B7F1]" title="Read by customer" />
                                  ) : msg.status === 'delivered' ? (
                                    <CheckCheck size={14} className="text-slate-500" title="Delivered to customer" />
                                  ) : msg.status === 'failed' ? (
                                    <AlertCircle size={14} className="text-red-500" title={msg.errorMessage || 'Failed to deliver'} />
                                  ) : (
                                    <Check size={14} className="text-slate-400" title="Sent / Accepted by Meta" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Bottom Message Composer */}
              <div className="p-3 bg-white border-t border-slate-200">
                {/* 24-hr Closed Warning Banner if Window Expired */}
                {!activeConversation.isWindowOpen ? (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center space-y-2">
                    <p className="text-xs text-amber-800 font-medium">
                      <span className="inline-flex items-center justify-center gap-1.5 font-bold mb-1">
                        <AlertTriangle size={15} className="text-amber-600 flex-shrink-0" />
                        <span>Customer service 24-hour window has expired.</span>
                      </span>
                      <br />
                      Free-form text is locked by WhatsApp Business API policy. You must send an approved template to
                      re-engage.
                    </p>
                    <button
                      onClick={() => setShowTemplateModal(true)}
                      className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm inline-flex items-center gap-1.5 transition"
                    >
                      <Sparkles size={14} />
                      <span>Select Approved WhatsApp Template</span>
                    </button>
                  </div>
                ) : (
                  /* Active Composer */
                  <form onSubmit={handleSendMessage} className="space-y-2">
                    {/* Attachment Preview / Input bar */}
                    {showAttachmentInput && (
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 flex-1">
                          <select
                            value={attachmentType}
                            onChange={(e) => setAttachmentType(e.target.value)}
                            className="bg-white border border-slate-200 rounded px-2 py-1 font-medium text-slate-700"
                          >
                            <option value="image">Image URL</option>
                            <option value="document">Document (PDF) URL</option>
                          </select>
                          <input
                            type="text"
                            placeholder={attachmentType === 'document' ? 'https://example.com/invoice.pdf' : 'https://example.com/photo.jpg'}
                            value={attachmentUrl}
                            onChange={(e) => setAttachmentUrl(e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded px-2.5 py-1 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAttachmentInput(false);
                            setAttachmentUrl('');
                          }}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}

                    <div className="flex items-end gap-2">
                      {/* Attachment Toggle */}
                      <button
                        type="button"
                        onClick={() => setShowAttachmentInput(!showAttachmentInput)}
                        className={`p-2.5 rounded-xl border transition ${
                          showAttachmentInput
                            ? 'bg-indigo-100 border-indigo-300 text-indigo-800'
                            : 'border-slate-200 hover:bg-slate-100 text-slate-500'
                        }`}
                        title="Attach Image or Document"
                      >
                        <Paperclip size={18} />
                      </button>

                      {/* Template Selector Button */}
                      <button
                        type="button"
                        onClick={() => setShowTemplateModal(true)}
                        className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 transition"
                        title="Insert Approved Template"
                      >
                        <Sparkles size={18} />
                      </button>

                      {/* Text Input Area */}
                      <textarea
                        rows={1}
                        placeholder="Type a message (Press Enter to send, Shift+Enter for new line)..."
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        className="flex-1 max-h-32 min-h-[42px] py-2.5 px-3.5 bg-slate-100/80 rounded-xl border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none leading-relaxed"
                      />

                      {/* Send Button */}
                      <button
                        type="submit"
                        disabled={sendingMessage || (!textInput.trim() && !attachmentUrl)}
                        className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold transition shadow-xs flex-shrink-0"
                        title="Send Message"
                      >
                        {sendingMessage ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Send size={18} />
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          ) : initializingConv ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
              <Loader2 size={36} className="animate-spin text-indigo-600" />
              <h3 className="text-base font-bold text-slate-800">Opening WhatsApp Conversation...</h3>
              <p className="text-xs max-w-sm text-slate-500">
                Fetching lead details and synchronizing WhatsApp conversation channel.
              </p>
            </div>
          ) : (
            /* No Conversation Selected Placeholder */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 shadow-xs">
                <MessageSquare size={36} className="stroke-[1.5]" />
              </div>
              <h3 className="text-base font-bold text-slate-700">Select a Conversation</h3>
              <p className="text-xs max-w-sm text-slate-500 leading-relaxed">
                Choose a customer from the left panel to view their complete message history, campaign replies, and send
                official WhatsApp responses.
              </p>
            </div>
          )}
        </div>

        {/* ================= FAR RIGHT PANEL: CUSTOMER DETAILS & INTERNAL NOTES ================= */}
        {activeConversation && showDetailsPanel && (
          <div className="w-80 xl:w-[340px] flex-shrink-0 bg-white border-l border-slate-200 flex flex-col h-full overflow-hidden">
            <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <User size={16} className="text-indigo-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Customer & Lead Info
                </h3>
              </div>
              <button
                onClick={() => setShowDetailsPanel(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Contact Summary */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm flex-shrink-0">
                    {(activeConversation.contactName || 'W').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {activeConversation.contactName || 'WhatsApp Contact'}
                    </p>
                    <p className="text-xs font-mono text-slate-500">+{activeConversation.phoneNumber}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1 text-xs">
                  {(activeConversation.crmLeadId?.email || activeConversation.importedLeadId?.email) && (
                    <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Mail size={13} className="text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        {activeConversation.crmLeadId?.email || activeConversation.importedLeadId?.email}
                      </span>
                    </div>
                  )}
                  {(activeConversation.crmLeadId?.company || activeConversation.importedLeadId?.company) && (
                    <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Building2 size={13} className="text-slate-400 flex-shrink-0" />
                      <span className="truncate">
                        {activeConversation.crmLeadId?.company || activeConversation.importedLeadId?.company}
                      </span>
                    </div>
                  )}
                  {activeConversation.crmLeadId?.city && (
                    <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Info size={13} className="text-slate-400 flex-shrink-0" />
                      <span>City: {activeConversation.crmLeadId.city}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Linked CRM / Imported Lead Record */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  CRM & Campaign Context
                </p>

                {activeConversation.crmLeadId ? (
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-800">CRM Pipeline Lead</span>
                      <span className="px-2 py-0.5 bg-white text-blue-700 rounded border border-blue-200 text-[10px] font-mono">
                        {activeConversation.crmLeadId.leadId || 'CRM'}
                      </span>
                    </div>
                    {activeConversation.crmLeadId.status && (
                      <p className="text-slate-600">
                        Stage: <strong className="text-slate-800">{activeConversation.crmLeadId.status}</strong>
                      </p>
                    )}
                    {activeConversation.crmLeadId.requirement && (
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        Req: {activeConversation.crmLeadId.requirement}
                      </p>
                    )}
                    <Link
                      to={`/leads/${activeConversation.crmLeadId._id || activeConversation.crmLeadId.leadId}`}
                      className="inline-flex items-center gap-1 text-blue-700 hover:underline font-semibold pt-1"
                    >
                      <ExternalLink size={12} /> Open Full CRM Lead
                    </Link>
                  </div>
                ) : activeConversation.importedLeadId ? (
                  <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-purple-800">Imported Campaign Lead</span>
                      <span className="px-2 py-0.5 bg-white text-purple-700 rounded border border-purple-200 text-[10px] font-mono">
                        {activeConversation.importedLeadId.importBatchId || 'Imported'}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Status: <strong className="text-slate-800">{activeConversation.importedLeadId.status || 'Active'}</strong>
                    </p>
                    <p className="text-slate-600">
                      Marketing Opt-In:{' '}
                      <strong className={activeConversation.importedLeadId.whatsappOptIn !== false ? 'text-indigo-700' : 'text-rose-600'}>
                        {activeConversation.importedLeadId.whatsappOptIn !== false ? 'Subscribed' : 'Opted Out'}
                      </strong>
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    Direct / Inbound WhatsApp contact (not yet linked to CRM pipeline).
                  </div>
                )}

                {activeConversation.lastCampaignName && (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                    <Megaphone size={14} className="text-amber-600 flex-shrink-0" />
                    <span className="truncate">Last Campaign: <strong>{activeConversation.lastCampaignName}</strong></span>
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                  <span className="text-slate-500">Assigned Agent</span>
                  <span className="font-semibold text-slate-800">
                    {activeConversation.assignedEmployeeId?.name || 'Unassigned'}
                  </span>
                </div>

                {isSalesHead && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Mark +${activeConversation.phoneNumber} as Opted-Out / Unsubscribed from marketing campaigns?`)) return;
                      try {
                        await whatsappCampaignsAPI.addOptOut({
                          phoneNumber: activeConversation.phoneNumber,
                          contactName: activeConversation.contactName,
                          reason: 'Marked opted-out from WhatsApp Inbox',
                        });
                        alert('Contact added to WhatsApp Opt-Out suppression list.');
                      } catch (err) {
                        alert(err.response?.data?.message || 'Failed to mark opt-out');
                      }
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <Ban size={13} />
                    Mark Marketing Opt-Out
                  </button>
                )}
              </div>

              {/* Internal Team Notes */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <StickyNote size={12} className="text-amber-500" />
                    Internal Team Notes
                  </p>
                  <span className="text-[10px] text-slate-400">Private • Not sent to customer</span>
                </div>

                <form onSubmit={handleAddInternalNote} className="space-y-2">
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add internal follow-up note for team..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={savingNote || !noteInput.trim()}
                    className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5"
                  >
                    {savingNote ? <Loader2 size={13} className="animate-spin" /> : <StickyNote size={13} />}
                    {savingNote ? 'Saving Note...' : 'Save Internal Note'}
                  </button>
                </form>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {(activeConversation.notes || []).length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      No internal notes added yet.
                    </p>
                  ) : (
                    [...(activeConversation.notes || [])].reverse().map((n, idx) => (
                      <div key={n._id || idx} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-amber-800 font-semibold">
                          <span>{n.authorName || 'Team Member'}</span>
                          <span className="font-mono text-amber-700/80">
                            {n.createdAt ? new Date(n.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 whitespace-pre-wrap">{n.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= MODAL: SELECT APPROVED TEMPLATE ================= */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-indigo-600" />
                  Select Approved Meta WhatsApp Template
                </h3>
                <p className="text-xs text-slate-500">
                  Approved templates work both inside and outside the 24-hour customer service window.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setSelectedTemplate(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Template Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Choose Template ({templates.length} Approved)</label>
                <select
                  value={selectedTemplate?.name || ''}
                  onChange={(e) => {
                    const found = templates.find((t) => t.name === e.target.value);
                    setSelectedTemplate(found || null);
                    if (found) {
                      const vars = extractTemplateVariables(found);
                      const initialParams = {};
                      vars.forEach((v) => {
                        if (v.index === 1) {
                          initialParams['1'] = activeConversation?.contactName || 'Customer';
                        } else {
                          initialParams[v.key] = '';
                        }
                      });
                      setTemplateParams(initialParams);
                    } else {
                      setTemplateParams({});
                    }
                  }}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Select Template --</option>
                  {templates.map((tpl) => (
                    <option key={tpl._id || tpl.name} value={tpl.name}>
                      {tpl.displayName ? `${tpl.displayName} (${tpl.name})` : tpl.name} [{tpl.category || 'MARKETING'}]
                    </option>
                  ))}
                </select>
              </div>

              {/* Template Preview & Variable Inputs */}
              {selectedTemplate && (() => {
                const vars = extractTemplateVariables(selectedTemplate);
                return (
                  <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{selectedTemplate.displayName || selectedTemplate.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold uppercase">
                        {selectedTemplate.category || 'MARKETING'}
                      </span>
                    </div>

                    {/* Body Preview */}
                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {(() => {
                        let text = selectedTemplate.body || selectedTemplate.bodyText || '';
                        vars.forEach((v) => {
                          const val = templateParams[v.key] || '';
                          text = text.replace(new RegExp(`\\{\\{${v.index}\\}\\}`, 'g'), val ? `[${val}]` : `{{${v.index}}}`);
                        });
                        return text;
                      })()}
                    </div>

                    {/* Dynamic Variables Inputs */}
                    {vars.length === 0 ? (
                      <div className="p-2.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-medium flex items-center gap-2">
                        <Info size={14} className="text-indigo-700 flex-shrink-0" />
                        <span>This template has no dynamic parameters and can be sent directly.</span>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Template Parameters ({vars.length} required):
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {vars.map((v) => (
                            <div key={v.key} className="space-y-1">
                              <span className="text-[11px] text-slate-600 font-mono font-medium">{v.label}</span>
                              <input
                                type="text"
                                value={templateParams[v.key] ?? ''}
                                onChange={(e) => setTemplateParams({ ...templateParams, [v.key]: e.target.value })}
                                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                                placeholder={v.placeholder}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setSelectedTemplate(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/80 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                disabled={!selectedTemplate || sendingMessage}
                onClick={handleSendTemplate}
                className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition shadow-xs flex items-center gap-1.5"
              >
                {sendingMessage ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                <span>Dispatch Template Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: REASSIGN CONVERSATION ================= */}
      {showReassignModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserCheck size={18} className="text-indigo-600" />
                Reassign Conversation
              </h3>
              <button onClick={() => setShowReassignModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select the sales employee who should handle this customer's WhatsApp conversation.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Assign To:</label>
              <select
                value={reassignTargetId}
                onChange={(e) => setReassignTargetId(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- Choose Employee --</option>
                {salesEmployees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowReassignModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                disabled={!reassignTargetId || reassigning}
                onClick={handleReassignConversation}
                className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg transition"
              >
                {reassigning ? 'Assigning...' : 'Confirm Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: IMAGE LIGHTBOX PREVIEW ================= */}
      {previewMediaUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewMediaUrl(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img
              src={previewMediaUrl}
              alt="Preview"
              className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
            />
            <button
              onClick={() => setPreviewMediaUrl(null)}
              className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-full transition"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
