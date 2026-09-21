import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Copy,
  Trash2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Filter,
  CheckCircle2,
  Users,
  Globe,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Image as ImageIcon,
  Paperclip,
  X,
  FileText,
  ExternalLink,
  Tag,
} from 'lucide-react';
import { metaAPI } from '../../api';

const LEAD_STATUSES = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'new', label: 'New Lead' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'requirement', label: 'Requirement' },
  { value: 'quotation', label: 'Quotation' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

// Helper to clean lead name and remove leading ~ or - symbols
const getCleanName = (c) => {
  if (!c) return 'Lead';
  const rawName = c.name || c.rawName || '';
  let name = rawName.replace(/^[~\s\-_]+/, '').trim();
  if (!name || name === '-' || name === '--' || name === 'null' || name === 'undefined' || name === 'test') {
    const ph = c.whatsapp || c.phone;
    return ph ? `Lead (${ph})` : (c.leadId || 'Lead');
  }
  return name;
};

const isImageLink = (str) => {
  if (!str || typeof str !== 'string') return false;
  const s = str.trim().toLowerCase();
  return (
    s.startsWith('data:image/') ||
    /\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i.test(s) ||
    (s.startsWith('http') && (s.includes('/images/') || s.includes('/img/') || s.includes('/uploads/')))
  );
};

const getMediaSrc = (m) => {
  if (!m) return null;
  if (m.mediaUrl) {
    if (m.mediaUrl.startsWith('http://') || m.mediaUrl.startsWith('https://') || m.mediaUrl.startsWith('data:')) {
      return m.mediaUrl;
    }
    const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'; // 'https://hiveriftdesk.online/hiveriftCRM-backend/api/v1'
    const baseUrl = envUrl.replace(/\/api\/v1\/?$/, '');
    return `${baseUrl}${m.mediaUrl.startsWith('/') ? '' : '/'}${m.mediaUrl}`;
  }
  if (m.mediaId) {
    const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'; // 'https://hiveriftdesk.online/hiveriftCRM-backend/api/v1'
    const baseUrl = envUrl.replace(/\/api\/v1\/?$/, '');
    return `${baseUrl}/api/v1/meta/whatsapp/media/${m.mediaId}`;
  }
  const rawMsg = m.message || '';
  const isExplicitImage = m.mediaType === 'image' || rawMsg === '[IMAGE]' || rawMsg === '[📷 Image]' || rawMsg === '[Image]';
  if (isExplicitImage) {
    const fallbackId = m.whatsappMessageId || m._id;
    if (fallbackId) {
      const envUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'; // 'https://hiveriftdesk.online/hiveriftCRM-backend/api/v1'
      const baseUrl = envUrl.replace(/\/api\/v1\/?$/, '');
      return `${baseUrl}/api/v1/meta/whatsapp/media/${fallbackId}`;
    }
  }
  if (isImageLink(m.message)) {
    return m.message.trim();
  }
  return null;
};

// Helper to extract proper avatar initial letter (ignoring symbols)
const getLeadInitial = (c) => {
  const cleanName = getCleanName(c);
  if (!cleanName) return 'L';
  const stripped = cleanName.replace(/^[^\p{L}\p{N}]+/u, '');
  if (!stripped) return 'L';
  const firstChar = Array.from(stripped)[0];
  return firstChar ? firstChar.toUpperCase() : 'L';
};

// Helper to identify clean real leads (exclude dummy '-' names and fake phone numbers)
const isRealLead = (c) => {
  if (!c) return false;
  const rawName = (c.rawName || c.name || '').trim();
  const phone = (c.whatsapp || c.phone || '').trim().replace(/\D/g, '');
  if (rawName === '-' || rawName === '--' || rawName === 'test') return false;
  if (!phone || phone.length < 10 || phone === '0000000000' || phone === '1234567890') return false;
  return true;
};

// Helper to clean requirement text and strip raw code tags like [MODE:...], ~, -
const cleanRequirementDisplay = (reqText) => {
  if (!reqText) return '';
  let cleaned = String(reqText)
    .replace(/\[MODE:(online|offline|call)\]/gi, '')
    .replace(/^[~\s\-_:]+/, '')
    .trim();

  if (!cleaned || cleaned === '-' || cleaned === '--' || cleaned === 'null' || cleaned === 'undefined') {
    return '';
  }
  return cleaned;
};

// Helper to format WhatsApp-style date separators (TODAY, YESTERDAY, 17 SEP 2026)
const formatDateDivider = (dateString) => {
  if (!dateString) return null;
  const msgDate = new Date(dateString);
  if (isNaN(msgDate.getTime())) return null;

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isToday =
    msgDate.getDate() === today.getDate() &&
    msgDate.getMonth() === today.getMonth() &&
    msgDate.getFullYear() === today.getFullYear();

  const isYesterday =
    msgDate.getDate() === yesterday.getDate() &&
    msgDate.getMonth() === yesterday.getMonth() &&
    msgDate.getFullYear() === yesterday.getFullYear();

  if (isToday) return 'TODAY';
  if (isYesterday) return 'YESTERDAY';

  return msgDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).toUpperCase();
};

export default function WhatsAppInboxPage() {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase().trim();
  const isAdmin = ['admin', 'superadmin', 'super_admin', 'management'].includes(userRole);

  const [searchParams] = useSearchParams();
  const urlLeadParam = searchParams.get('leadId') || searchParams.get('id') || searchParams.get('phone');

  const [conversations, setConversations] = useState([]);
  const [activeLead, setActiveLead] = useState(null);
  const activeLeadRef = useRef(activeLead);

  // Read Timestamps State (persisted in localStorage to track unread messages)
  const [readTimestamps, setReadTimestamps] = useState(() => {
    try {
      const stored = localStorage.getItem('whatsapp_read_timestamps');
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      return {};
    }
  });
  const readTimestampsRef = useRef(readTimestamps);
  const prevUnreadTotalRef = useRef(0);

  useEffect(() => {
    readTimestampsRef.current = readTimestamps;
  }, [readTimestamps]);

  const markLeadAsRead = (leadKey) => {
    if (!leadKey) return;
    const now = Date.now();
    setReadTimestamps((prev) => {
      const updated = { ...prev, [leadKey]: now };
      try {
        localStorage.setItem('whatsapp_read_timestamps', JSON.stringify(updated));
      } catch (e) {
        // Fallback
      }
      return updated;
    });
  };

  const getUnreadCount = (c) => {
    if (!c || !c.messages || c.messages.length === 0) return 0;
    const leadKey = c.leadId || c._id;
    const isCurrentlyActive = activeLeadRef.current && (activeLeadRef.current._id === c._id || activeLeadRef.current.leadId === c.leadId);
    if (isCurrentlyActive) return 0;

    const lastRead = readTimestampsRef.current[leadKey] || 0;
    const unreadMsgs = c.messages.filter((m) => {
      const isIncoming = m.direction === 'incoming' || m.senderType === 'customer';
      if (!isIncoming) return false;
      const mTime = new Date(m.createdAt || 0).getTime();
      return mTime > lastRead;
    });

    return unreadMsgs.length;
  };

  const playNotificationChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {
      // AudioContext policy bypass
    }
  };

  useEffect(() => {
    activeLeadRef.current = activeLead;
    if (activeLead) {
      markLeadAsRead(activeLead.leadId || activeLead._id);
    }
  }, [activeLead?._id, activeLead?.leadId]);

  useEffect(() => {
    const totalUnread = conversations.reduce((acc, c) => acc + getUnreadCount(c), 0);
    if (totalUnread > 0) {
      document.title = `(${totalUnread}) HiveRift CRM - WhatsApp Inbox`;
    } else {
      document.title = `HiveRift CRM - WhatsApp Inbox`;
    }
  }, [conversations, readTimestamps, activeLead?._id]);

  const selectLead = (c) => {
    if (!c) return;
    setActiveLead(c);
    activeLeadRef.current = c;
    const key = c.leadId || c._id;
    markLeadAsRead(key);
    if (c.leadId) {
      try {
        const newUrl = `${window.location.pathname}?leadId=${encodeURIComponent(c.leadId)}`;
        window.history.replaceState(null, '', newUrl);
      } catch (e) {
        // Fallback
      }
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null); // { url, name, type: 'image' | 'document', size }
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [previewImage, setPreviewImage] = useState(null); // Lightbox preview image URL
  const [showCallModal, setShowCallModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    type: null,
    targetMsg: null,
    title: '',
    description: '',
  });

  // Filters State ('ALL' is default tab)
  const [activeTabFilter, setActiveTabFilter] = useState('ALL'); // 'ALL' | 'REAL' | 'MESSAGES' | 'NEW' | 'WHATSAPP'
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Reset page to 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTabFilter, selectedStatusFilter]);

  const chatContainerRef = useRef(null);
  const activeCardRef = useRef(null);
  const fileInputRef = useRef(null);

  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const [newInThreadUnreadCount, setNewInThreadUnreadCount] = useState(0);
  const isNearBottomRef = useRef(true);
  const prevMsgCountRef = useRef(0);
  const prevActiveLeadIdRef = useRef(null);

  const handleChatScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    const isNear = distanceFromBottom < 120;
    isNearBottomRef.current = isNear;

    if (isNear) {
      setShowScrollBottomBtn(false);
      setNewInThreadUnreadCount(0);
    } else {
      setShowScrollBottomBtn(true);
    }
  };

  const compressImageFile = (file, maxWidth = 1600, maxHeight = 1600, quality = 0.85) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > maxWidth || height > maxHeight) {
            if (width > height) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(e.target?.result || '');
        img.src = e.target?.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');

    if (!isImg && !isPdf) {
      setErrorMsg('Please select a valid image file (.png, .jpg, .jpeg, .webp) or PDF document (.pdf)');
      return;
    }

    try {
      if (isImg) {
        const compressedDataUrl = await compressImageFile(file);
        if (compressedDataUrl) {
          setSelectedFile({
            url: compressedDataUrl,
            name: file.name,
            type: 'image',
            size: file.size,
          });
          setSelectedImageUrl(compressedDataUrl);
          setShowImageInput(true);
        }
      } else if (isPdf) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const dataUrl = event.target?.result || '';
          setSelectedFile({
            url: dataUrl,
            name: file.name,
            type: 'document',
            size: file.size,
          });
          setSelectedImageUrl('');
          setShowImageInput(true);
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error('File selection error:', err);
    }
  };

  const fetchConversations = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);
      const res = await metaAPI.getWhatsAppConversations();
      const list = res.data?.data || res.data || [];

      // Process list with sanitized clean names
      const processedList = list.map((c) => ({
        ...c,
        displayName: getCleanName(c),
        initial: getLeadInitial(c),
      }));

      setConversations(processedList);

      if (processedList.length > 0) {
        // Priority 1: Keep currently selected lead if activeLead exists
        const currentActive = activeLeadRef.current;
        if (currentActive) {
          const matched = processedList.find(
            (c) => c._id === currentActive._id || c.leadId === currentActive.leadId
          );
          if (matched) {
            const oldMsgCount = currentActive.messages?.length || 0;
            const newMsgCount = matched.messages?.length || 0;
            const oldLastId = currentActive.messages?.[oldMsgCount - 1]?._id || currentActive.messages?.[oldMsgCount - 1]?.whatsappMessageId;
            const newLastId = matched.messages?.[newMsgCount - 1]?._id || matched.messages?.[newMsgCount - 1]?.whatsappMessageId;

            if (oldMsgCount !== newMsgCount || oldLastId !== newLastId || showLoader) {
              setActiveLead(matched);
            }
            return;
          }
        }

        // Priority 2: Initial URL lead parameter match
        if (urlLeadParam) {
          const target = urlLeadParam.toLowerCase().trim();
          const matched = processedList.find((c) => {
            const lId = (c.leadId || '').toLowerCase();
            const objId = (c._id || '').toLowerCase();
            const ph = (c.phone || c.whatsapp || '').toLowerCase();
            return lId === target || objId === target || ph.includes(target) || target.includes(ph);
          });
          if (matched) {
            selectLead(matched);
            return;
          }
        }

        // Priority 3: Fallback to first lead
        selectLead(processedList[0]);
      }
    } catch (err) {
      console.warn('Failed to load WhatsApp conversations:', err);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch with loader
    fetchConversations(true);

    // Fast 2-second silent background poll for instant real-time messages
    const timer = setInterval(() => {
      fetchConversations(false);
    }, 2000);

    // Instant refresh when user returns to or focuses the browser tab
    const handleFocus = () => {
      fetchConversations(false);
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, []);

  const scrollToBottom = (smooth = true) => {
    if (chatContainerRef.current) {
      if (smooth) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      } else {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }
      isNearBottomRef.current = true;
      setShowScrollBottomBtn(false);
      setNewInThreadUnreadCount(0);
    }
  };

  useEffect(() => {
    if (!chatContainerRef.current || !activeLead) return;

    const currentLeadId = activeLead.leadId || activeLead._id;
    const currentMsgCount = activeLead.messages?.length || 0;
    const lastMsg = activeLead.messages?.[currentMsgCount - 1];
    const isOutgoing = lastMsg?.direction === 'outgoing' || lastMsg?.senderType === 'agent';

    if (prevActiveLeadIdRef.current !== currentLeadId) {
      prevActiveLeadIdRef.current = currentLeadId;
      prevMsgCountRef.current = currentMsgCount;
      isNearBottomRef.current = true;
      setShowScrollBottomBtn(false);
      setNewInThreadUnreadCount(0);
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
      }, 50);
      return;
    }

    if (currentMsgCount > prevMsgCountRef.current) {
      const diff = currentMsgCount - prevMsgCountRef.current;
      prevMsgCountRef.current = currentMsgCount;

      if (isNearBottomRef.current || isOutgoing) {
        setTimeout(() => {
          if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
          }
        }, 50);
        setShowScrollBottomBtn(false);
        setNewInThreadUnreadCount(0);
      } else {
        setNewInThreadUnreadCount((prev) => prev + diff);
        setShowScrollBottomBtn(true);
      }
    } else {
      prevMsgCountRef.current = currentMsgCount;
    }
  }, [activeLead?.messages, activeLead?._id, activeLead?.leadId]);

  // Smooth auto-scroll sidebar list to active selected lead card
  useEffect(() => {
    if (activeCardRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLead?._id, activeLead?.leadId]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const textToSend = messageText.trim();
    const mediaUrlToSend = selectedFile?.url || selectedImageUrl.trim() || (isImageLink(textToSend) ? textToSend : '');
    const isDoc = selectedFile?.type === 'document' || mediaUrlToSend.includes('application/pdf') || mediaUrlToSend.endsWith('.pdf');
    const mediaTypeToSend = isDoc ? 'document' : (selectedFile?.type || (!!mediaUrlToSend ? 'image' : undefined));
    const fileNameToSend = selectedFile?.name || (isDoc ? 'Document.pdf' : undefined);
    const isMedia = !!mediaUrlToSend;

    if ((!textToSend && !mediaUrlToSend) || !activeLead || sending) return;

    const phone = activeLead.whatsapp || activeLead.phone;
    if (!phone) {
      setErrorMsg('This lead has no valid WhatsApp phone number.');
      return;
    }

    setMessageText('');
    setSelectedImageUrl('');
    setSelectedFile(null);
    setShowImageInput(false);
    setSending(true);
    setErrorMsg(null);

    // Optimistic message creation
    const tempMsg = {
      _id: `temp_${Date.now()}`,
      direction: 'outgoing',
      senderType: 'agent',
      message: textToSend || (isDoc ? `[📄 ${fileNameToSend || 'Document.pdf'}]` : '[📷 Image]'),
      mediaUrl: mediaUrlToSend || undefined,
      mediaType: mediaTypeToSend,
      fileName: fileNameToSend,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };

    setActiveLead((prev) => ({
      ...prev,
      messages: [...(prev?.messages || []), tempMsg],
    }));

    try {
      const res = await metaAPI.sendWhatsAppMessage({
        phone,
        message: textToSend || (isDoc ? `[📄 ${fileNameToSend || 'Document.pdf'}]` : '[📷 Image]'),
        mediaUrl: mediaUrlToSend || undefined,
        mediaType: mediaTypeToSend,
        fileName: fileNameToSend,
        leadId: activeLead.leadId || activeLead._id,
      });

      if (res.data?.success) {
        fetchConversations();
      } else {
        setErrorMsg(res.data?.message || 'Failed to deliver message via WhatsApp Cloud API');
        setActiveLead((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m._id === tempMsg._id ? { ...m, status: 'failed' } : m
          ),
        }));
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Send request failed');
      setActiveLead((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m._id === tempMsg._id ? { ...m, status: 'failed' } : m
        ),
      }));
    } finally {
      setSending(false);
    }
  };

  // Prompt custom delete modal for single message
  const handleDeleteSingleMessage = (msgToDelete) => {
    if (!activeLead || !msgToDelete) return;
    setDeleteModal({
      isOpen: true,
      type: 'single',
      targetMsg: msgToDelete,
      title: 'Delete Message?',
      description: 'Are you sure you want to delete this message? It will be removed permanently.',
    });
  };

  // Prompt custom delete modal for clear conversation
  const handleClearConversation = () => {
    if (!activeLead) return;
    setDeleteModal({
      isOpen: true,
      type: 'clear',
      targetMsg: null,
      title: 'Clear Entire Chat?',
      description: `Are you sure you want to clear all messages for ${activeLead.displayName || getCleanName(activeLead)}?`,
    });
  };

  // Confirm delete handler from custom popup modal
  const handleConfirmDelete = async () => {
    const { type, targetMsg } = deleteModal;
    setDeleteModal((prev) => ({ ...prev, isOpen: false }));

    if (type === 'single' && targetMsg) {
      const msgId = targetMsg._id || targetMsg.whatsappMessageId;
      if (!msgId) return;

      // Optimistic UI update
      setActiveLead((prev) => ({
        ...prev,
        messages: (prev?.messages || []).filter((m) => (m._id || m.whatsappMessageId) !== msgId),
      }));

      try {
        const leadIdentifier = activeLead.leadId || activeLead._id;
        await metaAPI.deleteMessage(leadIdentifier, msgId);
        fetchConversations();
      } catch (err) {
        setErrorMsg('Failed to delete message');
        fetchConversations();
      }
    } else if (type === 'clear') {
      // Optimistic UI update
      setActiveLead((prev) => ({
        ...prev,
        messages: [],
      }));

      try {
        const leadIdentifier = activeLead.leadId || activeLead._id;
        await metaAPI.clearConversation(leadIdentifier);
        fetchConversations();
      } catch (err) {
        setErrorMsg('Failed to clear conversation');
        fetchConversations();
      }
    }
  };

  // Filtered Conversations Computation
  const filteredConversations = conversations.filter((c) => {
    // 1. Search Query Filter
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const name = (c.displayName || c.name || '').toLowerCase();
      const rawName = (c.rawName || '').toLowerCase();
      const phone = (c.phone || c.whatsapp || '').toLowerCase();
      const leadId = (c.leadId || '').toLowerCase();
      const req = (c.requirement || '').toLowerCase();
      if (!name.includes(q) && !rawName.includes(q) && !phone.includes(q) && !leadId.includes(q) && !req.includes(q)) {
        return false;
      }
    }

    // 2. Status Filter
    if (selectedStatusFilter !== 'ALL') {
      if ((c.status || '').toLowerCase() !== selectedStatusFilter.toLowerCase()) return false;
    }

    // 3. Quick Tab Filter
    if (activeTabFilter === 'REAL') {
      if (!isRealLead(c)) return false;
    } else if (activeTabFilter === 'MESSAGES') {
      if (!c.messages || c.messages.length === 0) return false;
    } else if (activeTabFilter === 'NEW') {
      if ((c.status || '').toLowerCase() !== 'new') return false;
    } else if (activeTabFilter === 'WHATSAPP') {
      const src = (c.source || '').toLowerCase();
      if (src !== 'whatsapp' && src !== 'meta') return false;
    }

    return true;
  });

  // Pagination Calculations
  const totalPages = Math.max(1, Math.ceil(filteredConversations.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedConversations = filteredConversations.slice(startIndex, startIndex + itemsPerPage);

  // Auto-switch page if activeLead is selected and located on a different page
  useEffect(() => {
    if (activeLead && filteredConversations.length > 0) {
      const idx = filteredConversations.findIndex(
        (c) => c._id === activeLead._id || c.leadId === activeLead.leadId
      );
      if (idx !== -1) {
        const requiredPage = Math.floor(idx / itemsPerPage) + 1;
        if (currentPage !== requiredPage) {
          setCurrentPage(requiredPage);
        }
      }
    }
  }, [activeLead?._id, activeLead?.leadId]);

  return (
    <div className="h-[calc(100vh-5.25rem)] flex flex-col space-y-3 font-sans bg-slate-50/60 p-2 md:p-3 rounded-2xl overflow-hidden">
      {/* Page Header - Rich Emerald Gradient Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gradient-to-r from-[#0B4D3C] via-[#0D5B48] to-[#083A2D] p-3.5 md:p-4 rounded-2xl shadow-md border border-emerald-800/40 text-white shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-emerald-300 border border-white/20 shadow-inner shrink-0">
            <MessageSquare className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base md:text-lg font-extrabold tracking-tight text-white">
                WhatsApp Live Inbox
              </h1>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 self-end sm:self-auto">
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 text-xs text-emerald-100 font-semibold">
            <Users className="w-3.5 h-3.5 text-emerald-200" />
            <span>{conversations.length} {isAdmin ? 'Total System Leads' : 'My Assigned Leads'}</span>
          </div>

          <button
            onClick={() => fetchConversations(true)}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white text-xs font-bold border border-white/25 shadow-xs flex items-center space-x-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Chat Layout Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 border border-slate-200/80 rounded-2xl bg-white shadow-xs overflow-hidden min-h-0">
        {/* Left Column: Conversations List & Filters (4 Cols) */}
        <div className="lg:col-span-4 border-r border-slate-200/80 flex flex-col h-full overflow-hidden bg-slate-50/40">
          {/* Filter Bar Header */}
          <div className="p-3 border-b border-slate-200/80 bg-white space-y-2.5 shrink-0">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, phone, or Lead ID..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B4D3C] focus:ring-1 focus:ring-[#0B4D3C]/20 transition-all"
              />
            </div>

            {/* Quick Filter Tabs */}
            <div className="flex items-center justify-between gap-1 overflow-x-auto pb-1 text-[11px] font-semibold scrollbar-none">
              {[
                { id: 'ALL', label: isAdmin ? `All (${conversations.length})` : `My Leads (${conversations.length})`, Icon: Users },
                { id: 'REAL', label: 'Real', Icon: ShieldCheck },
                { id: 'MESSAGES', label: `Chat (${conversations.filter((c) => c.messages?.length > 0).length})`, Icon: MessageSquare },
                { id: 'NEW', label: `New (${conversations.filter((c) => (c.status || '').toLowerCase() === 'new').length})`, Icon: Sparkles },
                { id: 'WHATSAPP', label: 'Meta', Icon: Globe },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTabFilter(id)}
                  className={`px-2.5 py-1 rounded-lg border transition-all whitespace-nowrap cursor-pointer flex items-center space-x-1.5 ${activeTabFilter === id
                      ? 'bg-[#0B4D3C] text-white border-[#0B4D3C] shadow-xs font-bold'
                      : 'bg-slate-100 text-slate-600 border-slate-200/80 hover:bg-slate-200/60 font-medium'
                    }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Status Dropdown Filter & Active Count Pill */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-1.5 flex-1 min-w-0">
                <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-semibold border border-slate-200/80 focus:outline-none focus:border-[#0B4D3C]"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0B4D3C] text-[10px] font-bold border border-emerald-200/80 whitespace-nowrap shrink-0">
                {filteredConversations.length} Leads
              </span>
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 min-h-0">
            {loading && conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-medium space-y-2">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#0B4D3C]" />
                <span>Loading WhatsApp Inbox...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-medium space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-400" />
                <span>No matching leads found for active filters.</span>
              </div>
            ) : (
              paginatedConversations.map((c) => {
                const isActive = activeLead?._id === c._id || activeLead?.leadId === c.leadId;
                const unreadCount = getUnreadCount(c);
                const lastMsg = c.messages?.[c.messages.length - 1];
                const cleanName = c.displayName || getCleanName(c);
                const initial = c.initial || getLeadInitial(c);
                const cleanReq = cleanRequirementDisplay(c.requirement);

                return (
                  <div
                    key={c._id}
                    ref={isActive ? activeCardRef : null}
                    onClick={() => selectLead(c)}
                    className={`p-3 md:p-3.5 cursor-pointer transition-all flex items-start space-x-3 ${
                      isActive
                        ? 'bg-[#0B4D3C] text-white shadow-md border-l-4 border-emerald-300 rounded-xl my-1 mx-1'
                        : unreadCount > 0
                        ? 'bg-emerald-50/70 hover:bg-emerald-100/60 border-b border-emerald-100'
                        : 'hover:bg-slate-100/80 border-b border-slate-100'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full font-black text-xs flex items-center justify-center shrink-0 shadow-xs uppercase ${
                        isActive ? 'bg-white text-[#0B4D3C]' : 'bg-[#0B4D3C] text-white'
                      }`}
                    >
                      {initial}
                    </div>

                    <div className="flex-1 min-w-0">
                      {/* Row 1: Name & Time */}
                      <div className="flex items-center justify-between mb-0.5">
                        <span className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                          {cleanName}
                        </span>
                        <span className={`text-[10px] font-bold ${
                          isActive
                            ? 'text-emerald-200'
                            : unreadCount > 0
                            ? 'text-emerald-600 font-extrabold'
                            : 'text-slate-500'
                        }`}>
                          {lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>

                      {/* Row 2: Phone & Lead ID */}
                      <div className="flex items-center justify-between">
                        <span className={`text-[11px] font-semibold truncate ${isActive ? 'text-emerald-100' : 'text-slate-600'}`}>
                          {c.phone || c.whatsapp}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            isActive
                              ? 'bg-emerald-800/90 text-emerald-100 border-emerald-600/60'
                              : 'bg-slate-100 text-slate-700 border-slate-200/80'
                          }`}
                        >
                          {c.leadId}
                        </span>
                      </div>

                      {/* Row 3: Last Message Preview & Clean WhatsApp Green Circle Badge */}
                      <div className="flex items-center justify-between mt-1">
                        <p className={`text-[11px] truncate flex-1 min-w-0 pr-2 ${
                          isActive
                            ? 'text-emerald-100 font-medium'
                            : unreadCount > 0
                            ? 'text-slate-900 font-bold'
                            : 'text-slate-600 font-medium'
                        }`}>
                          {lastMsg ? (
                            <>
                              {lastMsg.direction === 'outgoing' ? 'You: ' : ''}
                              {lastMsg.mediaType === 'image' || isImageLink(lastMsg.message) || lastMsg.message === '[IMAGE]' || lastMsg.message === '[📷 Image]' ? 'Photo Attachment' : lastMsg.message}
                            </>
                          ) : cleanReq ? (
                            cleanReq
                          ) : (
                            <span className="italic opacity-75">No messages yet</span>
                          )}
                        </p>

                        {/* WhatsApp-Style Circular Unread Badge */}
                        {unreadCount > 0 && !isActive && (
                          <div
                            className="w-5 h-5 rounded-full bg-[#25D366] text-white font-black text-[10px] flex items-center justify-center shrink-0 shadow-xs ring-2 ring-emerald-300/40"
                            title={`${unreadCount} unread message(s)`}
                          >
                            {unreadCount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Sidebar Pagination Footer */}
          {filteredConversations.length > 0 && (
            <div className="p-2.5 px-3 border-t border-slate-200/90 bg-white shrink-0 flex items-center justify-between gap-2 shadow-xs">
              {/* Left: Lead Range Counter */}
              <div className="flex items-center space-x-1 text-[11px] text-slate-600 font-medium truncate">
                <span className="font-bold text-slate-900">
                  {startIndex + 1}–{Math.min(startIndex + itemsPerPage, filteredConversations.length)}
                </span>
                <span>of</span>
                <span className="font-extrabold text-[#0B4D3C]">{filteredConversations.length}</span>
                <span className="hidden sm:inline text-slate-400">Leads</span>
              </div>

              {/* Right: Controls (Navigation Buttons & Page Badge) */}
              <div className="flex items-center space-x-1.5 shrink-0">
                {/* Per Page Select Dropdown (without '/ pg' text) */}
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 text-[11px] font-bold border border-slate-200/80 focus:outline-none focus:border-[#0B4D3C] cursor-pointer transition-all"
                  title="Leads per page"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>

                {/* Prev Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="p-1.5 rounded-lg border border-slate-200/80 bg-slate-50 hover:bg-[#0B4D3C] hover:text-white hover:border-[#0B4D3C] disabled:opacity-30 disabled:hover:bg-slate-50 disabled:hover:text-slate-700 disabled:hover:border-slate-200/80 text-slate-700 transition-all cursor-pointer shadow-2xs"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {/* Page Badge */}
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#0B4D3C] font-extrabold text-[11px] border border-emerald-200/80 whitespace-nowrap shadow-2xs">
                  {currentPage} / {totalPages}
                </span>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="p-1.5 rounded-lg border border-slate-200/80 bg-slate-50 hover:bg-[#0B4D3C] hover:text-white hover:border-[#0B4D3C] disabled:opacity-30 disabled:hover:bg-slate-50 disabled:hover:text-slate-700 disabled:hover:border-slate-200/80 text-slate-700 transition-all cursor-pointer shadow-2xs"
                  title="Next Page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Chat Thread & Composer (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col h-full overflow-hidden bg-slate-50/30">
          {activeLead ? (
            <>
              {/* Active Conversation Header */}
              <div className="p-3.5 px-4 bg-white border-b border-slate-200/90 flex items-center justify-between shadow-2xs shrink-0 z-10">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B4D3C] via-[#0D5B48] to-[#083A2D] text-white font-black text-sm flex items-center justify-center shadow-xs uppercase ring-2 ring-emerald-500/20">
                      {activeLead.initial || getLeadInitial(activeLead)}
                    </div>
                    <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5 shadow-2xs"></span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <h2 className="text-sm md:text-base font-extrabold text-slate-900 tracking-tight truncate">
                        {activeLead.displayName || getCleanName(activeLead)}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-[#0B4D3C] text-[10px] font-extrabold border border-emerald-200/80 shadow-2xs shrink-0">
                        {activeLead.leadId}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <p
                        onClick={() => {
                          const rawPhone = (activeLead.whatsapp || activeLead.phone || '').replace(/\D/g, '');
                          navigator.clipboard.writeText(rawPhone);
                          setCopySuccess(true);
                          setTimeout(() => setCopySuccess(false), 2000);
                        }}
                        className="text-[11px] text-slate-500 hover:text-emerald-700 flex items-center space-x-1 font-semibold cursor-pointer transition-colors"
                        title="Click to Copy Phone Number"
                      >
                        <Phone className="w-3 h-3 text-[#0B4D3C]" />
                        <span>{activeLead.whatsapp || activeLead.phone}</span>
                        <Copy className="w-3 h-3 text-slate-400 hover:text-slate-600 ml-0.5" />
                      </p>
                      {activeLead.assignedTo && (
                        <>
                          <span className="text-slate-300 text-xs hidden sm:inline">•</span>
                          <span className="text-[11px] text-slate-500 hidden sm:flex items-center space-x-1 font-medium">
                            <User className="w-3 h-3 text-slate-400" />
                            <span>Assigned: <strong className="text-slate-700 font-bold">{activeLead.assignedTo.name || activeLead.assignedTo.email}</strong></span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs shrink-0">
                  {/* Call Lead Button */}
                  <button
                    type="button"
                    onClick={() => setShowCallModal(true)}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B4D3C] hover:bg-[#083A2D] text-white text-xs font-bold shadow-xs hover:shadow-emerald-900/20 transition-all duration-150 active:scale-95 cursor-pointer border border-emerald-700/50"
                    title={`Call Lead ${activeLead.displayName || activeLead.name} (${activeLead.whatsapp || activeLead.phone})`}
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
                    <span>Call Lead</span>
                  </button>

                  {/* Clear Chat Button */}
                  {activeLead.messages && activeLead.messages.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearConversation}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100/90 text-rose-700 border border-rose-200/90 text-xs font-bold shadow-2xs transition-all duration-150 active:scale-95 cursor-pointer"
                      title="Clear all messages in this conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span>Clear Chat</span>
                    </button>
                  )}

                  {/* Status Badge */}
                  {(() => {
                    const st = (activeLead.status || '').toLowerCase();
                    let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200/90';
                    let iconColor = 'text-slate-500';
                    if (st === 'won') { badgeClass = 'bg-emerald-50 text-[#0B4D3C] border-emerald-300'; iconColor = 'text-emerald-600'; }
                    else if (st === 'lost') { badgeClass = 'bg-rose-50 text-rose-700 border-rose-200'; iconColor = 'text-rose-600'; }
                    else if (st === 'interested') { badgeClass = 'bg-amber-50 text-amber-700 border-amber-200'; iconColor = 'text-amber-600'; }
                    else if (st === 'new') { badgeClass = 'bg-sky-50 text-sky-700 border-sky-200'; iconColor = 'text-sky-600'; }
                    else if (st === 'contacted') { badgeClass = 'bg-purple-50 text-purple-700 border-purple-200'; iconColor = 'text-purple-600'; }

                    return (
                      <span className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold shadow-2xs ${badgeClass}`}>
                        <Tag className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />
                        <span>Status: <strong className="uppercase font-extrabold">{activeLead.status}</strong></span>
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Error Alert */}
              {errorMsg && (
                <div className="p-3 bg-rose-50 border-b border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between px-4 shrink-0">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                  <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-700 font-bold cursor-pointer">
                    &times;
                  </button>
                </div>
              )}

              {/* Messages Container */}
              <div className="relative flex-1 min-h-0 flex flex-col">
                <div
                  ref={chatContainerRef}
                  onScroll={handleChatScroll}
                  className="flex-1 p-4 md:p-6 overflow-y-auto space-y-3 bg-[#F8FAFC] min-h-0"
                >
                  {!activeLead.messages || activeLead.messages.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 font-medium space-y-2">
                      <MessageSquare className="w-8 h-8 mx-auto text-slate-400" />
                      <span>No chat messages yet. Type your WhatsApp message below to start two-way conversation!</span>
                    </div>
                  ) : (
                    activeLead.messages.map((m, idx) => {
                      const isOutgoing = m.direction === 'outgoing' || m.senderType === 'agent';

                      // WhatsApp Date Separator Logic
                      const currentDateLabel = formatDateDivider(m.createdAt);
                      const prevMsg = idx > 0 ? activeLead.messages[idx - 1] : null;
                      const prevDateLabel = prevMsg ? formatDateDivider(prevMsg.createdAt) : null;
                      const showDateDivider = currentDateLabel && currentDateLabel !== prevDateLabel;

                      return (
                        <React.Fragment key={m._id || `msg_${idx}`}>
                          {showDateDivider && (
                            <div className="flex justify-center my-3">
                              <span className="px-3 py-1 rounded-xl bg-slate-200/90 text-slate-700 text-[10px] font-black uppercase tracking-wider shadow-2xs border border-slate-300/60 backdrop-blur-xs">
                                {currentDateLabel}
                              </span>
                            </div>
                          )}
                          <div
                            className={`flex flex-col group ${isOutgoing ? 'items-end' : 'items-start'}`}
                          >
                            <div className={`flex items-center space-x-2 max-w-[85%] ${isOutgoing ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                              <div
                                className={`p-3.5 rounded-2xl text-xs space-y-1 shadow-xs ${isOutgoing
                                    ? 'bg-[#0B4D3C] text-white rounded-br-none font-sans'
                                    : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-none font-sans'
                                  }`}
                              >
                                {(() => {
                                  const mediaSrc = getMediaSrc(m);
                                  const rawMsg = m.message || '';
                                  const isDocMsg = m.mediaType === 'document' || (mediaSrc && (mediaSrc.toLowerCase().includes('application/pdf') || mediaSrc.toLowerCase().endsWith('.pdf'))) || rawMsg.startsWith('[📄') || (m.fileName && m.fileName.toLowerCase().endsWith('.pdf'));
                                  const isImageMsg = !isDocMsg && (m.mediaType === 'image' || rawMsg === '[IMAGE]' || rawMsg === '[📷 Image]' || rawMsg === '[Image]' || isImageLink(rawMsg));
                                  const isDocPlaceHolder = !mediaSrc && (isDocMsg || rawMsg.startsWith('[📄'));
                                  const docTitle = m.fileName || rawMsg.replace(/^\[📄\s*/, '').replace(/\]$/, '') || 'Document.pdf';
                                  const hasTextCaption = rawMsg && rawMsg !== mediaSrc && rawMsg !== '[📷 Image]' && rawMsg !== '[IMAGE]' && rawMsg !== '[Image]' && !rawMsg.startsWith('[📄');

                                  return (
                                    <div className="space-y-1.5">
                                      {isDocMsg && mediaSrc ? (
                                        <div
                                          onClick={() => window.open(mediaSrc, '_blank')}
                                          className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer transition-all my-1 group/doc ${isOutgoing
                                              ? 'bg-emerald-900/60 hover:bg-emerald-900/80 text-white border-emerald-600/60'
                                              : 'bg-slate-100 hover:bg-slate-200/80 text-slate-900 border-slate-300'
                                            }`}
                                        >
                                          <div className="w-10 h-10 rounded-lg bg-rose-500/20 text-rose-500 font-black text-xs flex items-center justify-center shrink-0 border border-rose-500/30 shadow-2xs">
                                            <FileText className="w-5 h-5 text-rose-500" />
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <span className="text-xs font-bold truncate block group-hover/doc:underline">
                                              {docTitle}
                                            </span>
                                            <span className={`text-[10px] block font-medium mt-0.5 ${isOutgoing ? 'text-emerald-200' : 'text-slate-500'}`}>
                                              📄 PDF Document • Click to View / Download
                                            </span>
                                          </div>
                                          <ExternalLink className={`w-4 h-4 shrink-0 transition-all ${isOutgoing ? 'text-emerald-200 group-hover/doc:text-white' : 'text-slate-400 group-hover/doc:text-slate-700'}`} />
                                        </div>
                                      ) : isDocPlaceHolder ? (
                                        <div className={`flex items-center space-x-2 p-2.5 rounded-xl border font-semibold text-xs my-1 ${isOutgoing
                                            ? 'bg-emerald-800/80 text-emerald-100 border-emerald-600/60'
                                            : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                          }`}>
                                          <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                                          <span>📄 {docTitle}</span>
                                        </div>
                                      ) : isImageMsg && mediaSrc ? (
                                        <div
                                          onClick={() => {
                                            setPreviewImage(mediaSrc);
                                          }}
                                          className="w-64 h-48 rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-xs group/img relative my-1.5 cursor-pointer transition-all hover:ring-2 hover:ring-emerald-500/40 shrink-0 flex items-center justify-center"
                                          title="Click to Enlarge Photo"
                                        >
                                          <img
                                            src={mediaSrc}
                                            alt="WhatsApp Photo Attachment"
                                            className="w-full h-full object-cover rounded-2xl group-hover/img:scale-105 transition-transform duration-200 block"
                                          />
                                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center space-x-2 text-white font-bold text-xs">
                                            <Search className="w-4 h-4 text-white shrink-0" />
                                            <span>Click to Enlarge</span>
                                          </div>
                                        </div>
                                      ) : isImageMsg ? (
                                        <div
                                          onClick={() => {
                                            const src = getMediaSrc(m);
                                            if (src) {
                                              setPreviewImage(src);
                                            }
                                          }}
                                          className={`flex items-center justify-between p-2.5 px-3 rounded-xl border font-semibold text-xs my-1 transition-all cursor-pointer ${isOutgoing
                                              ? 'bg-emerald-800/80 hover:bg-emerald-800 text-emerald-100 border-emerald-600/60'
                                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
                                            }`}
                                          title="Click to Open Photo"
                                        >
                                          <div className="flex items-center space-x-2">
                                            <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                                            <span>WhatsApp Photo Attachment (Click to View)</span>
                                          </div>
                                          <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
                                        </div>
                                      ) : null}

                                      {hasTextCaption && (
                                        <p className="whitespace-pre-wrap leading-relaxed">{rawMsg}</p>
                                      )}
                                      {!isImageMsg && !isDocMsg && !hasTextCaption && (
                                        <p className="whitespace-pre-wrap leading-relaxed">{rawMsg}</p>
                                      )}
                                    </div>
                                  );
                                })()}
                                <div
                                  className={`flex items-center justify-end space-x-1.5 text-[10px] ${isOutgoing ? 'text-emerald-100/90' : 'text-slate-400'
                                    }`}
                                >
                                  <span>
                                    {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                  </span>
                                  {isOutgoing && (
                                    <span>
                                      {m.status === 'sending' ? (
                                        <Clock className="w-3 h-3 text-amber-200 animate-spin inline" />
                                      ) : m.status === 'read' ? (
                                        <CheckCheck className="w-3.5 h-3.5 text-cyan-200 inline" />
                                      ) : m.status === 'delivered' ? (
                                        <CheckCheck className="w-3.5 h-3.5 text-emerald-100 inline" />
                                      ) : m.status === 'failed' ? (
                                        <span className="text-rose-200 font-bold">FAILED</span>
                                      ) : (
                                        <Check className="w-3.5 h-3.5 text-emerald-100 inline" />
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Hover Single Message Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteSingleMessage(m)}
                                className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all duration-150 cursor-pointer shrink-0 border border-transparent hover:border-rose-200 shadow-2xs"
                                title="Delete message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  )}
                </div>

                {/* Floating Scroll to Bottom / WhatsApp Unread Badge Circle Button */}
                {showScrollBottomBtn && (
                  <button
                    type="button"
                    onClick={() => scrollToBottom(true)}
                    className="absolute bottom-4 right-6 z-20 w-10 h-10 rounded-full bg-white hover:bg-slate-100 text-[#0B4D3C] shadow-lg hover:shadow-xl border border-slate-200/90 flex items-center justify-center transition-all duration-200 transform hover:scale-110 active:scale-95 cursor-pointer group"
                    title="Scroll to latest messages"
                  >
                    {newInThreadUnreadCount > 0 && (
                      <span className="absolute -top-2 -right-1 bg-[#25D366] text-white font-black text-[10px] min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center shadow-md ring-2 ring-white animate-bounce">
                        {newInThreadUnreadCount}
                      </span>
                    )}
                    <ChevronDown className="w-5 h-5 text-slate-600 group-hover:text-[#0B4D3C] transition-colors" />
                  </button>
                )}
              </div>

              {/* Message Composer Footer (Fixed Sticky at Bottom) */}
              <div className="p-3.5 bg-white border-t border-slate-200/80 space-y-2 shrink-0">
                {/* Quick Response Template Chips */}
                <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-none">
                  <span className="text-slate-400 text-[10px] font-semibold shrink-0">Quick Reply:</span>
                  {[
                    'Hello! How can we assist you with HiveRift CRM today?',
                    'Thank you for reaching out! Sharing details shortly.',
                    'Can we schedule a quick call to discuss your requirement?',
                    'Our team has updated your request. Let us know if you need help!',
                  ].map((tpl, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setMessageText(tpl)}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-[#0B4D3C] hover:border-emerald-300 text-slate-600 text-[10px] font-medium border border-slate-200/80 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {tpl.slice(0, 32)}...
                    </button>
                  ))}
                </div>

                {/* Hidden File Input for Image & PDF Document Upload */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*,.pdf,application/pdf"
                  className="hidden"
                />

                {/* Inline Attachment Bar / Preview Card */}
                {selectedFile || selectedImageUrl ? (
                  <div className="flex items-center justify-between bg-emerald-50 p-2.5 px-3 rounded-xl border border-emerald-200 shadow-2xs">
                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      {selectedFile?.type === 'document' ? (
                        <div className="w-10 h-10 rounded-lg bg-rose-500/20 text-rose-500 font-black text-xs flex items-center justify-center shrink-0 border border-rose-500/30">
                          <FileText className="w-5 h-5 text-rose-500" />
                        </div>
                      ) : (
                        <img
                          src={selectedFile?.url || selectedImageUrl}
                          alt="Attachment preview"
                          className="w-10 h-10 object-cover rounded-lg border border-emerald-300 shrink-0"
                        />
                      )}
                      <div className="truncate">
                        <span className="text-xs font-bold text-emerald-900 block truncate">
                          {selectedFile?.type === 'document' ? `📄 ${selectedFile.name || 'PDF Document'}` : '📷 Image Attachment Ready'}
                        </span>
                        <span className="text-[10px] text-emerald-700 block truncate">
                          {selectedFile?.type === 'document' ? `PDF file ready (${Math.round((selectedFile.size || 0) / 1024)} KB) - Will be delivered on WhatsApp` : 'Photo will be sent with your message on WhatsApp'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setSelectedImageUrl('');
                        setShowImageInput(false);
                      }}
                      className="p-1 rounded-lg hover:bg-emerald-200/60 text-emerald-700 cursor-pointer shrink-0"
                      title="Remove Attachment"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : showImageInput ? (
                  <div className="flex items-center space-x-2 bg-slate-50 p-2 rounded-xl border border-slate-200/90 shadow-2xs">
                    <ImageIcon className="w-4 h-4 text-emerald-600 shrink-0 ml-1" />
                    <input
                      type="url"
                      value={selectedImageUrl}
                      onChange={(e) => setSelectedImageUrl(e.target.value)}
                      placeholder="Paste image/PDF URL or choose a file from PC..."
                      className="flex-1 text-xs bg-transparent focus:outline-none text-slate-800 placeholder-slate-400 font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-[#0B4D3C] text-[11px] font-bold border border-emerald-300 cursor-pointer shrink-0"
                    >
                      Browse File
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageInput(false)}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      title="Close Bar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : null}

                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedFile || selectedImageUrl) {
                        setSelectedFile(null);
                        setSelectedImageUrl('');
                      } else {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer shrink-0 ${selectedFile || selectedImageUrl
                        ? 'bg-emerald-50 text-[#0B4D3C] border-emerald-300 ring-2 ring-[#0B4D3C]/20'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-300'
                      }`}
                    title="Attach Photo or PDF Document"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Send WhatsApp message to ${activeLead.displayName || activeLead.name}...`}
                    disabled={sending}
                    className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#0B4D3C] focus:ring-2 focus:ring-[#0B4D3C]/20 transition-all disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={sending || (!messageText.trim() && !selectedFile && !selectedImageUrl.trim())}
                    className="px-5 py-3 rounded-xl bg-[#0B4D3C] hover:bg-[#083a2d] text-white text-xs font-bold flex items-center space-x-2 shadow-xs transition-all disabled:opacity-50 shrink-0 cursor-pointer"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-center text-xs text-slate-500 font-medium space-y-2">
              <MessageSquare className="w-10 h-10 mx-auto text-slate-400" />
              <span>Select a WhatsApp conversation from the left to start replying!</span>
            </div>
          )}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between text-white text-xs font-bold px-4">
              <span className="flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp Photo Attachment</span>
              </span>
              <div className="flex items-center space-x-2">
                <a
                  href={previewImage}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Display */}
            <div className="p-2 flex items-center justify-center overflow-auto max-h-[80vh] bg-black/60">
              <img
                src={previewImage}
                alt="WhatsApp Photo Preview"
                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      )}

      {/* Call Lead Action Modal */}
      {showCallModal && activeLead && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowCallModal(false)}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#0B4D3C] text-white font-black text-sm flex items-center justify-center shadow-xs uppercase">
                  {activeLead.initial || getLeadInitial(activeLead)}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Call {activeLead.displayName || getCleanName(activeLead)}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5 flex items-center space-x-1">
                    <span>Phone:</span>
                    <strong className="text-emerald-700 font-bold">{activeLead.whatsapp || activeLead.phone}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Calling Options */}
            <div className="space-y-3">
              {/* Option 1: Direct Phone Call (Device Dialer) */}
              <a
                href={`tel:${(activeLead.whatsapp || activeLead.phone || '').replace(/[^0-9+]/g, '')}`}
                onClick={() => setShowCallModal(false)}
                className="w-full p-3.5 rounded-xl border border-emerald-500 bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Direct Device Call (Dialer App)
                    </span>
                    <span className="text-[11px] text-emerald-100 block">
                      Opens Mobile Phone / Windows Phone Link / MicroSIP
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-emerald-200 shrink-0" />
              </a>

              {/* Option 2: Copy Phone Number */}
              <button
                type="button"
                onClick={() => {
                  const rawPhone = (activeLead.whatsapp || activeLead.phone || '').replace(/\D/g, '');
                  navigator.clipboard.writeText(rawPhone);
                  setCopySuccess(true);
                  setTimeout(() => setCopySuccess(false), 2500);
                }}
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    {copySuccess ? <Check className="w-5 h-5 text-emerald-600" /> : <Copy className="w-5 h-5 text-emerald-700" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 block">
                      {copySuccess ? '✓ Phone Number Copied!' : 'Copy Phone Number'}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {activeLead.whatsapp || activeLead.phone} (Paste to dial manually)
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Sweet Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div
            className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 text-center space-y-4 transform animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Warning Circle Icon */}
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100 shadow-inner ring-4 ring-rose-50/50">
              <Trash2 className="w-7 h-7 text-rose-600" />
            </div>

            {/* Title & Description */}
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                {deleteModal.title || 'Delete Confirmation'}
              </h3>
              <p className="text-xs font-semibold text-slate-500 leading-relaxed px-2">
                {deleteModal.description || 'Are you sure you want to proceed? This action cannot be undone.'}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-all cursor-pointer shadow-2xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs transition-all shadow-md hover:shadow-rose-600/25 active:scale-95 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
