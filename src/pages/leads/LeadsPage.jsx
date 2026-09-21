import { useState, useEffect } from 'react';
import { leadsAPI, usersAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Plus, Search, Filter, Phone, Mail, MessageSquare, UserPlus,
  MoreVertical, Eye, Edit3, Trash2, Calendar, RotateCcw, X, ShieldCheck, UserCheck,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FileSpreadsheet, Download, Clock, Upload
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import LeadImportModal from '../../components/leads/LeadImportModal';

const LEAD_STATUSES = ['all', 'new', 'assigned', 'not_connected', 'contacted', 'interested', 'requirement', 'quotation', 'negotiation', 'won', 'lost'];
const LEAD_SOURCES = ['META', 'facebook', 'google', 'website', 'referral', 'calling', 'whatsapp', 'other'];

const getDateRange = (type) => {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  if (type === 'today') {
    return { startDate: todayStr, endDate: todayStr };
  }
  if (type === 'yesterday') {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yStr = y.toISOString().split('T')[0];
    return { startDate: yStr, endDate: yStr };
  }
  if (type === 'last_7_days') {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return { startDate: d.toISOString().split('T')[0], endDate: todayStr };
  }
  if (type === 'last_30_days') {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return { startDate: d.toISOString().split('T')[0], endDate: todayStr };
  }
  if (type === 'this_month') {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: startOfMonth.toISOString().split('T')[0], endDate: todayStr };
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
  const { user } = useAuth();
  const isAdminOrManager = user?.role === 'admin' || user?.role === 'management';

  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState(() => sessionStorage.getItem('leads_statusTab') || 'all');
  const [search, setSearch] = useState(() => sessionStorage.getItem('leads_search') || '');
  const [sourceFilter, setSourceFilter] = useState(() => sessionStorage.getItem('leads_sourceFilter') || '');
  const [meetingModeFilter, setMeetingModeFilter] = useState(() => sessionStorage.getItem('leads_meetingModeFilter') || '');
  const [assignedFilter, setAssignedFilter] = useState(() => sessionStorage.getItem('leads_assignedFilter') || '');
  const [dateFilter, setDateFilter] = useState(() => sessionStorage.getItem('leads_dateFilter') || 'all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [salesUsers, setSalesUsers] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  // Pagination State
  const [page, setPage] = useState(() => {
    const saved = sessionStorage.getItem('leads_page');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [limit, setLimit] = useState(20);

  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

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
          confirmButtonColor: '#016139'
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
          'Client Name': l.name || '',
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
    setSearch('');
    setSourceFilter('');
    setMeetingModeFilter('');
    setAssignedFilter('');
    setDateFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setPage(1);
  };

  const handleStatusChange = (status) => {
    setStatusTab(status);
    setPage(1);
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
      name: '', company: '', phone: '', whatsapp: '', email: '', city: '', requirement: '', source: 'website', meetingMode: 'call', estimatedValue: '',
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
          confirmButtonColor: '#016139'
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
            confirmButtonColor: '#016139'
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
        confirmButtonColor: isDuplicate ? '#d33' : '#016139'
      });
    }
  };

  const handleQuickWhatsApp = (lead, e) => {
    e?.stopPropagation();
    const targetId = lead?.leadId || lead?._id;
    if (targetId) {
      navigate(`/whatsapp-inbox?leadId=${encodeURIComponent(targetId)}`);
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
      cancelButtonColor: '#9AA7A3',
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
      confirmButtonColor: '#10B981',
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

  const isFiltered = search || sourceFilter || dateFilter !== 'all' || customStartDate || customEndDate;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, boxSizing: 'border-box' }}>
      {/* Header */}
      <div className="page-header" style={{ flexShrink: 0, marginBottom: 16 }}>
        <div>
          <h1 className="page-title">Sales Leads</h1>
          <p className="page-subtitle">Track, assign, edit, and nurture prospective business inquiries ({total} total)</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            className="btn btn-secondary"
            onClick={() => setShowImportModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              border: '1.5px solid #016139',
              color: '#016139',
              background: '#F2FAF7',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: 'pointer'
            }}
            title="Import leads from Excel spreadsheet (.xlsx, .xls) or CSV file"
          >
            <Upload size={16} color="#016139" />
            Import Excel / CSV
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleExportExcel}
            disabled={exporting}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 700,
              border: '1.5px solid #10B981',
              color: '#016139',
              background: '#ECFDF5',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: exporting ? 'not-allowed' : 'pointer'
            }}
            title="Export full leads database / filtered leads to Excel spreadsheet (.xlsx)"
          >
            <FileSpreadsheet size={16} color="#016139" />
            {exporting ? 'Exporting Excel...' : 'Export Excel'}
          </button>
          {selectedLeadIds.length > 0 && (
            <button
              className="btn"
              style={{
                background: '#DC2626',
                color: '#FFFFFF',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer'
              }}
              onClick={handleBulkDeleteLeads}
            >
              <Trash2 size={16} /> Delete Selected ({selectedLeadIds.length})
            </button>
          )}
          <button className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={16} /> Add Lead
          </button>
        </div>
      </div>

      {/* Active Follow-up Filter Banner */}
      {urlFollowupParam && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          borderRadius: 10,
          marginBottom: 16,
          flexShrink: 0,
          background: urlFollowupParam === 'overdue' ? '#FEF2F2' : '#EFF6FF',
          border: urlFollowupParam === 'overdue' ? '1px solid #FCA5A5' : '1px solid #BFDBFE',
          color: urlFollowupParam === 'overdue' ? '#991B1B' : '#1E40AF',
          fontWeight: 700,
          fontSize: 14
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>
              {urlFollowupParam === 'overdue'
                ? 'Showing Overdue Follow-up Leads (Requires Immediate Action)'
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

      {/* Status Tabs */}
      <div style={{ flexShrink: 0, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        <div className="status-tabs">
          {LEAD_STATUSES.map(s => (
            <button
              key={s}
              className={`status-tab ${statusTab === s ? 'active' : ''}`}
              onClick={() => handleStatusChange(s)}
            >
              {s.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Card Wrapper containing Filters, Table and Pagination */}
      <div className="card" style={{ padding: 0, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden', borderRadius: 12, border: '1px solid var(--border)' }}>
        {/* Filters Bar with Date-Wise & Assigned Staff Filtering */}
        <div className="filters-bar" style={{ borderRadius: '12px 12px 0 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', flexShrink: 0 }}>
          <div className="search-box" style={{ minWidth: 240, flex: 1 }}>
            <Search />
            <input
              className="search-input"
              placeholder="Search by name, company, phone, email, or assigned staff (e.g. Harsh)..."
              value={search}
              onChange={e => handleSearchChange(e.target.value)}
            />
          </div>

          {/* Assigned Staff Filter (for Admin/Managers) */}
          {isAdminOrManager && (
            <select
              className="form-select"
              style={{ maxWidth: 170, fontWeight: assignedFilter ? 700 : 400, borderColor: assignedFilter ? 'var(--primary)' : 'var(--border)' }}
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
            style={{ maxWidth: 140 }}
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
            style={{ maxWidth: 160, fontWeight: meetingModeFilter ? 700 : 400, borderColor: meetingModeFilter ? 'var(--primary)' : 'var(--border)' }}
            value={meetingModeFilter}
            onChange={e => { setMeetingModeFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Meeting Modes</option>
            <option value="online">Online Meeting</option>
            <option value="offline">Offline Meeting</option>
            <option value="call">Phone Call</option>
          </select>

          {/* Date Filter Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <select
              className="form-select"
              style={{ minWidth: 150, fontWeight: dateFilter !== 'all' ? 700 : 400, borderColor: dateFilter !== 'all' ? 'var(--primary)' : 'var(--border)' }}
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
          </div>

          {/* Custom Date Pickers */}
          {dateFilter === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f8fafc', padding: '4px 8px', borderRadius: 8, border: '1px solid var(--border)' }}>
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
              className="btn btn-secondary btn-sm"
              style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, color: '#DC2626', borderColor: '#FECACA' }}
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
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#00A66A' }}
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
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#00A66A' }}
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
                              <span className="badge" style={{ background: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0', fontWeight: 600, fontSize: 10.5, padding: '2px 8px' }}>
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
                          {lead.source}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {lead.estimatedValue ? `₹${Number(lead.estimatedValue).toLocaleString('en-IN')}` : '₹0'}
                      </td>
                      <td>
                        {lead.assignedTo ? (
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 12 }}>{lead.assignedTo.name}</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{lead.assignedTo.role}</div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontStyle: 'italic' }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${lead.status}`}>
                          {lead.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions" onClick={e => e.stopPropagation()} style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#25D366', padding: '4px 6px' }}
                            onClick={(e) => handleQuickWhatsApp(lead, e)}
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare size={15} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#016139', padding: '4px 6px' }}
                            onClick={(e) => handleConvertToClient(lead, e)}
                            title="Convert directly to Client"
                          >
                            <UserCheck size={15} />
                          </button>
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
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, meetingMode: 'call' })}
                          style={{
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: currentMode === 'call' ? '1.5px solid #059669' : '1px solid #cbd5e1',
                            background: currentMode === 'call' ? '#ecfdf5' : '#ffffff',
                            color: currentMode === 'call' ? '#047857' : '#475569',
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
                        style={{ background: '#f8fafc', color: '#016139', fontWeight: 700, borderColor: '#a7f3d0' }}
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
                          color: formData.status === 'won' ? '#016139' : formData.status === 'lost' ? '#DC2626' : 'var(--text-heading)'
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
                            background: formData.followupAmPm === 'PM' ? '#DBEAFE' : '#ECFDF5',
                            color: formData.followupAmPm === 'PM' ? '#1E40AF' : '#016139',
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
                            background: formData.followupAmPm === 'PM' ? '#DBEAFE' : '#ECFDF5',
                            color: formData.followupAmPm === 'PM' ? '#1E40AF' : '#016139',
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
