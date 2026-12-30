import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Search,
  Filter,
  Download,
  Calendar,
  CalendarDays,
  User,
  FolderKanban,
  CheckSquare,
  AlertCircle,
  Play,
  RotateCcw,
  Trash2,
  Eye,
  FilterX,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { tasksAPI, usersAPI, projectsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import SearchableSelect from '../../components/common/SearchableSelect';
import TaskDetailModal from './components/TaskDetailModal';
import PaginationControls from '../../components/common/PaginationControls';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

export default function TaskTimelogsPage() {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase();
  const isSuperAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(userRole);

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usersList, setUsersList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [dateFilter, setDateFilter] = useState(''); // '' | 'today' | 'this_week' | 'this_month' | 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Selected task modal
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    fetchUsersAndProjects();
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [employeeFilter, projectFilter, dateFilter, startDate, endDate]);

  const fetchUsersAndProjects = async () => {
    try {
      const [uRes, pRes] = await Promise.all([
        usersAPI.getAll({ limit: 1000 }),
        projectsAPI.getAll({ limit: 1000 }),
      ]);
      setUsersList(uRes.data?.data?.users || uRes.data?.users || []);
      setProjectsList(pRes.data?.data?.projects || pRes.data?.projects || []);
    } catch (e) {
      console.warn('Failed to load users/projects for timelogs:', e);
    }
  };

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const params = {};
      if (employeeFilter) params.userId = employeeFilter;
      if (projectFilter) params.projectId = projectFilter;
      if (dateFilter) params.dateFilter = dateFilter;
      if (dateFilter === 'custom') {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }
      const res = await tasksAPI.getTimeEntries(params);
      setEntries(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      console.error('Failed to fetch timelogs:', err);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    const confirm = await Swal.fire({
      title: 'Delete Timelog?',
      text: 'Are you sure you want to delete this recorded work session?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });
    if (!confirm.isConfirmed) return;

    try {
      await tasksAPI.deleteTimeEntry(entryId);
      Swal.fire({ icon: 'success', title: 'Deleted', text: 'Timelog removed successfully', timer: 1200, showConfirmButton: false });
      fetchEntries();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to delete timelog', 'error');
    }
  };

  // Client-side search filtering
  const filteredEntries = useMemo(() => {
    if (!searchTerm.trim()) return entries;
    const term = searchTerm.toLowerCase();
    return entries.filter((e) => {
      const taskTitle = e.task?.title?.toLowerCase() || '';
      const taskId = e.task?.taskId?.toLowerCase() || '';
      const userName = e.user?.name?.toLowerCase() || '';
      const projName = e.project?.name?.toLowerCase() || '';
      const notes = e.notes?.toLowerCase() || '';
      return (
        taskTitle.includes(term) ||
        taskId.includes(term) ||
        userName.includes(term) ||
        projName.includes(term) ||
        notes.includes(term)
      );
    });
  }, [entries, searchTerm]);

  // Overall KPI metrics
  const metrics = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), diff).getTime();

    let totalSeconds = 0;
    let todaySeconds = 0;
    let weekSeconds = 0;
    let activeTimersCount = 0;

    entries.forEach((e) => {
      const dur = e.durationSeconds || 0;
      totalSeconds += dur;
      if (e.isLive) activeTimersCount++;

      const entryTime = new Date(e.startTime || e.createdAt).getTime();
      if (entryTime >= startOfToday) {
        todaySeconds += dur;
      }
      if (entryTime >= startOfWeek) {
        weekSeconds += dur;
      }
    });

    const formatHours = (secs) => {
      const hrs = (secs / 3600).toFixed(1);
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      return { decimal: hrs, formatted: `${h}h ${m}m` };
    };

    return {
      total: formatHours(totalSeconds),
      today: formatHours(todaySeconds),
      week: formatHours(weekSeconds),
      activeTimers: activeTimersCount,
    };
  }, [entries]);

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / pageSize) || 1;
  const paginatedEntries = filteredEntries.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExportExcel = () => {
    if (filteredEntries.length === 0) {
      Swal.fire('Empty', 'No timelogs to export', 'info');
      return;
    }
    const exportData = filteredEntries.map((e) => ({
      'Task ID': e.task?.taskId || 'N/A',
      'Task Title': e.task?.title || 'N/A',
      'Task Status': e.task?.status || 'N/A',
      'Employee Name': e.user?.name || 'N/A',
      'Employee Email': e.user?.email || 'N/A',
      'Department': e.user?.department || 'N/A',
      'Project': e.project?.name || 'N/A',
      'Date': e.startTime ? new Date(e.startTime).toLocaleDateString() : 'N/A',
      'Start Time': e.startTime ? new Date(e.startTime).toLocaleTimeString() : 'N/A',
      'End Time': e.endTime ? new Date(e.endTime).toLocaleTimeString() : (e.isLive ? 'Running Live' : 'N/A'),
      'Duration (Hours)': Number(((e.durationSeconds || 0) / 3600).toFixed(2)),
      'Duration Formatted': `${Math.floor((e.durationSeconds || 0) / 3600)}h ${Math.floor(((e.durationSeconds || 0) % 3600) / 60)}m`,
      'Notes / Activity': e.notes || '',
      'Status': e.isLive ? 'Live Running' : 'Completed',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Task Timelogs');
    XLSX.writeFile(workbook, `Task_Timelogs_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setEmployeeFilter('');
    setProjectFilter('');
    setDateFilter('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
  };

  const formatDurationBadge = (seconds) => {
    const s = seconds || 0;
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div
        className="dashboard-hero-banner"
        style={{ display: 'block', padding: '24px 28px' }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="hero-badge-pill">
                <span className="hero-live-dot" />
                <span>WORK TIME AUDIT</span>
              </span>
              <Link
                to="/task-tracker"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-200 hover:text-white transition-colors"
              >
                <ArrowLeft size={13} /> Back to Task Tracker
              </Link>
            </div>
            <h1 className="hero-title" style={{ marginTop: 6 }}>
              <Clock className="text-indigo-300" size={26} />
              <span>Task Timelogs &amp; Hours</span>
            </h1>
            <p className="hero-subtitle" style={{ maxWidth: 740 }}>
              Complete organization-wide audit trail of live timers, work durations, and employee task commitments.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleExportExcel}
              className="px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 text-xs font-extrabold rounded-xl flex items-center gap-2 transition-all shadow-md cursor-pointer active:scale-95"
            >
              <Download size={15} className="text-indigo-700" /> Export to Excel
            </button>
            <Link
              to="/task-tracker"
              className="px-4 py-2.5 text-indigo-50 hover:text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all active:scale-95"
              style={{
                background: 'rgba(11, 16, 32, 0.72)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              <CheckSquare size={15} className="text-indigo-300" /> Kanban Board
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Tracked</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-slate-900">{metrics.total.formatted}</div>
            <div className="text-[11px] text-slate-500 font-semibold mt-0.5">({metrics.total.decimal} hours)</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-blue-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Today Logged</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
              <Calendar size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-blue-800">{metrics.today.formatted}</div>
            <div className="text-[11px] text-blue-600 font-semibold mt-0.5">({metrics.today.decimal} hours)</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-indigo-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">This Week</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <CalendarDays size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-indigo-900">{metrics.week.formatted}</div>
            <div className="text-[11px] text-indigo-600 font-semibold mt-0.5">({metrics.week.decimal} hours)</div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Live Timers</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Play size={16} className={metrics.activeTimers > 0 ? 'animate-pulse text-amber-600' : ''} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-800">{metrics.activeTimers}</div>
            <div className="text-[11px] text-amber-600 font-semibold mt-0.5">Session(s) currently running</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              type="text"
              placeholder="Search by task title, task code, employee, notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            />
          </div>

          {/* Employee Filter */}
          {isSuperAdmin && (
            <div className="w-56">
              <SearchableSelect
                options={[
                  { value: '', label: 'All Employees' },
                  ...usersList.map((u) => ({
                    value: u._id,
                    label: `${u.name} (${u.department || u.role || 'Staff'})`,
                  })),
                ]}
                value={employeeFilter}
                onChange={setEmployeeFilter}
                placeholder="Filter by Employee"
              />
            </div>
          )}

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 hover:border-indigo-300 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-slate-700 outline-none transition-all cursor-pointer"
          >
            <option value="">All Projects</option>
            {projectsList.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Date Filter Preset */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 hover:border-indigo-300 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-slate-700 outline-none transition-all cursor-pointer"
          >
            <option value="">All Deadlines / Dates</option>
            <option value="today">Today's Sessions</option>
            <option value="this_week">This Week's Sessions</option>
            <option value="this_month">This Month's Sessions</option>
            <option value="custom">Custom Date Range</option>
          </select>

          {(searchTerm || employeeFilter || projectFilter || dateFilter || startDate || endDate) && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title="Reset all filters"
            >
              <FilterX size={15} /> Reset
            </button>
          )}
        </div>

        {/* Custom Date Range Row */}
        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-600">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            />
            <span className="text-xs font-semibold text-slate-600">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            />
          </div>
        )}
      </div>

      {/* Timelogs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs font-semibold">Loading timelogs...</p>
          </div>
        ) : paginatedEntries.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <Clock size={36} className="mx-auto text-indigo-300" />
            <h3 className="text-sm font-bold text-slate-700">No Timelogs Found</h3>
            <p className="text-xs text-slate-400">Try adjusting your filters or search term to see records.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[#0B1020] border-b border-indigo-900/60 text-indigo-100/90 uppercase text-[10px] tracking-wider font-bold">
                <tr>
                  <th className="p-3.5 pl-5">Employee</th>
                  <th className="p-3.5">Task / Work Item</th>
                  <th className="p-3.5">Project</th>
                  <th className="p-3.5">Date & Time Range</th>
                  <th className="p-3.5 text-center">Duration</th>
                  <th className="p-3.5">Activity Notes</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedEntries.map((entry) => {
                  const userName = entry.user?.name || 'Unknown User';
                  const userDept = entry.user?.department || entry.user?.role || '';
                  const durationFormatted = formatDurationBadge(entry.durationSeconds);
                  const isLive = entry.isLive;

                  return (
                    <tr key={entry._id} className="hover:bg-indigo-50/40 transition-colors">
                      {/* Employee */}
                      <td className="p-3.5 pl-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-800 to-blue-700 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-xs">
                            {userName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{userName}</div>
                            <div className="text-[10px] text-slate-400 capitalize">{userDept}</div>
                          </div>
                        </div>
                      </td>

                      {/* Task */}
                      <td className="p-3.5 max-w-xs">
                        {entry.task ? (
                          <div
                            onClick={() => {
                              setSelectedTaskId(entry.task._id || entry.task);
                              setIsDetailModalOpen(true);
                            }}
                            className="cursor-pointer group"
                          >
                            <span className="font-mono text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded mr-1.5">
                              {entry.task.taskId || 'TASK'}
                            </span>
                            <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                              {entry.task.title}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Direct Project Session</span>
                        )}
                      </td>

                      {/* Project */}
                      <td className="p-3.5">
                        {entry.project?.name ? (
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 text-[11px]">
                            {entry.project.name}
                          </span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>

                      {/* Date & Time Range */}
                      <td className="p-3.5">
                        <div className="font-medium text-slate-800 text-[11px]">
                          {entry.startTime ? new Date(entry.startTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {entry.startTime ? new Date(entry.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          {' → '}
                          {entry.endTime ? new Date(entry.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (isLive ? 'Running...' : 'Done')}
                        </div>
                      </td>

                      {/* Duration */}
                      <td className="p-3.5 text-center">
                        <span className="inline-flex items-center gap-1 font-mono font-black text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-900 border border-slate-200">
                          <Clock size={11} className="text-indigo-600" />
                          {durationFormatted}
                        </span>
                      </td>

                      {/* Activity Notes */}
                      <td className="p-3.5 max-w-sm">
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                          {entry.notes || <span className="text-slate-400 italic">No notes provided</span>}
                        </p>
                      </td>

                      {/* Status */}
                      <td className="p-3.5 text-center">
                        {isLive ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> LIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            COMPLETED
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {entry.task && (
                            <button
                              onClick={() => {
                                setSelectedTaskId(entry.task._id || entry.task);
                                setIsDetailModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="View Task Details"
                            >
                              <Eye size={14} />
                            </button>
                          )}
                          {isSuperAdmin && (
                            <button
                              onClick={() => handleDeleteEntry(entry._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Timelog"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredEntries.length > pageSize && (
          <div className="p-4 border-t border-slate-100">
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedTaskId(null);
          }}
          onRefresh={fetchEntries}
        />
      )}
    </div>
  );
}
