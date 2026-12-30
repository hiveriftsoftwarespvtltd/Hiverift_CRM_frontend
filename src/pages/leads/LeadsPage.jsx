import { useState, useEffect, useRef } from 'react';
import { leadsAPI, usersAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Plus, Search, Filter, Phone, Mail, MessageSquare, UserPlus,
  MoreVertical, Eye, Edit3, Trash2, Calendar, RotateCcw, X, ShieldCheck, UserCheck,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileSpreadsheet, Download, Clock, Upload, FileText
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import LeadImportModal from '../../components/leads/LeadImportModal';

const LEAD_STATUSES = ['all', 'new', 'assigned', 'not_connected', 'contacted', 'interested', 'requirement', 'quotation', 'negotiation', 'won', 'lost'];
const LEAD_SOURCES = ['Facebook Ads', 'META', 'google', 'website', 'referral', 'calling', 'whatsapp', 'other'];

const formatIstYmd = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(date);

const shiftIstYmd = (ymd, deltaDays) => {
  const [y, m, d] = ymd.split('-').map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return shifted.toISOString().slice(0, 10);
};

const getDateRange = (type) => {
  const todayStr = formatIstYmd(new Date());

  if (type === 'today') {
    return { startDate: todayStr, endDate: todayStr };
  }
  if (type === 'yesterday') {
    const yStr = shiftIstYmd(todayStr, -1);
    return { startDate: yStr, endDate: yStr };
  }
  if (type === 'last_7_days') {
    return { startDate: shiftIstYmd(todayStr, -7), endDate: todayStr };
  }
  if (type === 'last_30_days') {
    return { startDate: shiftIstYmd(todayStr, -30), endDate: todayStr };
  }
  if (type === 'this_month') {
    return { startDate: `${todayStr.slice(0, 8)}01`, endDate: todayStr };
  }
  return { startDate: '', endDate: '' };
};

const normalizeMeetingMode = (mode) => {
  if (!mode) return '';
  const m = String(mode).toLowerCase().trim();
  if (m.includes('call') || m.includes('phone')) return 'call';
  if (m.includes('offline')) return 'offline';
  if (m.includes('online')) return 'online';
  return '';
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
  const tag = `[MODE:${mode || 'call'}]`;
  return clean ? `${clean}\n${tag}` : tag;
};

export default function LeadsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFollowupParam = searchParams.get('followup') || '';
  const urlStatusParam = searchParams.get('status') || '';
  const urlAssignedParam = searchParams.get('assignedTo') || '';
  const urlDateParam = searchParams.get('date') || '';
  const urlResetParam = searchParams.get('reset') || '';
  const hasUrlFilter = Boolean(urlFollowupParam || urlStatusParam || urlAssignedParam || urlDateParam || urlResetParam);

  const { user } = useAuth();
  const isAdminOrManager = ['admin', 'management', 'superadmin', 'super_admin'].includes(
    (user?.role || '').toLowerCase().trim(),
  );

  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState(() => {
    if (urlStatusParam && LEAD_STATUSES.includes(urlStatusParam)) return urlStatusParam;
    if (hasUrlFilter) return 'all';
    return sessionStorage.getItem('leads_statusTab') || 'all';
  });
  const [search, setSearch] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('leads_search') || '')));
  const [sourceFilter, setSourceFilter] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('leads_sourceFilter') || '')));
  const [meetingModeFilter, setMeetingModeFilter] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('leads_meetingModeFilter') || '')));
  const [assignedFilter, setAssignedFilter] = useState(() => {
    if (urlAssignedParam) return urlAssignedParam;
    if (hasUrlFilter) return '';
    return sessionStorage.getItem('leads_assignedFilter') || '';
  });
  const [dateFilter, setDateFilter] = useState(() => {
    if (urlDateParam) return urlDateParam;
    if (hasUrlFilter) return 'all';
    return sessionStorage.getItem('leads_dateFilter') || 'all';
  });
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [salesUsers, setSalesUsers] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Pagination State
  const [page, setPage] = useState(() => {
    if (hasUrlFilter) return 1;
    const saved = sessionStorage.getItem('leads_page');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [limit, setLimit] = useState(20);

  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  const lastUrlKeyRef = useRef(searchParams.toString());

  useEffect(() => {
    const currentKey = searchParams.toString();
    if (currentKey === lastUrlKeyRef.current) return;
    lastUrlKeyRef.current = currentKey;
    if (!hasUrlFilter) return;
    if (urlStatusParam && LEAD_STATUSES.includes(urlStatusParam)) {
      setStatusTab(urlStatusParam);
    } else {
      setStatusTab('all');
    }
    setSearch('');
    setSourceFilter('');
    setMeetingModeFilter('');
    setAssignedFilter(urlAssignedParam || '');
    setDateFilter(urlDateParam || 'all');
    setCustomStartDate('');
    setCustomEndDate('');
    setPage(1);
  }, [searchParams, hasUrlFilter, urlStatusParam, urlFollowupParam, urlAssignedParam, urlDateParam, urlResetParam]);

  useEffect(() => {
    sessionStorage.setItem('leads_statusTab', statusTab);
    sessionStorage.setItem('leads_search', search);
    sessionStorage.setItem('leads_sourceFilter', sourceFilter);
    sessionStorage.setItem('leads_meetingModeFilter', meetingModeFilter);
    sessionStorage.setItem('leads_assignedFilter', assignedFilter);
    sessionStorage.setItem('leads_dateFilter', dateFilter);
    sessionStorage.setItem('leads_page', page.toString());
    setSelectedLeadIds([]);
  }, [statusTab, search, sourceFilter, meetingModeFilter, assignedFilter, dateFilter, page]);

  // Create / Edit Modal State
  const [showModal, setShowModal] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '', company: '', phone: '', whatsapp: '', email: '', city: '', requirement: '', source: 'website', meetingMode: 'call', status: 'new', estimatedValue: '', assignedTo: '', nextFollowup: '', followupDate: '', followupTimeText: '10:00', followupAmPm: 'AM'
  });

  useEffect(() => {
    fetchLeads();
  }, [page, limit, statusTab, search, sourceFilter, meetingModeFilter, assignedFilter, dateFilter, customStartDate, customEndDate, urlFollowupParam]);

  useEffect(() => {
    fetchSalesUsers();
  }, []);

  const fetchLeads = async (overridePage) => {
    setLoading(true);
    const targetPage = overridePage !== undefined ? overridePage : page;
    try {
      const params = {
        page: targetPage,
        limit,
      };
      if (urlFollowupParam) params.followupFilter = urlFollowupParam;
      if (statusTab !== 'all') params.status = statusTab;
      if (search) params.search = search;
      if (sourceFilter) params.source = sourceFilter;
      if (meetingModeFilter) params.meetingMode = meetingModeFilter;
      if (assignedFilter) params.assignedTo = assignedFilter;

      // Date filtering
      if (dateFilter === 'custom') {
        if (customStartDate) params.startDate = customStartDate;
        if (customEndDate) params.endDate = customEndDate;
      } else if (dateFilter !== 'all') {
        const { startDate, endDate } = getDateRange(dateFilter);
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }

      const { data } = await leadsAPI.getAll(params);
      setLeads(data.data.leads || []);
      setTotal(data.data.total || 0);
    } catch (err) {
      console.error('Error fetching leads:', err);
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

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const params = {
        page: 1,
        limit: 10000,
      };
      if (statusTab !== 'all') params.status = statusTab;
      if (search) params.search = search;
      if (sourceFilter) params.source = sourceFilter;
      if (meetingModeFilter) params.meetingMode = meetingModeFilter;
      if (assignedFilter) params.assignedTo = assignedFilter;

      if (dateFilter === 'custom') {
        if (customStartDate) params.startDate = customStartDate;
        if (customEndDate) params.endDate = customEndDate;
      } else if (dateFilter !== 'all') {
        const { startDate, endDate } = getDateRange(dateFilter);
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }

      const { data } = await leadsAPI.getAll(params);
      const exportList = data.data.leads || [];

      if (exportList.length === 0) {
        Swal.fire({
          icon: 'info',
          title: 'No Data to Export',
          text: 'There are no lead records matching your current filter criteria.',
          confirmButtonColor: '#3452FF'
        });
        return;
      }

      const excelRows = exportList.map((l, index) => {
        const mode = extractMeetingMode(l);
        const cleanReq = cleanRequirementText(l.requirement);
        return {
          'S.No': index + 1,
          'Lead ID': l.leadNo || `LEAD-${String(index + 1).padStart(4, '0')}`,
          'Created Date': l.createdAt ? new Date(l.createdAt).toLocaleDateString() : '',
          'Lead Name': l.name || '',
          'Company Name': l.company || '',
          'Phone': l.phone || '',
          'WhatsApp': l.whatsapp || l.phone || '',
          'Email': l.email || '',
          'City': l.city || '',
          'Meeting Mode': mode === 'online' ? 'Online Meeting' : mode === 'offline' ? 'Offline Meeting' : 'Phone Call',
          'Source': (l.source || 'website').toUpperCase(),
          'Estimated Value (₹)': l.estimatedValue || 0,
          'Status': (l.status || 'new').toUpperCase(),
          'Assigned Staff': l.assignedTo?.name || 'Unassigned',
          'Assigned Email': l.assignedTo?.email || '',
          'Next Followup': l.nextFollowup ? new Date(l.nextFollowup).toLocaleDateString() : 'Not Scheduled',
          'Requirement / Notes': cleanReq || ''
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(excelRows);

      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 14 },
        { wch: 14 },
        { wch: 22 },
        { wch: 24 },
        { wch: 16 },
        { wch: 16 },
        { wch: 24 },
        { wch: 16 },
        { wch: 18 },
        { wch: 14 },
        { wch: 18 },
        { wch: 14 },
        { wch: 20 },
        { wch: 24 },
        { wch: 16 },
        { wch: 35 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Leads');

      const fileName = `HiveRift_Sales_Leads_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      Swal.fire({
        icon: 'success',
        title: 'Excel Export Completed!',
        text: `Exported ${exportList.length} leads into ${fileName}`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err) {
      console.error('Error exporting leads to Excel:', err);
      Swal.fire({
        icon: 'error',
        title: 'Export Failed',
        text: err.response?.data?.message || 'Could not export leads to Excel'
      });
    } finally {
      setExporting(false);
    }
  };

  const handleResetFilters = () => {
    setStatusTab('all');
    setSearch('');
    setSourceFilter('');
    setMeetingModeFilter('');
    setAssignedFilter('');
    setDateFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setPage(1);
    if (hasUrlFilter) {
      lastUrlKeyRef.current = '';
      setSearchParams({}, { replace: true });
    }
  };

  const handleStatusChange = (status) => {
    setStatusTab(status);
    setPage(1);
    if (urlStatusParam || urlResetParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('status');
      next.delete('reset');
      lastUrlKeyRef.current = next.toString();
      setSearchParams(next, { replace: true });
    }
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleSourceChange = (val) => {
    setSourceFilter(val);
    setPage(1);
  };

  const handleAssignedChange = (val) => {
    setAssignedFilter(val);
    setPage(1);
  };

  const handleDateFilterChange = (val) => {
    setDateFilter(val);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (page >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const handleOpenCreate = () => {
    setEditLead(null);
    setFormData({
      name: '', company: '', phone: '', whatsapp: '', email: '', city: '', requirement: '', source: 'website', meetingMode: 'call', status: 'new', estimatedValue: '',
      assignedTo: isAdminOrManager ? '' : (user?._id || ''),
      nextFollowup: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (lead, e) => {
    if (e) e.stopPropagation();
    setEditLead(lead);
    const mode = extractMeetingMode(lead);
    const cleanReq = cleanRequirementText(lead.requirement);

    let fDate = '';
    let fTimeText = '10:00';
    let fAmPm = 'AM';
    if (lead.nextFollowup) {
      const d = new Date(lead.nextFollowup);
      if (!isNaN(d.getTime())) {
        const pad = (n) => String(n).padStart(2, '0');
        fDate = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        const h24 = d.getHours();
        const m = pad(d.getMinutes());
        fAmPm = h24 >= 12 ? 'PM' : 'AM';
        let h12 = h24 % 12;
        if (h12 === 0) h12 = 12;
        fTimeText = `${pad(h12)}:${m}`;
      }
    }

    setFormData({
      name: lead.name || '',
      company: lead.company || '',
      phone: lead.phone || '',
      whatsapp: lead.whatsapp || '',
      email: lead.email || '',
      city: lead.city || '',
      requirement: cleanReq,
      source: lead.source || 'website',
      meetingMode: mode,
      status: lead.status || 'new',
      estimatedValue: lead.estimatedValue || '',
      assignedTo: lead.assignedTo?._id || lead.assignedTo || (isAdminOrManager ? '' : user?._id || ''),
      nextFollowup: lead.nextFollowup || '',
      followupDate: fDate,
      followupTimeText: fTimeText,
      followupAmPm: fAmPm
    });
    setShowModal(true);
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    try {
      const cleanPhone = (formData.phone || '').replace(/\D/g, '');
      if (cleanPhone.length !== 10) {
        Swal.fire({
          icon: 'warning',
          title: 'Invalid Phone Number',
          text: 'Phone number must be exactly 10 digits (e.g. 9876543210).',
          confirmButtonColor: '#3452FF'
        });
        return;
      }

      if (formData.whatsapp) {
        const cleanWa = formData.whatsapp.replace(/\D/g, '');
        if (cleanWa.length !== 10) {
          Swal.fire({
            icon: 'warning',
            title: 'Invalid WhatsApp Number',
            text: 'WhatsApp number must be exactly 10 digits if provided.',
            confirmButtonColor: '#3452FF'
          });
          return;
        }
      }

      const payload = { ...formData, phone: cleanPhone };

      if (formData.followupDate) {
        // Parse Manual Time Text (e.g. "04:30" or "4:30")
        const rawTime = (formData.followupTimeText || '10:00').trim();
        const parts = rawTime.replace(/[^0-9:]/g, '').split(':');
        let h12 = parseInt(parts[0] || '10', 10);
        let m = parseInt(parts[1] || '0', 10);

        if (isNaN(h12) || h12 < 1 || h12 > 12) h12 = 10;
        if (isNaN(m) || m < 0 || m > 59) m = 0;

        const isPm = (formData.followupAmPm || 'AM') === 'PM';
        let h24 = h12;
        if (isPm) {
          if (h24 < 12) h24 += 12;
        } else {
          if (h24 === 12) h24 = 0;
        }

        const h24Str = String(h24).padStart(2, '0');
        const mStr = String(m).padStart(2, '0');
        const combinedDate = new Date(`${formData.followupDate}T${h24Str}:${mStr}:00`);
        payload.nextFollowup = combinedDate.toISOString();
      }

      delete payload.followupDate;
      delete payload.followupTimeText;
      delete payload.followupAmPm;

      if (formData.whatsapp) payload.whatsapp = formData.whatsapp.replace(/\D/g, '');

      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });
      if (formData.estimatedValue) payload.estimatedValue = Number(formData.estimatedValue);
      const chosenMode = formData.meetingMode || 'call';
      payload.meetingMode = chosenMode;
      payload.requirement = formatRequirementWithMode(formData.requirement, chosenMode);

      // If normal sales employee, ensure assigned to self
      if (!isAdminOrManager && user?._id) {
        payload.assignedTo = user._id;
      }

      const isEditing = Boolean(editLead);
      if (editLead) {
        const res = await leadsAPI.update(editLead._id, payload);
        const updatedData = res.data?.data || res.data;
        if (updatedData) {
          setLeads(prev => prev.map(l => l._id === editLead._id ? { ...l, ...payload, ...updatedData } : l));
        }
        if (payload.status === 'won') {
          Swal.fire({
            icon: 'success',
            title: 'Deal Won! Client Created!',
            text: 'Lead marked as WON and converted into an active Client automatically.',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          Swal.fire({ icon: 'success', title: 'Lead Updated!', text: 'Contact details and profile updated successfully', timer: 1500, showConfirmButton: false });
        }
      } else {
        await leadsAPI.create(payload);
        setPage(1);
        Swal.fire({ icon: 'success', title: 'Lead Created!', text: 'Lead added successfully', timer: 1500, showConfirmButton: false });
      }

      setShowModal(false);
      setEditLead(null);
      setFormData({ name: '', company: '', phone: '', whatsapp: '', email: '', city: '', requirement: '', source: 'website', meetingMode: 'call', status: 'new', estimatedValue: '', assignedTo: '', nextFollowup: '', followupDate: '', followupTimeText: '10:00', followupAmPm: 'AM' });
      await fetchLeads(isEditing ? page : 1);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save lead';
      const isDuplicate = err.response?.status === 409 || errMsg.toLowerCase().includes('duplicate');
      Swal.fire({
        icon: isDuplicate ? 'warning' : 'error',
        title: isDuplicate ? 'Duplicate Lead Error' : 'Error',
        text: errMsg,
        confirmButtonColor: isDuplicate ? '#d33' : '#3452FF'
      });
    }
  };

  const handleQuickWhatsApp = (lead, e) => {
    e?.stopPropagation();
    const phone = lead?.whatsapp || lead?.phone || '';
    const leadMongoId = lead?._id || '';
    const leadCustomId = lead?.leadId || '';
    const leadName = lead?.name || '';
    if (leadMongoId || leadCustomId || phone) {
      const q = new URLSearchParams();
      if (leadMongoId) q.set('leadId', leadMongoId);
      if (leadCustomId) q.set('crmLeadId', leadCustomId);
      if (phone) q.set('phone', phone);
      if (leadName) q.set('name', leadName);
      navigate(`/whatsapp-inbox?${q.toString()}`);
    } else {
      navigate('/whatsapp-inbox');
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    const res = await Swal.fire({
      title: 'Delete Lead?',
      text: `Are you sure you want to delete lead "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Yes, Delete',
    });
    if (res.isConfirmed) {
      try {
        await leadsAPI.delete(id);
        Swal.fire({ icon: 'success', title: 'Deleted', timer: 1200, showConfirmButton: false });
        fetchLeads();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete lead' });
      }
    }
  };

  const handleSelectAllLeads = (e) => {
    if (e.target.checked) {
      setSelectedLeadIds(leads.map(l => l._id));
    } else {
      setSelectedLeadIds([]);
    }
  };

  const handleSelectOneLead = (id, e) => {
    if (e) e.stopPropagation();
    setSelectedLeadIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDeleteLeads = async () => {
    if (!selectedLeadIds.length) return;
    const res = await Swal.fire({
      title: `Delete ${selectedLeadIds.length} Selected Leads?`,
      text: 'Are you sure you want to delete these leads permanently? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: `Yes, Delete ${selectedLeadIds.length} Leads`,
      cancelButtonText: 'Cancel'
    });

    if (res.isConfirmed) {
      Swal.fire({
        title: 'Deleting Leads...',
        text: 'Please wait while selected leads are being removed...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
      });

      try {
        await leadsAPI.bulkDelete(selectedLeadIds);
        Swal.fire({
          icon: 'success',
          title: 'Leads Deleted!',
          text: `${selectedLeadIds.length} leads have been removed successfully.`,
          timer: 1500,
          showConfirmButton: false
        });
        setSelectedLeadIds([]);
        fetchLeads();
      } catch (err) {
        console.error('Bulk delete failed:', err);
        Swal.fire({
          icon: 'error',
          title: 'Bulk Delete Failed',
          text: err.response?.data?.message || 'Could not delete selected leads'
        });
      }
    }
  };

  const handleConvertToClient = async (leadItem, e) => {
    if (e) e.stopPropagation();
    const res = await Swal.fire({
      title: 'Convert Lead to Active Client?',
      text: `Are you sure you want to mark "${leadItem.name}" as WON? This will automatically create an active client profile.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3452FF',
      confirmButtonText: 'Yes, Convert to Client',
    });
    if (res.isConfirmed) {
      try {
        await leadsAPI.updateStatus(leadItem._id, 'won');
        Swal.fire({
          icon: 'success',
          title: 'Deal Won & Client Created!',
          text: 'Lead successfully converted to an Active Client.',
          timer: 2000,
          showConfirmButton: false
        });
        fetchLeads();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Conversion Failed', text: err.response?.data?.message || 'Could not convert lead' });
      }
    }
  };

  const handleQuickStatusChange = async (leadItem, newStatus, e) => {
    e?.stopPropagation();
    if (!newStatus || newStatus === leadItem.status) return;

    if (newStatus === 'won') {
      return handleConvertToClient(leadItem, e);
    }

    if (newStatus === 'lost') {
      const { value: formValues } = await Swal.fire({
        title: 'Mark Deal as Closed Lost',
        html: `
          <div style="text-align: left; font-size: 13px;">
            <label style="font-weight: 600; display: block; margin-bottom: 6px; color: #374151;">Select Reason for Loss *</label>
            <select id="swal-lost-reason-list" class="swal2-input" style="width: 100%; margin: 0 0 14px 0; font-size: 13px; height: 42px; border: 1px solid #d1d5db; border-radius: 6px;">
              <option value="">-- Choose Reason --</option>
              <option value="Price / Budget Constraint">Price / Budget Constraint</option>
              <option value="Chose Competitor">Chose Competitor</option>
              <option value="Scope / Requirement Not Matching">Scope / Requirement Not Matching</option>
              <option value="Project Postponed / Client Not Ready">Project Postponed / Client Not Ready</option>
              <option value="Unreachable / No Response After Multiple Attempts">Unreachable / No Response After Multiple Attempts</option>
              <option value="Invalid / Fake Inquiry">Invalid / Fake Inquiry</option>
              <option value="Other">Other Reason</option>
            </select>
            <label style="font-weight: 600; display: block; margin-bottom: 6px; color: #374151;">Additional Notes</label>
            <textarea id="swal-lost-notes-list" class="swal2-textarea" style="width: 100%; margin: 0; font-size: 13px; height: 75px; border: 1px solid #d1d5db; border-radius: 6px;" placeholder="Optional context..."></textarea>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'Confirm Closed Lost',
        confirmButtonColor: '#DC2626',
        preConfirm: () => {
          const reason = document.getElementById('swal-lost-reason-list').value;
          const notes = document.getElementById('swal-lost-notes-list').value;
          if (!reason) {
            Swal.showValidationMessage('Please select a reason');
            return false;
          }
          return notes ? `${reason} - ${notes}` : reason;
        }
      });

      if (formValues) {
        try {
          await leadsAPI.updateStatus(leadItem._id, 'lost', formValues);
          Swal.fire({ icon: 'info', title: 'Opportunity Marked Lost', timer: 1500, showConfirmButton: false });
          fetchLeads();
        } catch (err) {
          Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
        }
      }
      return;
    }

    try {
      await leadsAPI.updateStatus(leadItem._id, newStatus);
      Swal.fire({ icon: 'success', title: `Stage: ${newStatus.replace('_', ' ').toUpperCase()}`, timer: 1200, showConfirmButton: false });
      fetchLeads();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
    }
  };

  const handleQuickAssign = async (leadId, newAssigneeId) => {
    try {
      await leadsAPI.assign(leadId, newAssigneeId);
      const assigneeName = salesUsers.find(u => u._id === newAssigneeId)?.name;
      Swal.fire({
        icon: 'success',
        title: assigneeName ? `Assigned to ${assigneeName}` : 'Lead Unassigned',
        timer: 1200,
        showConfirmButton: false
      });
      fetchLeads();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: err.response?.data?.message || 'Lead reassignment failed' });
    }
  };

  const isFiltered =
    search ||
    sourceFilter ||
    assignedFilter ||
    meetingModeFilter ||
    dateFilter !== 'all' ||
    customStartDate ||
    customEndDate;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, boxSizing: 'border-box', gap: 14 }}>
      {/* Emerald Hero Header */}
      <div
        style={{
          flexShrink: 0,
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '16px 22px',
          color: '#FFFFFF',
          boxShadow: '0 6px 20px rgba(52, 82, 255, 0.16)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                background: 'rgba(255, 255, 255, 0.16)',
                border: '1px solid rgba(255, 255, 255, 0.24)',
                color: '#EEF2FF',
                padding: '2px 9px',
                borderRadius: 999,
              }}
            >
              SALES PIPELINE
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#C7D2FE',
              }}
            >
              {total.toLocaleString('en-IN')} Total Leads
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
            Sales Leads
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'rgba(238, 242, 255, 0.88)' }}>
            Track, assign, edit, and nurture prospective business inquiries across all lead channels.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              fontSize: 12.5,
              border: '1px solid rgba(255, 255, 255, 0.28)',
              color: '#FFFFFF',
              background: 'rgba(255, 255, 255, 0.14)',
              padding: '8px 13px',
              borderRadius: 9,
              cursor: 'pointer',
            }}
            title="Import leads from Excel spreadsheet (.xlsx, .xls) or CSV file"
          >
            <Upload size={15} />
            Import Excel / CSV
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              fontSize: 12.5,
              border: '1px solid rgba(255, 255, 255, 0.28)',
              color: '#FFFFFF',
              background: 'rgba(255, 255, 255, 0.14)',
              padding: '8px 13px',
              borderRadius: 9,
              cursor: exporting ? 'not-allowed' : 'pointer',
              opacity: exporting ? 0.65 : 1,
            }}
            title="Export full leads database / filtered leads to Excel spreadsheet (.xlsx)"
          >
            <FileSpreadsheet size={15} />
            {exporting ? 'Exporting...' : 'Export Excel'}
          </button>
          {selectedLeadIds.length > 0 && (
            <button
              type="button"
              style={{
                background: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 12.5,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 9,
                border: '1px solid #FCA5A5',
                cursor: 'pointer',
              }}
              onClick={handleBulkDeleteLeads}
            >
              <Trash2 size={15} /> Delete Selected ({selectedLeadIds.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenCreate}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 800,
              fontSize: 12.5,
              border: 'none',
              color: '#1D35C7',
              background: '#FFFFFF',
              padding: '9px 15px',
              borderRadius: 9,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)',
            }}
          >
            <Plus size={15} /> Add Lead
          </button>
        </div>
      </div>

      {/* Active Follow-up Filter Banner */}
      {urlFollowupParam && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderRadius: 10,
          flexShrink: 0,
          background: urlFollowupParam === 'overdue' ? '#FEF2F2' : urlFollowupParam === 'upcoming' ? '#EEF2FF' : '#EFF6FF',
          border: urlFollowupParam === 'overdue' ? '1px solid #FCA5A5' : urlFollowupParam === 'upcoming' ? '1px solid #C7D2FE' : '1px solid #BFDBFE',
          color: urlFollowupParam === 'overdue' ? '#991B1B' : urlFollowupParam === 'upcoming' ? '#1D35C7' : '#1E40AF',
          fontWeight: 700,
          fontSize: 13.5
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>
              {urlFollowupParam === 'overdue'
                ? 'Showing Overdue Follow-up Leads (Requires Immediate Action)'
                : urlFollowupParam === 'upcoming'
                  ? 'Showing Upcoming Scheduled Follow-up Leads (Future Dates)'
                  : 'Showing Today\'s Scheduled Follow-up Leads'}
            </span>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              searchParams.delete('followup');
              setSearchParams(searchParams);
            }}
            style={{ fontWeight: 700, background: '#FFFFFF', color: '#1E293B', border: '1px solid #CBD5E1' }}
          >
            Clear Follow-up Filter ✕
          </button>
        </div>
      )}

      {/* Status Tabs Pill Strip */}
      <div
        style={{
          flexShrink: 0,
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '6px 8px',
          overflowX: 'auto',
          boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 'max-content' }}>
          {LEAD_STATUSES.map((s) => {
            const isActive = statusTab === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleStatusChange(s)}
                style={{
                  border: 'none',
                  borderRadius: 8,
                  padding: '7px 13px',
                  fontSize: 11.5,
                  fontWeight: isActive ? 800 : 600,
                  letterSpacing: '0.03em',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  background: isActive ? '#3452FF' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#475569',
                  boxShadow: isActive ? '0 2px 6px rgba(52, 82, 255, 0.25)' : 'none',
                }}
              >
                {s.replace(/_/g, ' ').toUpperCase()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Card Wrapper containing Filters, Table and Pagination */}
      <div className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden', borderRadius: 14, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)' }}>
        {/* Clean Filters Bar without clipped dropdown text */}
        <div
          className="filters-bar"
          style={{
            borderRadius: '14px 14px 0 0',
            borderBottom: '1px solid #E2E8F0',
            background: '#F8FAFC',
            padding: '12px 16px',
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <div className="search-box" style={{ minWidth: 250, flex: '1 1 280px', background: '#FFFFFF' }}>
            <Search />
            <input
              className="search-input"
              placeholder="Search by name, company, phone, email, or assigned staff..."
              value={search}
              onChange={e => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Assigned Staff Filter (for Admin/Managers) */}
          {isAdminOrManager && (
            <select
              className="form-select"
              style={{
                width: 'auto',
                minWidth: 175,
                fontSize: 13,
                background: '#FFFFFF',
                fontWeight: assignedFilter ? 700 : 500,
                borderColor: assignedFilter ? '#3452FF' : '#CBD5E1',
              }}
              value={assignedFilter}
              onChange={e => handleAssignedChange(e.target.value)}
            >
              <option value="">All Assigned Staff</option>
              {salesUsers.map(u => (
                <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
              ))}
            </select>
          )}

          {/* Source Filter */}
          <select
            className="form-select"
            style={{
              width: 'auto',
              minWidth: 140,
              fontSize: 13,
              background: '#FFFFFF',
              fontWeight: sourceFilter ? 700 : 500,
              borderColor: sourceFilter ? '#3452FF' : '#CBD5E1',
            }}
            value={sourceFilter}
            onChange={e => handleSourceChange(e.target.value)}
          >
            <option value="">All Sources</option>
            {LEAD_SOURCES.map(s => (
              <option key={s} value={s}>{s.toUpperCase()}</option>
            ))}
          </select>

          {/* Meeting Mode Filter */}
          <select
            className="form-select"
            style={{
              width: 'auto',
              minWidth: 185,
              fontSize: 13,
              background: '#FFFFFF',
              fontWeight: meetingModeFilter ? 700 : 500,
              borderColor: meetingModeFilter ? '#3452FF' : '#CBD5E1',
            }}
            value={meetingModeFilter}
            onChange={e => { setMeetingModeFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Meeting Modes</option>
            <option value="online">Online Meeting</option>
            <option value="offline">Offline Meeting</option>
            <option value="call">Phone Call</option>
          </select>

          {/* Date Filter Dropdown */}
          <select
            className="form-select"
            style={{
              width: 'auto',
              minWidth: 160,
              fontSize: 13,
              background: '#FFFFFF',
              fontWeight: dateFilter !== 'all' ? 700 : 500,
              borderColor: dateFilter !== 'all' ? '#3452FF' : '#CBD5E1',
            }}
            value={dateFilter}
            onChange={e => handleDateFilterChange(e.target.value)}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
            <option value="this_month">This Month</option>
            <option value="custom">Custom Date Range...</option>
          </select>

          {/* Custom Date Pickers */}
          {dateFilter === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#FFFFFF', padding: '4px 8px', borderRadius: 8, border: '1px solid #CBD5E1' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>From:</span>
              <input
                type="date"
                className="form-input"
                style={{ width: 130, padding: '3px 6px', fontSize: 12 }}
                value={customStartDate}
                onChange={e => { setCustomStartDate(e.target.value); setPage(1); }}
              />
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>To:</span>
              <input
                type="date"
                className="form-input"
                style={{ width: 130, padding: '3px 6px', fontSize: 12 }}
                value={customEndDate}
                onChange={e => { setCustomEndDate(e.target.value); setPage(1); }}
              />
            </div>
          )}

          {/* Reset Filters Quick Button */}
          {isFiltered && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: '7px 12px', fontSize: 12, fontWeight: 700, color: '#DC2626', borderColor: '#FECACA', background: '#FEF2F2' }}
              onClick={handleResetFilters}
            >
              <RotateCcw size={12} /> Clear Filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0, boxShadow: 'none', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div className="loading-spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : leads.length === 0 ? (
            <div className="empty-state">
              <UserPlus />
              <h3>No leads found</h3>
              <p>{isFiltered ? 'No leads match the selected date / filters. Try changing or resetting filters.' : 'Get started by adding your first lead to HiveRift CRM'}</p>
              {isFiltered ? (
                <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
                  <RotateCcw size={13} /> Reset Filters
                </button>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
                  <Plus size={14} /> Add Lead
                </button>
              )}
            </div>
          ) : (
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                  <tr>
                    <th style={{ width: 38, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={leads.length > 0 && selectedLeadIds.length === leads.length}
                        onChange={handleSelectAllLeads}
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#3452FF' }}
                      />
                    </th>
                    <th>Lead ID & Date</th>
                    <th>Name / Company</th>
                    <th>Contact</th>
                    <th>Meeting Mode</th>
                    <th>Source</th>
                    <th>Est. Value</th>
                    <th>Assigned To</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead._id} onClick={() => navigate(`/leads/${lead._id}`)}>
                      <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.includes(lead._id)}
                          onChange={(e) => handleSelectOneLead(lead._id, e)}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#3452FF' }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{lead.leadId}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                          <Calendar size={11} />
                          {new Date(lead.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{lead.name}</div>
                        {lead.company && <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{lead.company}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                          <Phone size={12} style={{ color: 'var(--text-muted)' }} />
                          <a href={`tel:${lead.phone}`} onClick={e => e.stopPropagation()} style={{ color: 'inherit' }}>{lead.phone}</a>
                        </div>
                        {lead.email && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                            <Mail size={11} />
                            <span>{lead.email}</span>
                          </div>
                        )}
                      </td>
                      <td>
                        {(() => {
                          const m = extractMeetingMode(lead);
                          if (m === 'offline') {
                            return (
                              <span className="badge" style={{ background: '#faf5ff', color: '#7e22ce', border: '1px solid #f3e8ff', fontWeight: 600, fontSize: 10.5, padding: '2px 8px' }}>
                                Offline Meeting
                              </span>
                            );
                          }
                          if (m === 'call') {
                            return (
                              <span className="badge" style={{ background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', fontWeight: 600, fontSize: 10.5, padding: '2px 8px' }}>
                                Phone Call
                              </span>
                            );
                          }
                          if (m === 'online') {
                            return (
                              <span className="badge" style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #e0f2fe', fontWeight: 600, fontSize: 10.5, padding: '2px 8px' }}>
                                Online Meeting
                              </span>
                            );
                          }
                          return <span style={{ color: '#9ca3af', fontSize: 12, fontWeight: 500 }}>-</span>;
                        })()}
                      </td>
                      <td>
                        <span className="badge badge-secondary" style={{ textTransform: 'uppercase', fontSize: 10 }}>
                          {lead.source && (lead.source.toUpperCase() === 'FACEBOOK' || lead.source.toUpperCase() === 'META') ? 'META' : lead.source}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {lead.estimatedValue ? `₹${Number(lead.estimatedValue).toLocaleString('en-IN')}` : '₹0'}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        {isAdminOrManager ? (
                          <select
                            className="form-select"
                            style={{
                              fontSize: 12,
                              padding: '4px 8px',
                              minWidth: 135,
                              height: 30,
                              fontWeight: 600,
                              cursor: 'pointer',
                              borderColor: lead.assignedTo ? 'var(--border)' : '#fca5a5',
                              color: lead.assignedTo ? 'var(--text-primary)' : '#b91c1c',
                            }}
                            value={lead.assignedTo?._id || lead.assignedTo || ''}
                            onChange={e => handleQuickAssign(lead._id, e.target.value)}
                          >
                            <option value="">Unassigned</option>
                            {salesUsers.map(u => (
                              <option key={u._id} value={u._id}>
                                {u.name}
                              </option>
                            ))}
                          </select>
                        ) : lead.assignedTo ? (
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 12 }}>{lead.assignedTo.name}</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{lead.assignedTo.role}</div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontStyle: 'italic' }}>Unassigned</span>
                        )}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <select
                          className={`badge badge-${lead.status}`}
                          style={{
                            cursor: 'pointer',
                            outline: 'none',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 6,
                            textTransform: 'uppercase',
                            fontSize: 11,
                            border: '1px solid var(--border)'
                          }}
                          value={lead.status}
                          onChange={(e) => handleQuickStatusChange(lead, e.target.value, e)}
                          title="Click to progress pipeline stage"
                        >
                          <option value="new">NEW</option>
                          <option value="assigned">ASSIGNED</option>
                          <option value="not_connected">NOT CONNECTED</option>
                          <option value="contacted">CONTACTED</option>
                          <option value="interested">INTERESTED</option>
                          <option value="requirement">REQUIREMENT</option>
                          <option value="quotation">QUOTATION</option>
                          <option value="negotiation">NEGOTIATION</option>
                          <option value="won">WON (CLIENT)</option>
                          <option value="lost">LOST</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-actions" onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#3452FF', padding: '4px 6px' }}
                            onClick={(e) => { e.stopPropagation(); navigate(`/quotations?lead=${lead._id}`); }}
                            title="Create / View Quotation"
                          >
                            <FileText size={15} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#3452FF', padding: '4px 6px' }}
                            onClick={(e) => handleQuickWhatsApp(lead, e)}
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare size={15} />
                          </button>
                          {lead.status === 'won' && (
                            <button
                              className="btn btn-ghost btn-sm"
                              style={{ color: '#3452FF', padding: '4px 6px' }}
                              onClick={(e) => { e.stopPropagation(); navigate('/clients'); }}
                              title="Deal Won - View in Client Directory"
                            >
                              <UserCheck size={15} />
                            </button>
                          )}
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={(e) => { e.stopPropagation(); navigate(`/leads/${lead._id}`); }}
                            title="View Full Profile & Timeline"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600 }}
                            onClick={(e) => handleOpenEdit(lead, e)}
                            title="Edit Name, Email, Phone, Company"
                          >
                            <Edit3 size={13} style={{ color: 'var(--primary)' }} /> Edit
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--red)', padding: '4px 6px' }}
                            onClick={(e) => handleDelete(lead._id, lead.name, e)}
                            title="Delete Lead"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination Bar */}
        {total > 0 && (
          <div style={{
            background: '#ffffff',
            borderTop: '1px solid var(--border)',
            borderRadius: '0 0 12px 12px',
            padding: '12px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            flexShrink: 0
          }}>
            {/* Left: Summary Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                Showing <strong style={{ color: 'var(--text-heading)' }}>{((page - 1) * limit) + 1}</strong> to{' '}
                <strong style={{ color: 'var(--text-heading)' }}>{Math.min(page * limit, total)}</strong> of{' '}
                <strong style={{ color: 'var(--primary)', fontWeight: 800 }}>{total}</strong> leads
              </span>

              {/* Limit Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Per page:</span>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '4px 8px', fontSize: 12, fontWeight: 600, borderRadius: 6 }}
                  value={limit}
                  onChange={e => { setLimit(Number(e.target.value)); setPage(1); }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </div>
            </div>

            {/* Right: Page Navigation Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* First Page */}
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                disabled={page <= 1}
                onClick={() => setPage(1)}
                style={{ padding: '6px 8px', opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer' }}
                title="First Page"
              >
                <ChevronsLeft size={16} />
              </button>

              {/* Prev Page */}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{
                  padding: '6px 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 600,
                  fontSize: 12.5,
                  opacity: page <= 1 ? 0.4 : 1,
                  cursor: page <= 1 ? 'not-allowed' : 'pointer'
                }}
              >
                <ChevronLeft size={14} /> Previous
              </button>

              {/* Number Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
                  if (totalPages > 7) {
                    if (p > 1 && p < totalPages && Math.abs(p - page) > 1) {
                      if (p === 2 && page > 3) return <span key={p} style={{ fontSize: 12, color: 'var(--text-muted)', padding: '0 2px' }}>...</span>;
                      if (p === totalPages - 1 && page < totalPages - 2) return <span key={p} style={{ fontSize: 12, color: 'var(--text-muted)', padding: '0 2px' }}>...</span>;
                      return null;
                    }
                  }
                  const isActive = p === page;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
                        background: isActive ? 'var(--primary)' : '#ffffff',
                        color: isActive ? '#ffffff' : 'var(--text-heading)',
                        fontWeight: isActive ? 800 : 600,
                        fontSize: 12.5,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              {/* Next Page */}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                style={{
                  padding: '6px 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontWeight: 600,
                  fontSize: 12.5,
                  opacity: page >= totalPages ? 0.4 : 1,
                  cursor: page >= totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Next <ChevronRight size={14} />
              </button>

              {/* Last Page */}
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                disabled={page >= totalPages}
                onClick={() => setPage(totalPages)}
                style={{ padding: '6px 8px', opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer' }}
                title="Last Page"
              >
                <ChevronsRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Lead Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">
                {editLead ? `Edit Lead Details (${editLead.leadId || editLead.name})` : 'Create New Lead'}
              </h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setEditLead(null); }}>×</button>
            </div>
            <form onSubmit={handleSaveLead}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Contact Name</label>
                    <input
                      className="form-input"
                      required
                      placeholder="Full Name"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input
                      className="form-input"
                      placeholder="Company Pvt Ltd"
                      value={formData.company}
                      onChange={e => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Phone Number (10 Digits)</label>
                    <input
                      type="text"
                      className="form-input"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">WhatsApp Number (10 Digits)</label>
                    <input
                      type="text"
                      className="form-input"
                      maxLength={10}
                      placeholder="9876543210"
                      value={formData.whatsapp}
                      onChange={e => setFormData({ ...formData, whatsapp: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="client@email.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      className="form-input"
                      placeholder="Mumbai / Delhi"
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Requirement Details</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Specific services requested, technology stack, timeline..."
                    value={formData.requirement}
                    onChange={e => setFormData({ ...formData, requirement: e.target.value })}
                  />
                </div>

                {/* Meeting Type / Mode Selection */}
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label required" style={{ fontWeight: 700 }}>Meeting Type / Mode</label>
                  {(() => {
                    const currentMode = normalizeMeetingMode(formData.meetingMode);
                    return (
                      <div className="crm-grid-3-responsive" style={{ gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, meetingMode: 'call' })}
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

                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, meetingMode: 'online' })}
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
                          onClick={() => setFormData({ ...formData, meetingMode: 'offline' })}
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
                      </div>
                    );
                  })()}
                </div>

                <div className="grid-3">
                  <div className="form-group">
                    <label className="form-label">Lead Source</label>
                    <select
                      className="form-select"
                      value={formData.source}
                      onChange={e => setFormData({ ...formData, source: e.target.value })}
                    >
                      {LEAD_SOURCES.map(s => (
                        <option key={s} value={s}>{s.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Estimated Deal Value (₹)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="e.g. 50000"
                      value={formData.estimatedValue}
                      onChange={e => setFormData({ ...formData, estimatedValue: e.target.value })}
                    />
                  </div>

                  {/* Assign Sales Exec: Dropdown for Admin/Management, Autofill Read-only for Sales Employee */}
                  {isAdminOrManager ? (
                    <div className="form-group">
                      <label className="form-label">Assign Sales Exec</label>
                      <select
                        className="form-select"
                        value={formData.assignedTo}
                        onChange={e => setFormData({ ...formData, assignedTo: e.target.value })}
                      >
                        <option value="">Select Executive</option>
                        {salesUsers.map(u => (
                          <option key={u._id} value={u._id}>{u.name} ({u.role?.toUpperCase()})</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="form-group">
                      <label className="form-label">Sales Executive (Self)</label>
                      <input
                        className="form-input"
                        disabled
                        value={`${user?.name || 'You'} (${user?.role?.toUpperCase() || 'Sales'})`}
                        style={{ background: '#f8fafc', color: '#3452FF', fontWeight: 700, borderColor: '#C7D2FE' }}
                      />
                    </div>
                  )}
                </div>

                {editLead && (
                  <div className="grid-3" style={{ marginTop: 14 }}>
                    <div className="form-group">
                      <label className="form-label">Deal / Pipeline Status</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                        style={{
                          fontWeight: 700,
                          color: formData.status === 'won' ? '#3452FF' : formData.status === 'lost' ? '#DC2626' : 'var(--text-heading)'
                        }}
                      >
                        {LEAD_STATUSES.filter(s => s !== 'all').map(s => (
                          <option key={s} value={s}>
                            {s.toUpperCase()} {s === 'won' ? '(Auto-Creates Client)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Follow-up Date</label>
                      <input
                        type="date"
                        className="form-input"
                        value={formData.followupDate || ''}
                        onChange={e => setFormData({ ...formData, followupDate: e.target.value })}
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
                          value={formData.followupTimeText || ''}
                          onChange={e => setFormData({ ...formData, followupTimeText: e.target.value })}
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
                          onClick={() => setFormData({ ...formData, followupAmPm: formData.followupAmPm === 'PM' ? 'AM' : 'PM' })}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            fontWeight: '900',
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            flexShrink: 0,
                            background: formData.followupAmPm === 'PM' ? '#DBEAFE' : '#EEF2FF',
                            color: formData.followupAmPm === 'PM' ? '#1E40AF' : '#3452FF',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                          }}
                        >
                          {formData.followupAmPm || 'AM'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {!editLead && (
                  <div className="grid-2" style={{ marginTop: 14 }}>
                    <div className="form-group">
                      <label className="form-label">First Follow-up Date</label>
                      <input
                        type="date"
                        className="form-input"
                        value={formData.followupDate || ''}
                        onChange={e => setFormData({ ...formData, followupDate: e.target.value })}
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
                          value={formData.followupTimeText || ''}
                          onChange={e => setFormData({ ...formData, followupTimeText: e.target.value })}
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
                          onClick={() => setFormData({ ...formData, followupAmPm: formData.followupAmPm === 'PM' ? 'AM' : 'PM' })}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            fontWeight: '900',
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            flexShrink: 0,
                            background: formData.followupAmPm === 'PM' ? '#DBEAFE' : '#EEF2FF',
                            color: formData.followupAmPm === 'PM' ? '#1E40AF' : '#3452FF',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                          }}
                        >
                          {formData.followupAmPm || 'AM'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setEditLead(null); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editLead ? 'Save Updated Lead' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Lead Import Modal (Excel / CSV) */}
      <LeadImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        salesUsers={salesUsers}
        currentUser={user}
        onSuccess={() => fetchLeads()}
      />
    </div>
  );
}
