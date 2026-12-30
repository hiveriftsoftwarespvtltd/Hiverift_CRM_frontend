import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  Plus,
  Search,
  CheckCircle,
  AlertTriangle,
  Clock,
  RotateCcw,
  User,
  Building,
  CheckSquare,
  Layers,
  X,
  Flame,
  ArrowRight,
  ExternalLink,
  FolderKanban,
} from 'lucide-react';
import { ticketsAPI, usersAPI } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import Swal from 'sweetalert2';

export default function SupportTicketsView({ onOpenTaskDetail }) {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase();
  const isSuperAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(userRole);
  const isManager = isSuperAdmin || Boolean(user?.isDepartmentHead) || ['manager', 'head', 'lead'].includes(userRole);

  const [tickets, setTickets] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [activeSubTab, setActiveSubTab] = useState('ALL'); // 'ALL' | 'PENDING' | 'SOLVED'

  // Selected Ticket for Modal View
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Create Ticket Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'TECHNICAL',
    priority: 'MEDIUM',
    slaHours: 24,
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, [priorityFilter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (priorityFilter) params.priority = priorityFilter;
      const res = await ticketsAPI.getAll(params);
      const data = res.data?.data || res.data || {};
      const list = data.tickets || (Array.isArray(data) ? data : []);
      setTickets(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await usersAPI.getAll({ limit: 100 });
      const list = res.data?.data?.users || res.data?.users || (Array.isArray(res.data?.data) ? res.data.data : []);
      setUsersList(Array.isArray(list) ? list : []);
    } catch (e) {
      console.warn('Failed to load users for assignment:', e);
      setUsersList([]);
    }
  };

  // Group Dev Team (Head & Members) vs Other Staff
  const devUsers = usersList.filter((u) => {
    const dept = (u.department || '').toLowerCase();
    const role = (u.role || '').toLowerCase();
    return dept === 'development' || role === 'development' || role === 'tech';
  });

  const devHeads = devUsers.filter(
    (u) =>
      u.isDepartmentHead ||
      (u.role || '').toLowerCase().includes('head') ||
      (u.role || '').toLowerCase().includes('lead') ||
      (u.designation || '').toLowerCase().includes('lead') ||
      (u.designation || '').toLowerCase().includes('head')
  );

  const devMembers = devUsers.filter((u) => !devHeads.some((h) => h._id === u._id));

  const otherUsers = usersList.filter(
    (u) =>
      !devUsers.some((d) => d._id === u._id) &&
      (u.role || '').toLowerCase() !== 'client'
  );

  // Inline Assignment Handler
  const handleInlineAssign = async (ticketId, assignedUserId) => {
    if (!assignedUserId) return;
    const targetUser = usersList.find((u) => u._id === assignedUserId);
    const targetName = targetUser?.name || 'Selected Developer';

    try {
      await ticketsAPI.assign(ticketId, { assignedTo: assignedUserId });
      Swal.fire({
        title: 'Assigned!',
        text: `Ticket assigned to ${targetName}. Status updated to ASSIGNED.`,
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
      fetchTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Assignment failed', 'error');
    }
  };

  // Start Investigation
  const handleStartInvestigation = async (ticketId) => {
    try {
      await ticketsAPI.investigate(ticketId);
      Swal.fire({
        title: 'Investigation Started',
        text: 'Ticket status is now INVESTIGATING.',
        icon: 'info',
        timer: 1400,
        showConfirmButton: false,
      });
      fetchTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Update failed', 'error');
    }
  };

  // Resolve Ticket
  const handleResolveTicket = async (ticketId) => {
    const { value: resolutionNotes } = await Swal.fire({
      title: 'Resolve Ticket',
      input: 'textarea',
      inputLabel: 'Resolution Notes',
      inputPlaceholder: 'Detail the fix, release version, or client communication...',
      inputValidator: (v) => {
        if (!v || v.trim().length < 5) return 'Please provide resolution notes (min 5 chars)!';
      },
      showCancelButton: true,
      confirmButtonText: 'Mark Resolved',
      confirmButtonColor: '#3452FF',
    });

    if (resolutionNotes) {
      try {
        await ticketsAPI.resolve(ticketId, { resolutionNotes });
        Swal.fire({
          title: 'Ticket Resolved',
          text: 'Ticket marked as RESOLVED and resolution notes saved.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
        });
        fetchTickets();
        if (selectedTicket?._id === ticketId) {
          const updated = await ticketsAPI.getOne(ticketId);
          setSelectedTicket(updated.data?.data || updated.data);
        }
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Resolution failed', 'error');
      }
    }
  };

  // Close Ticket
  const handleCloseTicket = async (ticketId) => {
    const confirm = await Swal.fire({
      title: 'Close Ticket?',
      text: 'Are you sure you want to officially mark this ticket as CLOSED?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Close Ticket',
      confirmButtonColor: '#475569',
    });
    if (!confirm.isConfirmed) return;

    try {
      await ticketsAPI.close(ticketId);
      Swal.fire('Closed', 'Ticket is now officially closed.', 'success');
      fetchTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Close failed', 'error');
    }
  };

  // Create Linked Tasks (Workflow 10)
  const handleCreateLinkedTasks = async (ticketId) => {
    const confirm = await Swal.fire({
      title: 'Generate Linked Tasks?',
      text: 'This will auto-generate a DEV Task and a QA Verification Task tied directly to this ticket in Task Tracker.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Create Linked Dev & QA Tasks',
      confirmButtonColor: '#4f46e5',
    });
    if (!confirm.isConfirmed) return;

    try {
      const res = await ticketsAPI.createLinkedTasks(ticketId);
      Swal.fire({
        title: 'Linked Tasks Created!',
        html: `Created Dev Task & QA Task successfully attached to this ticket.`,
        icon: 'success',
      });
      fetchTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to generate linked tasks', 'error');
    }
  };

  // Open Ticket Details
  const handleOpenTicketDetail = async (ticket) => {
    try {
      const res = await ticketsAPI.getOne(ticket._id);
      setSelectedTicket(res.data?.data || res.data || ticket);
    } catch (e) {
      setSelectedTicket(ticket);
    }
    setIsDetailModalOpen(true);
  };

  // Filter by Sub-tab & Search
  const ticketsList = Array.isArray(tickets) ? tickets : [];

  const pendingTickets = ticketsList.filter((t) =>
    ['OPEN', 'ASSIGNED', 'INVESTIGATING', 'ESCALATED'].includes(t.status)
  );

  const solvedTickets = ticketsList.filter((t) =>
    ['RESOLVED', 'CLOSED'].includes(t.status)
  );

  const displayedList = ticketsList.filter((t) => {
    // 1. Tab filter
    if (activeSubTab === 'PENDING' && !['OPEN', 'ASSIGNED', 'INVESTIGATING', 'ESCALATED'].includes(t.status)) {
      return false;
    }
    if (activeSubTab === 'SOLVED' && !['RESOLVED', 'CLOSED'].includes(t.status)) {
      return false;
    }

    // 2. Search filter
    if (!search) return true;
    const q = search.toLowerCase();
    const tId = (t.ticketId || t.ticketNumber || '').toLowerCase();
    const title = (t.title || '').toLowerCase();
    const client = (t.client?.name || t.client?.company || t.customerName || '').toLowerCase();
    const assignee = (t.assignedTo?.name || '').toLowerCase();
    const proj = (t.project?.name || '').toLowerCase();
    return tId.includes(q) || title.includes(q) || client.includes(q) || assignee.includes(q) || proj.includes(q);
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'ASSIGNED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'INVESTIGATING':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'ESCALATED':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'RESOLVED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'CLOSED':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#07090F] via-[#0F172A] to-[#1D35C7] text-white rounded-2xl p-5 border border-indigo-900/60 flex flex-wrap items-center justify-between gap-4 shadow-xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-48 h-48 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-base font-extrabold flex items-center gap-2 text-white">
            <LifeBuoy size={20} className="text-blue-400" />
            Client Support Tickets & Dev Escalations
          </h2>
          <p className="text-xs text-indigo-100/75 mt-1">
            Review client-submitted tickets, assign directly to Dev Team Head / Engineers, and track resolutions.
          </p>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <button
            onClick={fetchTickets}
            className="px-3.5 py-2 bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-indigo-800/60 shadow-xs transition"
          >
            <RotateCcw size={14} className={loading ? 'animate-spin text-indigo-400' : 'text-indigo-400'} /> Sync Tickets
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveSubTab('ALL')}
          className={`p-4 rounded-xl border transition cursor-pointer shadow-xs ${
            activeSubTab === 'ALL'
              ? 'bg-[#07090F] text-white border-indigo-700 ring-2 ring-indigo-600/40 shadow-sm'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase">
            <span>Total Client Tickets</span>
            <LifeBuoy size={16} className={activeSubTab === 'ALL' ? 'text-indigo-400' : 'text-slate-500'} />
          </div>
          <div className="text-2xl font-black mt-2">{ticketsList.length}</div>
          <div className={`text-[10px] mt-0.5 ${activeSubTab === 'ALL' ? 'text-indigo-200/80' : 'text-slate-400'}`}>
            All tickets in system
          </div>
        </div>

        <div
          onClick={() => setActiveSubTab('PENDING')}
          className={`p-4 rounded-xl border transition cursor-pointer shadow-xs ${
            activeSubTab === 'PENDING'
              ? 'bg-amber-600 text-white border-amber-600 ring-2 ring-amber-600'
              : 'bg-white text-slate-800 border-amber-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase">
            <span className={activeSubTab === 'PENDING' ? 'text-white' : 'text-amber-700'}>Pending Tickets</span>
            <Clock size={16} className={activeSubTab === 'PENDING' ? 'text-white' : 'text-amber-600'} />
          </div>
          <div className={`text-2xl font-black mt-2 ${activeSubTab === 'PENDING' ? 'text-white' : 'text-amber-700'}`}>
            {pendingTickets.length}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeSubTab === 'PENDING' ? 'text-amber-100' : 'text-amber-600'}`}>
            Open, Assigned & Investigating
          </div>
        </div>

        <div
          onClick={() => setActiveSubTab('SOLVED')}
          className={`p-4 rounded-xl border transition cursor-pointer shadow-xs ${
            activeSubTab === 'SOLVED'
              ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-600'
              : 'bg-white text-slate-800 border-indigo-200 hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase">
            <span className={activeSubTab === 'SOLVED' ? 'text-white' : 'text-indigo-700'}>Solved / Resolved</span>
            <CheckCircle size={16} className={activeSubTab === 'SOLVED' ? 'text-white' : 'text-indigo-600'} />
          </div>
          <div className={`text-2xl font-black mt-2 ${activeSubTab === 'SOLVED' ? 'text-white' : 'text-indigo-700'}`}>
            {solvedTickets.length}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeSubTab === 'SOLVED' ? 'text-indigo-100' : 'text-indigo-600'}`}>
            Resolved & Verified
          </div>
        </div>

        <div className="p-4 rounded-xl border bg-white text-slate-800 border-rose-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-rose-700">
            <span>Critical / High</span>
            <Flame size={16} className="text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700 mt-2">
            {ticketsList.filter((t) => t.priority === 'CRITICAL' || t.priority === 'HIGH').length}
          </div>
          <div className="text-[10px] text-rose-600 mt-0.5">High SLA priority</div>
        </div>
      </div>

      {/* Sub-Tabs Selector & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveSubTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'ALL'
                ? 'bg-[#07090F] text-white shadow-xs border border-indigo-700/50'
                : 'text-slate-600 hover:bg-indigo-50/60'
            }`}
          >
            All Tickets
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeSubTab === 'ALL' ? 'bg-indigo-500 text-slate-950 font-bold' : 'bg-slate-200'}`}>
              {ticketsList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'PENDING'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            Pending ({pendingTickets.length})
          </button>

          <button
            onClick={() => setActiveSubTab('SOLVED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeSubTab === 'SOLVED'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200'
            }`}
          >
            Solved ({solvedTickets.length})
          </button>
        </div>

        {/* Search & Priority Filter */}
        <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-[220px]">
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ticket ID, subject, client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-white rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 outline-none"
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700">
            <thead className="bg-[#07090F] border-b border-indigo-950 font-bold text-indigo-100 uppercase tracking-wider">
              <tr>
                <th className="p-3">Ticket ID & Subject</th>
                <th className="p-3">Client & Project</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Status</th>
                <th className="p-3">Assign to Dev Team (Head / Dev)</th>
                <th className="p-3">Linked Tasks</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    <RotateCcw size={20} className="mx-auto mb-2 animate-spin text-indigo-600" />
                    Loading client support tickets...
                  </td>
                </tr>
              ) : displayedList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    <LifeBuoy size={36} className="mx-auto mb-2 text-gray-300" />
                    <p className="font-semibold text-gray-600">No support tickets found</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      {activeSubTab === 'PENDING'
                        ? 'All client tickets are currently resolved!'
                        : 'No tickets match the selected filters.'}
                    </p>
                  </td>
                </tr>
              ) : (
                displayedList.map((t) => {
                  const clientName = t.client?.name || t.client?.company || t.customerName || 'Direct Client';
                  const clientCompany = t.client?.company ? `(${t.client.company})` : '';
                  const projectName = t.project?.name || 'General Support';
                  const ticketIdentifier = t.ticketId || t.ticketNumber || 'TCK-0001';
                  const currentAssigneeId = t.assignedTo?._id || t.assignedTo || '';

                  return (
                    <tr
                      key={t._id}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      onClick={() => handleOpenTicketDetail(t)}
                    >
                      {/* Ticket ID & Subject */}
                      <td className="p-3 max-w-xs">
                        <div className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 inline-block">
                          {ticketIdentifier}
                        </div>
                        <div className="font-bold text-slate-900 mt-1 line-clamp-1">
                          {t.title}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}
                        </div>
                      </td>

                      {/* Client & Project */}
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 flex items-center gap-1">
                          <User size={12} className="text-gray-400 shrink-0" />
                          <span>{clientName}</span>
                        </div>
                        {clientCompany && (
                          <div className="text-[10px] text-gray-500 pl-4">{clientCompany}</div>
                        )}
                        <div className="text-[11px] text-indigo-700 font-medium mt-1 flex items-center gap-1">
                          <FolderKanban size={11} className="shrink-0 text-indigo-600" />
                          <span>{projectName}</span>
                        </div>
                      </td>

                      {/* Priority */}
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                            t.priority === 'CRITICAL'
                              ? 'bg-rose-100 text-rose-800 border-rose-300'
                              : t.priority === 'HIGH'
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${getStatusBadge(t.status)}`}>
                          {t.status}
                        </span>
                      </td>

                      {/* DEV Team Assignment Dropdown */}
                      <td className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                          <select
                            value={currentAssigneeId}
                            onChange={(e) => handleInlineAssign(t._id, e.target.value)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border outline-none transition cursor-pointer max-w-[210px] ${
                              currentAssigneeId
                                ? 'bg-indigo-50/90 border-indigo-300 text-indigo-950 font-bold focus:ring-2 focus:ring-indigo-500'
                                : 'bg-amber-50 border-amber-300 text-amber-900 animate-pulse'
                            }`}
                          >
                            <option value="">Select Assignee...</option>

                            {/* Dev Team Members (Head + Engineers) */}
                            <optgroup label="Development Team (Tech)">
                              {devHeads.map((u) => (
                                <option key={u._id} value={u._id}>
                                  [DEV HEAD] {u.name} {u.designation ? `(${u.designation})` : ''}
                                </option>
                              ))}
                              {devMembers.map((u) => (
                                <option key={u._id} value={u._id}>
                                  [DEV] {u.name} {u.designation ? `(${u.designation})` : ''}
                                </option>
                              ))}
                            </optgroup>

                            {/* Other Staff */}
                            {otherUsers.length > 0 && (
                              <optgroup label="Other Staff & Admin">
                                <option value="" disabled>──────────</option>
                                {otherUsers.map((u) => (
                                  <option key={u._id} value={u._id}>
                                    {u.name} ({u.role || u.department})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                        </div>
                      </td>

                      {/* Linked Tasks */}
                      <td className="p-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {t.linkedDevTask || t.linkedQaTask ? (
                          <div className="space-y-1">
                            {t.linkedDevTask && (
                              <button
                                onClick={() => onOpenTaskDetail && onOpenTaskDetail(t.linkedDevTask._id || t.linkedDevTask)}
                                className="px-2 py-0.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded text-[10px] font-bold flex items-center gap-1 border border-blue-200 transition"
                              >
                                <CheckSquare size={11} /> Dev Task Active
                              </button>
                            )}
                            {t.linkedQaTask && (
                              <button
                                onClick={() => onOpenTaskDetail && onOpenTaskDetail(t.linkedQaTask._id || t.linkedQaTask)}
                                className="px-2 py-0.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded text-[10px] font-bold flex items-center gap-1 border border-indigo-200 transition"
                              >
                                <CheckCircle size={11} /> QA Task Active
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleCreateLinkedTasks(t._id)}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 rounded-lg text-[10px] font-bold border border-indigo-200 flex items-center gap-1 transition"
                            title="Auto-generate DEV and QA tasks in Task Tracker"
                          >
                            <Layers size={11} /> Auto-Gen Dev/QA
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {t.status === 'OPEN' && (
                            <button
                              onClick={() => handleStartInvestigation(t._id)}
                              className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-[11px] font-bold border border-purple-200 transition"
                            >
                              Investigate
                            </button>
                          )}

                          {t.status !== 'RESOLVED' && t.status !== 'CLOSED' && (
                            <button
                              onClick={() => handleResolveTicket(t._id)}
                              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[11px] font-bold border border-indigo-200 transition"
                            >
                              Resolve
                            </button>
                          )}

                          {t.status === 'RESOLVED' && (
                            <button
                              onClick={() => handleCloseTicket(t._id)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold border border-slate-300 transition"
                            >
                              Close
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenTicketDetail(t)}
                            className="p-1 text-gray-400 hover:text-indigo-600 rounded hover:bg-gray-100 transition"
                            title="View Full Details"
                          >
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details Modal */}
      {isDetailModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                    {selectedTicket.ticketId || selectedTicket.ticketNumber || 'TCK-0001'}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusBadge(selectedTicket.status)}`}>
                    {selectedTicket.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedTicket.title}</h3>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Description */}
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400">Description</span>
              <div className="mt-1 p-3 bg-gray-50 rounded-xl text-xs text-gray-800 whitespace-pre-wrap">
                {selectedTicket.description || 'No description provided.'}
              </div>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl">
                <span className="text-gray-400 block text-[10px] uppercase font-bold">Client Information</span>
                <p className="font-bold text-gray-800 mt-1">
                  {selectedTicket.client?.name || selectedTicket.customerName || 'N/A'}
                </p>
                {selectedTicket.client?.company && (
                  <p className="text-gray-500 text-[11px]">{selectedTicket.client.company}</p>
                )}
                {selectedTicket.client?.email && (
                  <p className="text-gray-500 text-[11px]">{selectedTicket.client.email}</p>
                )}
              </div>

              <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                <span className="text-indigo-800 block text-[10px] uppercase font-bold">Assigned Developer</span>
                <p className="font-bold text-indigo-900 mt-1">
                  {selectedTicket.assignedTo?.name || 'Unassigned'}
                </p>
                <p className="text-gray-500 text-[11px]">
                  Project: {selectedTicket.project?.name || 'General Support'}
                </p>
              </div>
            </div>

            {/* Resolution Notes */}
            {selectedTicket.resolutionNotes && (
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
                <span className="text-[10px] font-bold text-indigo-800 uppercase block">Resolution Notes</span>
                <p className="text-xs text-indigo-700 mt-1">{selectedTicket.resolutionNotes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2">
                {selectedTicket.status === 'OPEN' && (
                  <button
                    onClick={() => handleStartInvestigation(selectedTicket._id)}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition"
                  >
                    Start Investigation
                  </button>
                )}
                {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                  <button
                    onClick={() => handleResolveTicket(selectedTicket._id)}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition"
                  >
                    Resolve Ticket
                  </button>
                )}
              </div>

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
