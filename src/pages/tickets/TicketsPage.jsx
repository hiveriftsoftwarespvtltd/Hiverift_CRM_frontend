import { useState, useEffect } from 'react';
import { ticketsAPI, clientsAPI, projectsAPI } from '../../api';
import {
  LifeBuoy,
  Plus,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  ArrowRight,
  ExternalLink,
  User,
  Building2,
  FolderKanban,
  CheckSquare,
  X,
  FileText,
  Send,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Selected Ticket for Details Modal / Drawer
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // New Ticket Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [creating, setCreating] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'TECHNICAL',
    priority: 'MEDIUM',
    client: '',
    project: '',
  });

  useEffect(() => {
    loadTickets();
  }, [statusFilter, priorityFilter, categoryFilter]);

  useEffect(() => {
    loadClientsAndProjects();
  }, []);

  const loadClientsAndProjects = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        clientsAPI.getAll().catch(() => ({ data: [] })),
        projectsAPI.getAll().catch(() => ({ data: [] })),
      ]);
      const cData = cRes.data?.data || cRes.data?.clients || cRes.data || [];
      const pData = pRes.data?.data || pRes.data?.projects || pRes.data || [];
      setClients(Array.isArray(cData) ? cData : []);
      setProjects(Array.isArray(pData) ? pData : []);
    } catch (e) {
      console.warn('Failed to load clients/projects for ticket creation:', e);
    }
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (categoryFilter) params.category = categoryFilter;

      const res = await ticketsAPI.getAll(params);
      const data = res.data?.data || res.data || {};
      const list = data.tickets || (Array.isArray(data) ? data : []);
      setTickets(list);
      setTotalTickets(data.total || list.length);
    } catch (error) {
      console.error('Failed to load tickets:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error Loading Tickets',
        text: error?.response?.data?.message || 'Could not fetch support tickets.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTickets();
  };

  const handleInvestigate = async (ticketId) => {
    try {
      await ticketsAPI.investigate(ticketId);
      Swal.fire({
        icon: 'success',
        title: 'Under Investigation',
        text: 'Ticket has been marked as INVESTIGATING.',
        timer: 1500,
        showConfirmButton: false,
      });
      loadTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (error) {
      Swal.fire('Error', error?.response?.data?.message || 'Failed to update ticket', 'error');
    }
  };

  const handleCreateLinkedTasks = async (ticketId) => {
    try {
      const result = await Swal.fire({
        title: 'Create Linked Tasks?',
        text: 'This will auto-generate a DEV Task and a QA Verification Task linked directly to this ticket in Task Tracker.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#4f46e5',
        confirmButtonText: 'Yes, Create Tasks',
      });

      if (!result.isConfirmed) return;

      const res = await ticketsAPI.createLinkedTasks(ticketId);
      Swal.fire({
        icon: 'success',
        title: 'Tasks Created!',
        text: 'DEV Task and QA Task have been created and attached to this ticket.',
      });
      loadTickets();
      if (selectedTicket?._id === ticketId) {
        const updated = await ticketsAPI.getOne(ticketId);
        setSelectedTicket(updated.data?.data || updated.data);
      }
    } catch (error) {
      Swal.fire('Error', error?.response?.data?.message || 'Failed to create linked tasks', 'error');
    }
  };

  const handleResolve = async (ticketId) => {
    const { value: resolutionNotes } = await Swal.fire({
      title: 'Resolve Ticket',
      input: 'textarea',
      inputLabel: 'Resolution Notes',
      inputPlaceholder: 'Explain how the issue was fixed, release version, or instructions for the client...',
      inputValidator: (value) => {
        if (!value || value.trim().length < 5) {
          return 'Please provide clear resolution notes (at least 5 characters)!';
        }
      },
      showCancelButton: true,
      confirmButtonText: 'Mark as Resolved',
      confirmButtonColor: '#3452FF',
    });

    if (resolutionNotes) {
      try {
        await ticketsAPI.resolve(ticketId, { resolutionNotes });
        Swal.fire({
          icon: 'success',
          title: 'Ticket Resolved',
          text: 'Ticket marked as RESOLVED and client will be notified.',
          timer: 2000,
          showConfirmButton: false,
        });
        loadTickets();
        if (selectedTicket?._id === ticketId) {
          const updated = await ticketsAPI.getOne(ticketId);
          setSelectedTicket(updated.data?.data || updated.data);
        }
      } catch (error) {
        Swal.fire('Error', error?.response?.data?.message || 'Failed to resolve ticket', 'error');
      }
    }
  };

  const handleClose = async (ticketId) => {
    const confirm = await Swal.fire({
      title: 'Close Ticket?',
      text: 'Are you sure you want to officially close this ticket?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Close Ticket',
      confirmButtonColor: '#475569',
    });

    if (confirm.isConfirmed) {
      try {
        await ticketsAPI.close(ticketId);
        Swal.fire('Closed', 'Ticket has been permanently marked as CLOSED.', 'success');
        loadTickets();
        if (selectedTicket?._id === ticketId) {
          const updated = await ticketsAPI.getOne(ticketId);
          setSelectedTicket(updated.data?.data || updated.data);
        }
      } catch (error) {
        Swal.fire('Error', error?.response?.data?.message || 'Failed to close ticket', 'error');
      }
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTicket.title.trim() || !newTicket.description.trim()) {
      Swal.fire('Missing Fields', 'Please enter a ticket title and description.', 'warning');
      return;
    }

    setCreating(true);
    try {
      await ticketsAPI.create({
        title: newTicket.title,
        description: newTicket.description,
        category: newTicket.category,
        priority: newTicket.priority,
        client: newTicket.client || undefined,
        project: newTicket.project || undefined,
      });

      Swal.fire({
        icon: 'success',
        title: 'Ticket Created',
        text: 'Support ticket successfully generated.',
        timer: 1500,
        showConfirmButton: false,
      });

      setShowCreateModal(false);
      setNewTicket({
        title: '',
        description: '',
        category: 'TECHNICAL',
        priority: 'MEDIUM',
        client: '',
        project: '',
      });
      loadTickets();
    } catch (error) {
      Swal.fire('Error', error?.response?.data?.message || 'Failed to create ticket', 'error');
    } finally {
      setCreating(false);
    }
  };

  const openTicketDetails = async (ticket) => {
    try {
      const res = await ticketsAPI.getOne(ticket._id);
      setSelectedTicket(res.data?.data || res.data || ticket);
    } catch (e) {
      setSelectedTicket(ticket);
    }
    setShowDetailModal(true);
  };

  // Stats Counters
  const countOpen = tickets.filter((t) => t.status === 'OPEN').length;
  const countInvestigating = tickets.filter((t) => t.status === 'INVESTIGATING' || t.status === 'ASSIGNED').length;
  const countCritical = tickets.filter((t) => t.priority === 'CRITICAL' || t.priority === 'HIGH').length;
  const countResolved = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  const getPriorityBadge = (p) => {
    switch (p) {
      case 'CRITICAL':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"><Flame size={12} /> CRITICAL</span>;
      case 'HIGH':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300"><AlertTriangle size={12} /> HIGH</span>;
      case 'MEDIUM':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">MEDIUM</span>;
      case 'LOW':
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">LOW</span>;
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'OPEN':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-300">OPEN</span>;
      case 'ASSIGNED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-300">ASSIGNED</span>;
      case 'INVESTIGATING':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-300">INVESTIGATING</span>;
      case 'RESOLVED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 border border-indigo-300">RESOLVED</span>;
      case 'CLOSED':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-300">CLOSED</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{s}</span>;
    }
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header Banner */}
      <div
        className="dashboard-hero-banner"
        style={{ display: 'block', padding: '24px 28px' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="hero-badge-pill">
              <span className="hero-live-dot" />
              <span>CLIENT SUPPORT &amp; SLA DESK</span>
            </div>
            <h1 className="hero-title" style={{ marginTop: 6 }}>
              <LifeBuoy className="text-indigo-300" size={26} />
              <span>Support &amp; Client Tickets</span>
            </h1>
            <p className="hero-subtitle" style={{ maxWidth: 740 }}>
              Manage client issues, SLA resolutions, and auto-dispatch linked DEV &amp; QA tasks.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={loadTickets}
              className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold text-indigo-50 hover:text-white rounded-xl transition cursor-pointer active:scale-95"
              style={{
                background: 'rgba(11, 16, 32, 0.72)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin text-indigo-300' : 'text-indigo-300'} />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-extrabold text-indigo-900 bg-white hover:bg-indigo-50 rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
            >
              <Plus size={15} className="text-indigo-700" />
              Create Ticket
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-slate-200/90 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider dark:text-gray-400">Total Tickets</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 rounded-xl">
              <LifeBuoy size={16} />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2.5">{totalTickets}</p>
          <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Across all clients &amp; projects</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-amber-200/90 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-bold uppercase tracking-wider dark:text-amber-400">Open Tickets</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-600 rounded-xl">
              <Clock size={16} />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-2.5">{countOpen}</p>
          <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Awaiting investigation</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-blue-200/90 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-blue-700">
            <span className="text-[11px] font-bold uppercase tracking-wider dark:text-blue-400">In Progress</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 rounded-xl">
              <AlertTriangle size={16} />
            </div>
          </div>
          <p className="text-2xl font-black text-blue-800 dark:text-blue-400 mt-2.5">{countInvestigating}</p>
          <p className="text-[11px] text-blue-600 font-semibold mt-0.5">Assigned or investigating</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-indigo-200/90 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-indigo-700">
            <span className="text-[11px] font-bold uppercase tracking-wider dark:text-indigo-400">Resolved / Closed</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 rounded-xl">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <p className="text-2xl font-black text-indigo-800 dark:text-indigo-400 mt-2.5">{countResolved}</p>
          <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Delivered to clients</p>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-slate-200/90 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex items-center relative">
          <Search size={16} className="absolute left-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket ID (e.g. TCK-0001), title, or client..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 dark:text-white focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 hover:border-indigo-300 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-slate-700 dark:text-gray-200 outline-none transition-all cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="INVESTIGATING">Investigating</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 hover:border-indigo-300 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-slate-700 dark:text-gray-200 outline-none transition-all cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 hover:border-indigo-300 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-slate-700 dark:text-gray-200 outline-none transition-all cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="TECHNICAL">Technical</option>
            <option value="BUG">Bug</option>
            <option value="BILLING">Billing</option>
            <option value="ACCOUNT">Account</option>
            <option value="FEATURE_REQUEST">Feature Request</option>
            <option value="OTHER">Other</option>
          </select>

          {(search || statusFilter || priorityFilter || categoryFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setPriorityFilter('');
                setCategoryFilter('');
              }}
              className="px-3 py-2 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200/90 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">
            <RefreshCw size={28} className="mx-auto mb-3 animate-spin text-indigo-600" />
            <p className="text-xs font-semibold">Loading tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="py-16 text-center text-slate-500 dark:text-gray-400">
            <LifeBuoy size={44} className="mx-auto mb-3 text-indigo-300 dark:text-indigo-700" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-gray-200">No support tickets found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              No tickets match your filters or no client has submitted tickets yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0B1020] border-b border-indigo-900/60 text-[10px] font-bold text-indigo-100/90 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Subject &amp; Details</th>
                  <th className="py-3.5 px-4">Client &amp; Project</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Linked Tasks</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60 text-sm">
                {tickets.map((t) => {
                  const clientName = t.client?.name || t.client?.company || 'Direct Client';
                  const clientCompany = t.client?.company ? `(${t.client.company})` : '';
                  const projectName = t.project?.name || 'General Support';

                  return (
                    <tr
                      key={t._id}
                      className="hover:bg-indigo-50/40 dark:hover:bg-gray-750/50 transition cursor-pointer"
                      onClick={() => openTicketDetails(t)}
                    >
                      {/* Ticket ID */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-xs text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 px-2.5 py-1 rounded-md border border-indigo-200 inline-block">
                          {t.ticketId || 'TCK-NEW'}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-1">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}
                        </div>
                      </td>

                      {/* Subject & Description */}
                      <td className="py-4 px-4 max-w-xs">
                        <div className="font-semibold text-gray-900 dark:text-white truncate">
                          {t.title || 'Untitled Ticket'}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                          {t.description || 'No description provided.'}
                        </p>
                        <span className="inline-block mt-1 text-[10px] uppercase font-bold text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                          {t.category || 'TECHNICAL'}
                        </span>
                      </td>

                      {/* Client & Project */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-gray-800 dark:text-gray-200">
                          <User size={13} className="text-gray-400" />
                          <span>{clientName}</span>
                        </div>
                        {clientCompany && (
                          <div className="text-[11px] text-gray-400 pl-4">{clientCompany}</div>
                        )}
                        <div className="flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-400 mt-1">
                          <FolderKanban size={13} />
                          <span>{projectName}</span>
                        </div>
                      </td>

                      {/* Priority */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {getPriorityBadge(t.priority)}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {getStatusBadge(t.status)}
                      </td>

                      {/* Linked Tasks */}
                      <td className="py-4 px-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        {t.linkedDevTask || t.linkedQaTask ? (
                          <div className="space-y-1">
                            {t.linkedDevTask && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded">
                                <CheckSquare size={11} /> DEV Task Active
                              </span>
                            )}
                            {t.linkedQaTask && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 px-2 py-0.5 rounded">
                                <CheckCircle2 size={11} /> QA Task Active
                              </span>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleCreateLinkedTasks(t._id)}
                            className="inline-flex items-center gap-1 text-xs text-indigo-700 hover:text-indigo-900 font-medium bg-indigo-50 dark:bg-indigo-950/30 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg transition"
                            title="Auto-generate DEV and QA tasks in Task Tracker"
                          >
                            <Plus size={12} />
                            Create Linked Tasks
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {t.status === 'OPEN' && (
                            <button
                              onClick={() => handleInvestigate(t._id)}
                              className="px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 rounded-lg transition cursor-pointer"
                            >
                              Investigate
                            </button>
                          )}

                          {t.status !== 'RESOLVED' && t.status !== 'CLOSED' && (
                            <button
                              onClick={() => handleResolve(t._id)}
                              className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-lg transition"
                            >
                              Resolve
                            </button>
                          )}

                          {t.status === 'RESOLVED' && (
                            <button
                              onClick={() => handleClose(t._id)}
                              className="px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 rounded-lg transition"
                            >
                              Close
                            </button>
                          )}

                          <button
                            onClick={() => openTicketDetails(t)}
                            className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                            title="View Full Details"
                          >
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Details Modal / Drawer */}
      {showDetailModal && selectedTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700 relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-indigo-700 bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded border border-indigo-200">
                    {selectedTicket.ticketId || 'TCK-DETAIL'}
                  </span>
                  {getPriorityBadge(selectedTicket.priority)}
                  {getStatusBadge(selectedTicket.status)}
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-2">
                  {selectedTicket.title}
                </h2>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {/* Description */}
              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Description</h4>
                <div className="mt-1.5 p-3.5 bg-gray-50 dark:bg-gray-900 rounded-xl text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedTicket.description}
                </div>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-400">Client:</span>
                  <p className="font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                    {selectedTicket.client?.name || selectedTicket.client?.company || 'N/A'}
                  </p>
                  {selectedTicket.client?.email && (
                    <p className="text-gray-500 mt-0.5">{selectedTicket.client.email}</p>
                  )}
                  {selectedTicket.client?.phone && (
                    <p className="text-gray-500">{selectedTicket.client.phone}</p>
                  )}
                </div>

                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-400">Project:</span>
                  <p className="font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                    {selectedTicket.project?.name || 'General Project'}
                  </p>
                  <span className="text-gray-400 mt-2 block">Category:</span>
                  <p className="font-semibold text-indigo-700 dark:text-indigo-400">
                    {selectedTicket.category || 'TECHNICAL'}
                  </p>
                </div>
              </div>

              {/* Resolution Notes (if resolved) */}
              {selectedTicket.resolutionNotes && (
                <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl">
                  <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase">
                    Resolution Notes
                  </span>
                  <p className="text-sm text-indigo-700 dark:text-indigo-200 mt-1">
                    {selectedTicket.resolutionNotes}
                  </p>
                  {selectedTicket.resolvedAt && (
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 block">
                      Resolved on: {new Date(selectedTicket.resolvedAt).toLocaleString()}
                    </span>
                  )}
                </div>
              )}

              {/* Linked Tasks Info */}
              <div className="p-3.5 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl space-y-2">
                <span className="text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase">
                  Linked Engineering Tasks
                </span>
                {selectedTicket.linkedDevTask || selectedTicket.linkedQaTask ? (
                  <div className="space-y-1.5 text-xs">
                    {selectedTicket.linkedDevTask && (
                      <div className="flex items-center justify-between text-indigo-900 dark:text-indigo-200">
                        <span>• DEV: {selectedTicket.linkedDevTask.title || 'Linked Bug Fix Task'}</span>
                        <span className="font-semibold uppercase">{selectedTicket.linkedDevTask.status}</span>
                      </div>
                    )}
                    {selectedTicket.linkedQaTask && (
                      <div className="flex items-center justify-between text-indigo-900 dark:text-indigo-200">
                        <span>• QA: {selectedTicket.linkedQaTask.title || 'Linked Regression QA Task'}</span>
                        <span className="font-semibold uppercase">{selectedTicket.linkedQaTask.status}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-indigo-700 dark:text-indigo-300">
                      No development or QA tasks linked to this ticket yet.
                    </p>
                    <button
                      onClick={() => handleCreateLinkedTasks(selectedTicket._id)}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition"
                    >
                      Generate Linked Tasks
                    </button>
                  </div>
                )}
              </div>

              {/* Ticket History / Timeline */}
              {selectedTicket.timeline && selectedTicket.timeline.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Activity Timeline
                  </h4>
                  <div className="space-y-2 border-l-2 border-gray-200 dark:border-gray-700 ml-2 pl-3">
                    {selectedTicket.timeline.map((act, idx) => (
                      <div key={idx} className="text-xs">
                        <span className="font-bold text-gray-700 dark:text-gray-300">{act.action}</span>
                        {act.note && <span className="text-gray-500 ml-1.5">- {act.note}</span>}
                        <span className="text-[10px] text-gray-400 block mt-0.5">
                          {act.timestamp ? new Date(act.timestamp).toLocaleString() : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700 mt-2">
              <div className="flex items-center gap-2">
                {selectedTicket.status === 'OPEN' && (
                  <button
                    onClick={() => handleInvestigate(selectedTicket._id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition cursor-pointer"
                  >
                    Start Investigation
                  </button>
                )}
                {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                  <button
                    onClick={() => handleResolve(selectedTicket._id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition"
                  >
                    Resolve Ticket
                  </button>
                )}
                {selectedTicket.status === 'RESOLVED' && (
                  <button
                    onClick={() => handleClose(selectedTicket._id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-gray-700 hover:bg-gray-800 rounded-xl transition"
                  >
                    Close Ticket
                  </button>
                )}
              </div>

              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 rounded-xl transition"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 dark:border-gray-700 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Create Support Ticket</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4 pt-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                  Subject / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Booking engine payment gateway timeout error"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="SUPPORT">Support</option>
                    <option value="TECHNICAL">Technical</option>
                    <option value="BUG">Bug</option>
                    <option value="BILLING">Billing</option>
                    <option value="ACCOUNT">Account</option>
                    <option value="FEATURE_REQUEST">Feature Request</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                    Priority
                  </label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                    Client
                  </label>
                  <select
                    value={newTicket.client}
                    onChange={(e) => setNewTicket({ ...newTicket, client: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">Select Client (Optional)</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} {c.company ? `(${c.company})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                    Project
                  </label>
                  <select
                    value={newTicket.project}
                    onChange={(e) => setNewTicket({ ...newTicket, project: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none"
                  >
                    <option value="">Select Project (Optional)</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase mb-1">
                  Description / Reproduction Steps *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detailed description of the issue or feature request..."
                  value={newTicket.description}
                  onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-sm disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

