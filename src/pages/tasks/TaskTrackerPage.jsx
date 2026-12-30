import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Plus,
  Filter,
  Search,
  Users,
  ShieldCheck,
  Clock,
  Layers,
  FileCheck,
  TrendingUp,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle,
  Eye,
  UserCheck,
  Building,
  BarChart2,
  Bug,
  User,
  Globe,
  Calendar,
  CalendarDays,
  LifeBuoy,
  LayoutGrid,
  List,
  X,
  FilterX,
  ArrowUpRight,
  Edit3,
  Trash2,
  Sparkles,
  FolderKanban,
  PlayCircle,
} from 'lucide-react';
import { tasksAPI, usersAPI, projectsAPI, ticketsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import CreateTaskModal from './components/CreateTaskModal';
import TaskDetailModal from './components/TaskDetailModal';
import SupportTicketsView from './components/SupportTicketsView';
import SearchableSelect from '../../components/common/SearchableSelect';
import ErrorBoundary from '../../components/common/ErrorBoundary';
import Swal from 'sweetalert2';

export default function TaskTrackerPage() {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase();
  const isSuperAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(userRole);
  const isDeptHead = Boolean(user?.isDepartmentHead) || ['manager', 'head', 'lead'].includes(userRole);
  const isSuperAdminOrManager = isSuperAdmin || isDeptHead;
  const userDept = (user?.department || userRole).toLowerCase();

  const [activeTab, setActiveTab] = useState(() => {
    if (!isSuperAdminOrManager) return 'my_work';
    const saved = localStorage.getItem('task_tracker_active_tab');
    if (saved) return saved;
    return 'all_tasks';
  });

  const handleTabChange = (tabId) => {
    if (!isSuperAdminOrManager && tabId !== 'my_work') return;
    setActiveTab(tabId);
    localStorage.setItem('task_tracker_active_tab', tabId);
  };

  const [viewMode, setViewMode] = useState('kanban');

  // Tasks & Data State
  const [tasks, setTasks] = useState([]);
  const tasksList = Array.isArray(tasks) ? tasks : [];
  const [workload, setWorkload] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [deptMetrics, setDeptMetrics] = useState([]);
  const [loading, setLoading] = useState(true);

  // Authority Metrics Overview State
  const [metrics, setMetrics] = useState({
    totalActive: 0,
    todo: 0,
    inProgress: 0,
    blocked: 0,
    submitted: 0,
    rework: 0,
    completed: 0,
    overdue: 0,
    dueToday: 0,
    createdToday: 0,
    unassigned: 0,
    pendingApproval: 0,
  });

  // My Work Sub-Scope: 'assigned' (default for employee) | 'my_work' | 'personal'
  const [myWorkScope, setMyWorkScope] = useState(() => (isSuperAdminOrManager ? 'my_work' : 'assigned'));

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState(() => new URLSearchParams(window.location.search).get('project') || '');
  const [projectsList, setProjectsList] = useState([]);
  const [dateFilter, setDateFilter] = useState('today'); // 'today' | 'yesterday' | 'this_week' | 'custom' | ''
  const [dateTypeFilter, setDateTypeFilter] = useState('created'); // 'created' | 'due' | 'both'
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');

  // Filter employees visible based on logged-in user's role & department
  const visibleUsersList = (Array.isArray(usersList) ? usersList : []).filter((u) => {
    const uDept = (u.department || u.role || '').toLowerCase();
    
    // Department Filter override
    if (departmentFilter) {
      if (departmentFilter === 'development') {
        if (!uDept.includes('dev') && u.role?.toLowerCase() !== 'development') return false;
      } else if (!uDept.includes(departmentFilter)) {
        return false;
      }
    }

    if (isSuperAdmin) return true; // Super Admin sees everyone matching department filter
    if (userDept === uDept) return true;
    if (userDept.includes('dev') && (uDept.includes('dev') || u.role?.toLowerCase() === 'development')) return true;
    if (userDept.includes('sales') && (uDept.includes('sales') || u.role?.toLowerCase() === 'sales')) return true;
    if (userDept.includes('marketing') && uDept.includes('marketing')) return true;
    if (userDept.includes('hr') && uDept.includes('hr')) return true;
    return false;
  });

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [openTicketsCount, setOpenTicketsCount] = useState(0);

  // Admin CRUD operations
  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setIsCreateModalOpen(true);
  };

  const handleDeleteTask = async (taskId, title) => {
    const res = await Swal.fire({
      title: 'Delete Task?',
      text: `Are you sure you want to permanently delete "${title || 'this task'}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
    });

    if (res.isConfirmed) {
      try {
        await tasksAPI.delete(taskId);
        Swal.fire({
          icon: 'success',
          title: 'Deleted',
          text: 'Task removed successfully',
          timer: 1200,
          showConfirmButton: false,
        });
        if (selectedTaskId === taskId) {
          setIsDetailModalOpen(false);
          setSelectedTaskId(null);
        }
        fetchTasks();
        fetchMetrics();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to delete task', 'error');
      }
    }
  };

  // Cross Dept Approval Modal State
  const [approvingTask, setApprovingTask] = useState(null);
  const [selectedAssignee, setSelectedAssignee] = useState('');

  // Drag and Drop State
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Normalize task status helper to canonical 6 lifecycle statuses
  const normalizeTaskStatus = (rawStatus) => {
    if (!rawStatus) return 'TODO';
    const s = String(rawStatus).toUpperCase().trim().replace(/[-\s]/g, '_');
    if (['TODO', 'TO_DO', 'PENDING', 'OPEN', 'DRAFT'].includes(s)) return 'TODO';
    if (['IN_PROGRESS', 'INPROGRESS', 'PROGRESS', 'DOING', 'ACTIVE'].includes(s)) return 'IN_PROGRESS';
    if (['BLOCKED', 'ON_HOLD', 'ONHOLD', 'HOLD', 'PAUSED'].includes(s)) return 'BLOCKED';
    if (['SUBMITTED', 'REVIEW', 'IN_REVIEW', 'UNDER_REVIEW'].includes(s)) return 'SUBMITTED';
    if (['REWORK', 'REWORK_LOOP', 'REVISION', 'REWORK_REQUIRED'].includes(s)) return 'REWORK';
    if (['COMPLETED', 'DONE', 'RESOLVED', 'FINISHED', 'APPROVED'].includes(s)) return 'COMPLETED';
    if (['CANCELLED', 'CLOSED'].includes(s)) return 'CANCELLED';
    return s;
  };

  // Dynamic Deadline Condition: Overdue = due date has passed AND task is not Done
  const isTaskOverdue = (task) => {
    if (!task) return false;
    if (task.isOverdue !== undefined) return Boolean(task.isOverdue);
    const norm = normalizeTaskStatus(task.status);
    if (['COMPLETED', 'DONE', 'CANCELLED'].includes(norm)) return false;
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date();
  };

  const isDueToday = (task) => {
    if (!task || !task.dueDate) return false;
    const due = new Date(task.dueDate);
    const today = new Date();
    return (
      due.getDate() === today.getDate() &&
      due.getMonth() === today.getMonth() &&
      due.getFullYear() === today.getFullYear()
    );
  };

  // Execution Alert: Task has a scheduled start/execution date-time, that time has arrived or passed, and task is still in TODO / Not Started
  const isTaskNotStartedYet = (task) => {
    if (!task || !task.startDate) return false;
    const norm = normalizeTaskStatus(task.status);
    if (['IN_PROGRESS', 'SUBMITTED', 'REWORK', 'COMPLETED', 'DONE', 'CANCELLED'].includes(norm)) {
      return false;
    }
    const start = new Date(task.startDate);
    if (isNaN(start.getTime())) return false;
    return start <= new Date();
  };

  // Canonical 6 Columns with BLOCKED at the end
  const kanbanColumns = [
    { id: 'TODO', title: 'To Do', color: 'border-slate-400', badgeColor: 'bg-slate-200 text-slate-700', icon: Clock, iconColor: 'text-slate-500' },
    { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-blue-500', badgeColor: 'bg-blue-100 text-blue-700', icon: Play, iconColor: 'text-blue-500' },
    { id: 'SUBMITTED', title: 'In Review', color: 'border-purple-500', badgeColor: 'bg-purple-100 text-purple-700', icon: FileCheck, iconColor: 'text-purple-500' },
    { id: 'REWORK', title: 'Rework Required', color: 'border-rose-500', badgeColor: 'bg-rose-100 text-rose-700', icon: RotateCcw, iconColor: 'text-rose-500' },
    { id: 'COMPLETED', title: 'Done', color: 'border-indigo-500', badgeColor: 'bg-indigo-100 text-indigo-700', icon: CheckCircle, iconColor: 'text-indigo-500' },
    { id: 'BLOCKED', title: 'Blocked', color: 'border-amber-500', badgeColor: 'bg-amber-100 text-amber-700', icon: AlertTriangle, iconColor: 'text-amber-500' },
  ];

  const getPriorityBadgeClass = (pri) => getPriorityMeta(pri).bg;

  const handleStatusTransition = async (taskId, targetStatus) => {
    const task = tasksList.find((t) => t._id === taskId);
    if (!task) return;

    const currentNorm = normalizeTaskStatus(task.status);
    if (currentNorm === targetStatus) return;

    // Rule: Reopening Done task requires authorized action and reason
    if (currentNorm === 'COMPLETED') {
      const { value: reason } = await Swal.fire({
        title: 'Reopen Completed Task',
        input: 'textarea',
        inputPlaceholder: 'Enter clear reason for reopening this task...',
        showCancelButton: true,
        inputValidator: (val) => (!val ? 'Reopen reason is required!' : null),
      });
      if (!reason) return;
      try {
        await tasksAPI.reopen(taskId, reason);
        Swal.fire({ icon: 'success', title: 'Task Reopened', timer: 1000, showConfirmButton: false });
        fetchTasks();
        fetchMetrics();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to reopen task', 'error');
        fetchTasks();
      }
      return;
    }

    let payload = { status: targetStatus };

    // Prompt for BLOCKED reason
    if (targetStatus === 'BLOCKED') {
      const { value: reason } = await Swal.fire({
        title: 'Reason Task is Blocked',
        input: 'textarea',
        inputPlaceholder: 'Detail dependency, waiting decision, or blocker...',
        showCancelButton: true,
        inputValidator: (value) => (!value ? 'Blocked reason is required!' : null),
      });
      if (!reason) return;
      payload.blockedReason = reason;
      payload.onHoldReason = reason;
    }

    // Prompt for REWORK notes
    if (targetStatus === 'REWORK') {
      const { value: notes } = await Swal.fire({
        title: 'Return Task for Rework',
        input: 'textarea',
        inputPlaceholder: 'Detail required corrections or revisions...',
        showCancelButton: true,
        inputValidator: (value) => (!value ? 'Rework instructions required!' : null),
      });
      if (!notes) return;
      payload.reworkNotes = notes;
    }

    // Prompt for BUG fix summary if moving to SUBMITTED
    if (targetStatus === 'SUBMITTED' && task.taskType === 'BUG') {
      const { value: formValues } = await Swal.fire({
        title: 'Submit Bug Fix Details',
        html:
          '<div style="text-align:left;font-size:12px;">' +
          '<label style="display:block;font-weight:bold;margin-bottom:4px;">Fix Summary *</label>' +
          '<textarea id="swal-drag-bug-summary" class="swal2-textarea" style="width:100%;height:80px;margin:0 0 10px 0;" placeholder="Detail what code/logic was fixed..."></textarea>' +
          '<label style="display:block;font-weight:bold;margin-bottom:4px;">Git Commit / PR Link (Optional)</label>' +
          '<input id="swal-drag-bug-commit" class="swal2-input" style="width:100%;margin:0;" placeholder="https://github.com/..." />' +
          '</div>',
        showCancelButton: true,
        focusConfirm: false,
        preConfirm: () => {
          const summary = document.getElementById('swal-drag-bug-summary').value;
          const commit = document.getElementById('swal-drag-bug-commit').value;
          if (!summary) {
            Swal.showValidationMessage('Fix summary is required!');
            return false;
          }
          return { bugFixSummary: summary, bugFixCommitLink: commit };
        },
      });
      if (!formValues) return;
      payload.bugFixSummary = formValues.bugFixSummary;
      payload.bugFixCommitLink = formValues.bugFixCommitLink;
    }

    // Gate: Non-superadmin assignees cannot directly complete tasks that require review
    if (targetStatus === 'COMPLETED') {
      const currentUserId = (user?._id || user?.id || '').toString();
      const assignedId = (task.assignedTo?._id || task.assignedTo?.id || task.assignedTo || '').toString();
      if (task.reviewRequired !== false && !isSuperAdminOrManager && currentUserId === assignedId) {
        Swal.fire({
          icon: 'warning',
          title: 'Review Required',
          text: 'This task requires reviewer verification before it can be marked Done. Please move it to "Submitted for Review".',
        });
        return;
      }

      if (isSuperAdminOrManager) {
        const { value: evidence } = await Swal.fire({
          title: 'Approve & Mark Done',
          input: 'textarea',
          inputPlaceholder: 'Optional completion evidence or verification notes...',
          showCancelButton: true,
          confirmButtonText: 'Approve & Mark Done',
        });
        if (evidence === undefined) return;
        if (evidence) payload.completionEvidence = evidence;
      }
    }

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: targetStatus } : t))
    );
    window.dispatchEvent(new CustomEvent('task_status_updated'));

    try {
      await tasksAPI.updateStatus(taskId, payload);
      Swal.fire({
        icon: 'success',
        title: `Task moved to ${targetStatus.replace(/_/g, ' ')}`,
        timer: 1000,
        showConfirmButton: false,
      });
      fetchTasks();
      fetchMetrics();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Status transition failed', 'error');
      fetchTasks();
    }
  };

  const getDepartmentBadgeClass = (dept) => {
    const d = String(dept || '').toLowerCase();
    if (d.includes('admin') || d.includes('manage')) return 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
    if (d.includes('dev')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (d.includes('sales')) return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    if (d.includes('market')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (d.includes('seo') || d.includes('content')) return 'bg-sky-50 text-sky-700 border-sky-200';
    if (d.includes('design') || d.includes('ui')) return 'bg-pink-50 text-pink-700 border-pink-200';
    if (d.includes('hr')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getPriorityMeta = (pri) => {
    const p = String(pri || '').toUpperCase();
    if (p === 'CRITICAL') {
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-600',
        pulse: true,
      };
    }
    if (p === 'HIGH') {
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-200',
        dot: 'bg-amber-500',
        pulse: false,
      };
    }
    if (p === 'MEDIUM') {
      return {
        bg: 'bg-blue-50 text-blue-700 border-blue-200',
        dot: 'bg-blue-500',
        pulse: false,
      };
    }
    return {
      bg: 'bg-slate-100 text-slate-600 border-slate-200',
      dot: 'bg-slate-400',
      pulse: false,
    };
  };

  const renderKanbanCard = (task) => {
    const isDragging = draggedTaskId === task._id;
    const taskOverdue = isTaskOverdue(task);
    const notStartedYet = isTaskNotStartedYet(task);
    const taskDueToday = !taskOverdue && isDueToday(task);
    const completedSubtasks = task.checklist ? task.checklist.filter((c) => c.completed).length : 0;
    const totalSubtasks = task.checklist ? task.checklist.length : 0;
    const checklistPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;
    const priMeta = getPriorityMeta(task.priority);
    const isCreatedToday = (() => {
      if (!task.createdAt) return false;
      const c = new Date(task.createdAt);
      const now = new Date();
      return (
        c.getDate() === now.getDate() &&
        c.getMonth() === now.getMonth() &&
        c.getFullYear() === now.getFullYear()
      );
    })();

    return (
      <div
        key={task._id}
        draggable={true}
        onDragStart={(e) => {
          setDraggedTaskId(task._id);
          e.dataTransfer.setData('text/plain', task._id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDraggedTaskId(null);
          setDragOverColumn(null);
        }}
        onClick={() => handleOpenDetail(task._id)}
        className={`bg-white p-3.5 rounded-2xl border transition-all duration-200 cursor-grab active:cursor-grabbing space-y-2.5 group ${
          isDragging
            ? 'opacity-40 scale-95 border-dashed border-indigo-500 shadow-none'
            : notStartedYet
            ? 'border-amber-400 ring-2 ring-amber-400/70 bg-amber-50/25 shadow-md shadow-amber-100 hover:shadow-lg hover:border-amber-500'
            : 'border-slate-200/90 shadow-xs hover:shadow-lg hover:border-indigo-400/80'
        }`}
      >
        {/* Top: Task ID, Priority, Action */}
        <div className="flex items-center justify-between text-[11px] gap-1.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[10px] border border-slate-200/90">
              {task.taskId || `HR-${(task._id || '').slice(-4).toUpperCase()}`}
            </span>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${priMeta.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${priMeta.dot} ${priMeta.pulse ? 'animate-ping' : ''}`} />
              {task.priority || 'MEDIUM'}
            </span>
            {isCreatedToday && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 border border-indigo-300">
                <Sparkles size={9} className="text-indigo-600" />
                New Today
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {isSuperAdmin && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTask(task);
                  }}
                  className="text-slate-400 hover:text-blue-600 p-1 rounded-md hover:bg-blue-50 transition-colors"
                  title="Edit Task"
                >
                  <Edit3 size={13} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTask(task._id, task.title);
                  }}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition-colors"
                  title="Delete Task"
                >
                  <Trash2 size={13} />
                </button>
              </>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDetail(task._id);
              }}
              className="text-slate-400 hover:text-slate-800 p-1 rounded-md hover:bg-slate-100 transition-colors"
              title="View Details"
            >
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-2 leading-relaxed">
          {task.title}
        </h4>

        {/* Tags Row */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize ${getDepartmentBadgeClass(task.department)}`}>
            {task.department || 'General'}
          </span>

          {(task.clientName || task.client?.name || task.project?.client?.name) && (
            <span
              className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 flex items-center gap-1 max-w-[130px] truncate"
              title={`Client: ${task.clientName || task.client?.name || task.project?.client?.name}`}
            >
              <Building size={9} className="shrink-0" />
              <span className="truncate">{task.clientName || task.client?.name || task.project?.client?.name}</span>
            </span>
          )}

          {task.project && (
            <Link
              to={`/projects/${task.project._id || task.project}`}
              onClick={(e) => e.stopPropagation()}
              className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 flex items-center gap-1 max-w-[140px] truncate transition-colors"
              title={`Project: ${task.project.name || 'View Project'}`}
            >
              <FolderKanban size={9} className="shrink-0 text-blue-600" />
              <span className="truncate">{task.project.name || 'Project'}</span>
            </Link>
          )}

          {notStartedYet && (
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-1 shadow-xs animate-pulse">
              <AlertTriangle size={10} /> NOT STARTED YET
            </span>
          )}

          {taskOverdue && (
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white flex items-center gap-1 shadow-xs animate-pulse">
              <AlertTriangle size={10} /> OVERDUE
            </span>
          )}

          {taskDueToday && (
            <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500 text-white shadow-xs">
              DUE TODAY
            </span>
          )}

          {task.reviewRequired && (
            <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
              Review Req.
            </span>
          )}

          {task.taskType === 'BUG' && (
            <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-0.5">
              <Bug size={10} /> Bug
            </span>
          )}
        </div>

        {/* Progress Bar / Checklist Progress */}
        {totalSubtasks > 0 ? (
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
              <span className="flex items-center gap-1"><CheckSquare size={11} className="text-indigo-600" /> Checklist</span>
              <span className="font-mono text-slate-700">{completedSubtasks}/{totalSubtasks} ({checklistPercent}%)</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${checklistPercent}%` }}
              />
            </div>
          </div>
        ) : task.estimatedHours ? (
          <div className="text-[10px] text-slate-500 font-medium pt-1 flex items-center justify-between bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
            <span className="flex items-center gap-1"><Clock size={11} className="text-blue-500" /> Logged</span>
            <span className="font-mono font-bold text-slate-700">{task.actualHours || 0}h / {task.estimatedHours}h</span>
          </div>
        ) : null}

        {/* Footer: Assignee & Execution Times */}
        <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] text-gray-500">
            <div className="flex items-center gap-1.5 truncate max-w-[150px]">
              <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-slate-900 to-slate-700 text-white flex items-center justify-center text-[9px] font-bold shrink-0 shadow-xs">
                {task.assignedTo?.name ? task.assignedTo.name.charAt(0).toUpperCase() : '?'}
              </div>
              <span className="font-semibold text-slate-700 truncate text-[11px]">
                {task.assignedTo?.name || 'Unassigned'}
              </span>
            </div>

            <div className={`flex items-center gap-1 font-mono text-[10px] shrink-0 ${taskOverdue ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
              <Calendar size={11} className={taskOverdue ? 'text-red-500' : 'text-slate-400'} />
              <span>Due: {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
            </div>
          </div>

          {task.startDate && (
            <div className={`flex items-center justify-between text-[10px] font-mono px-2 py-1 rounded-md border ${
              notStartedYet
                ? 'bg-amber-100/70 border-amber-300 text-amber-900 font-bold'
                : 'bg-slate-50 border-slate-100 text-slate-500'
            }`}>
              <span className="flex items-center gap-1">
                <PlayCircle size={11} className={notStartedYet ? 'text-amber-600 animate-pulse' : 'text-slate-400'} />
                <span>{notStartedYet ? 'Delayed Start:' : 'Starts:'}</span>
              </span>
              <span>
                {new Date(task.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })},{' '}
                {new Date(task.startDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  useEffect(() => {
    fetchTasks();
    fetchWorkloadAndUsers();
    fetchMetrics();
  }, [activeTab, myWorkScope, statusFilter, priorityFilter, typeFilter, employeeFilter, projectFilter, departmentFilter, dateFilter, dateTypeFilter, startDateFilter, endDateFilter]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (typeFilter) params.taskType = typeFilter;
      if (employeeFilter) params.assignedTo = employeeFilter;
      if (projectFilter) params.project = projectFilter;
      if (departmentFilter) params.department = departmentFilter;
      if (dateFilter) params.dateFilter = dateFilter;
      if (dateFilter === 'created_today') {
        params.dateType = 'created';
      } else if (dateFilter === 'custom') {
        params.dateType = dateTypeFilter;
        if (startDateFilter) params.startDate = startDateFilter;
        if (endDateFilter) params.endDate = endDateFilter;
      }

      if (activeTab === 'my_work') {
        params.scope = myWorkScope; // 'my_work' | 'assigned' | 'created' | 'personal'
      } else if (activeTab === 'sales_tasks') {
        params.taskType = 'SALES';
      } else if (activeTab === 'admin_tasks') {
        params.department = 'admin';
      } else if (activeTab === 'cross_dept') {
        params.taskType = 'CROSS_DEPARTMENT';
      } else if (activeTab === 'deliverables') {
        params.taskType = 'MARKETING';
      } else if (activeTab === 'bugs') {
        params.taskType = 'BUG';
      }

      const res = await tasksAPI.getAll(params);
      const list = res.data?.data?.tasks || res.data?.tasks || (Array.isArray(res.data?.data) ? res.data.data : []);
      setTasks(Array.isArray(list) ? list : []);
      window.dispatchEvent(new CustomEvent('task_status_updated'));
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      const metricParams = {};
      if (departmentFilter) metricParams.department = departmentFilter;
      if (employeeFilter) metricParams.assignedTo = employeeFilter;
      if (projectFilter) metricParams.project = projectFilter;
      if (dateFilter) metricParams.dateFilter = dateFilter;
      if (dateFilter === 'custom') {
        if (startDateFilter) metricParams.startDate = startDateFilter;
        if (endDateFilter) metricParams.endDate = endDateFilter;
      }

      const [mRes, dRes, tRes] = await Promise.all([
        tasksAPI.getMetricsOverview(metricParams),
        tasksAPI.getDepartmentMetrics(),
        ticketsAPI.getAll({ status: 'OPEN' }).catch(() => ({ data: { total: 0 } })),
      ]);
      if (mRes.data?.data) setMetrics(mRes.data.data);
      if (dRes.data?.data) setDeptMetrics(Array.isArray(dRes.data.data) ? dRes.data.data : []);
      const tData = tRes.data?.data || tRes.data || {};
      setOpenTicketsCount(tData.total !== undefined ? tData.total : (Array.isArray(tData.tickets) ? tData.tickets.length : 0));
    } catch (e) {
      console.error('Error fetching task metrics:', e);
    }
  };

  const fetchWorkloadAndUsers = async () => {
    try {
      const [wRes, uRes, pRes] = await Promise.all([
        tasksAPI.getWorkloadSummary(),
        usersAPI.getAll({ limit: 100 }),
        projectsAPI.getAll({ limit: 100 }),
      ]);
      const wList = Array.isArray(wRes.data?.data) ? wRes.data.data : Array.isArray(wRes.data) ? wRes.data : [];
      setWorkload(wList);
      const uList = uRes.data?.data?.users || (Array.isArray(uRes.data?.data) ? uRes.data.data : Array.isArray(uRes.data) ? uRes.data : []);
      setUsersList(Array.isArray(uList) ? uList : []);
      const pList = pRes.data?.data?.projects || pRes.data?.projects || (Array.isArray(pRes.data?.data) ? pRes.data.data : []);
      setProjectsList(Array.isArray(pList) ? pList : []);
    } catch (e) {
      console.error(e);
      setWorkload([]);
      setUsersList([]);
      setProjectsList([]);
    }
  };

  const handleOpenDetail = (taskId) => {
    setSelectedTaskId(taskId);
    setIsDetailModalOpen(true);
  };

  // Cross Department Approval Submission
  const handleApproveCrossDept = async (e) => {
    e.preventDefault();
    if (!selectedAssignee) {
      Swal.fire('Validation Error', 'Please select an employee to assign this work to', 'warning');
      return;
    }

    try {
      await tasksAPI.approveCrossDept(approvingTask._id, { assignedTo: selectedAssignee });
      Swal.fire('Approved!', 'Cross-department request approved and task assigned.', 'success');
      setApprovingTask(null);
      setSelectedAssignee('');
      fetchTasks();
      fetchMetrics();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Approval failed', 'error');
    }
  };

  const handleRejectCrossDept = async (task) => {
    const { value: reason } = await Swal.fire({
      title: 'Reject Cross-Department Request',
      input: 'textarea',
      inputPlaceholder: 'Enter rejection reason for the requesting department...',
      showCancelButton: true,
      inputValidator: (val) => (!val ? 'Rejection reason is required!' : null),
    });

    if (reason) {
      try {
        await tasksAPI.rejectCrossDept(task._id, { rejectionReason: reason });
        Swal.fire('Rejected', 'Cross-department request rejected.', 'info');
        fetchTasks();
        fetchMetrics();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Rejection failed', 'error');
      }
    }
  };

  const activeFiltersCount = [
    statusFilter,
    priorityFilter,
    typeFilter,
    departmentFilter,
    employeeFilter,
    dateFilter,
    searchTerm,
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setStatusFilter('');
    setPriorityFilter('');
    setTypeFilter('');
    setDepartmentFilter('');
    setEmployeeFilter('');
    setDateFilter('');
    setDateTypeFilter('created');
    setStartDateFilter('');
    setEndDateFilter('');
    setSearchTerm('');
  };

  const filteredTasks = tasksList.filter((t) => {
    if (!searchTerm) return true;
    return (
      t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.taskId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6 w-full min-w-0 font-sans antialiased">
      
      {/* Top Header & Fast Action Bar */}
      <div className="bg-gradient-to-r from-[#07090F] via-[#0F172A] to-[#1D35C7] rounded-3xl p-6 text-white shadow-xl border border-indigo-900/60 relative overflow-hidden">
        {/* Subtle decorative brand cobalt glow */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-40 -bottom-20 w-48 h-48 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-blue-500/20 text-indigo-200 border border-blue-400/35 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                HIVERIFT CRM 2.0 • WORKFORCE HUB
              </span>
              <span className="text-[11px] text-indigo-200/70 hidden sm:inline">• Centralized Task Engine</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <CheckSquare className="text-blue-400" size={30} />
              Task Tracker & Work Management
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/75 max-w-2xl leading-relaxed">
              Canonical 6-stage lifecycle, cross-department routing, persistent live timers, SLA monitoring & strict role-based audit verification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                fetchTasks();
                fetchWorkloadAndUsers();
                fetchMetrics();
              }}
              className="px-4 py-2.5 bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-100 rounded-xl font-bold text-xs flex items-center gap-2 transition-all border border-indigo-800/60 shadow-sm active:scale-95"
              title="Sync latest records from database"
            >
              <RotateCcw size={15} className={loading ? 'animate-spin text-indigo-400' : 'text-indigo-400'} />
              <span>Sync Records</span>
            </button>

            <Link
              to="/calendar-capacity"
              className="px-4 py-2.5 bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-100 rounded-xl font-bold text-xs flex items-center gap-2 transition-all border border-indigo-800/60 shadow-sm active:scale-95"
            >
              <Calendar size={15} className="text-indigo-400" />
              <span>Calendar & Capacity</span>
            </Link>

            <Link
              to="/tasks/timelogs"
              className="px-4 py-2.5 bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-100 rounded-xl font-bold text-xs flex items-center gap-2 transition-all border border-indigo-800/60 shadow-sm active:scale-95"
            >
              <Clock size={15} className="text-indigo-400" />
              <span>Task Timelogs</span>
            </Link>

            {isSuperAdmin && (
              <button
                onClick={() => {
                  setTaskToEdit(null);
                  setIsCreateModalOpen(true);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-indigo-950/40 transition-all transform hover:-translate-y-0.5 active:scale-95"
              >
                <Plus size={16} className="text-white" /> Create Task / Request
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1. Daily Review Quick Filter Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mr-1">
            <Calendar size={14} className="text-indigo-600" />
            <span>Date:</span>
          </span>
          {[
            { id: 'today', label: 'Today' },
            { id: 'yesterday', label: 'Yesterday' },
            { id: 'this_week', label: 'This Week' },
            { id: 'custom', label: 'Custom Date' },
          ].map((item) => {
            const active = dateFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDateFilter(dateFilter === item.id ? '' : item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          {dateFilter === 'custom' && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <input
                type="date"
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
                className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                title="Start Date"
              />
              <span className="text-slate-400 text-xs">to</span>
              <input
                type="date"
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
                className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                title="End Date"
              />
            </div>
          )}
        </div>

        {/* 2. Employee & Project Dropdowns & Quick Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <Users size={14} className="text-blue-600" />
              <span>Employee:</span>
            </span>
            <select
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 max-w-[200px]"
            >
              <option value="">All Employees</option>
              {visibleUsersList.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} {u.department ? `(${u.department})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <FolderKanban size={14} className="text-purple-600" />
              <span>Project:</span>
            </span>
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-700 max-w-[200px]"
            >
              <option value="">All Projects</option>
              {projectsList.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} {p.projectId ? `(${p.projectId})` : ''}
                </option>
              ))}
            </select>
          </div>

          {(dateFilter || employeeFilter || projectFilter || statusFilter || startDateFilter || endDateFilter) && (
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setEmployeeFilter('');
                setProjectFilter('');
                setStatusFilter('');
                setStartDateFilter('');
                setEndDateFilter('');
              }}
              className="text-xs text-slate-500 hover:text-rose-600 font-semibold px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* 3. Daily Review Summary Cards (Synchronized with Database) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {[
          {
            id: 'CREATED',
            label: 'Tasks Created',
            value: metrics.tasksCreated ?? metrics.createdToday ?? 0,
            icon: Sparkles,
            activeClass: 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-600 shadow-md',
            inactiveClass: 'bg-white text-slate-800 border-indigo-200/90 hover:border-indigo-400',
            iconBg: 'bg-indigo-100 text-indigo-700',
            subLabel: dateFilter === 'yesterday' ? 'Created yesterday' : dateFilter === 'this_week' ? 'Created this week' : dateFilter === 'custom' ? 'In selected range' : dateFilter === 'today' ? 'Created today' : 'All created',
          },
          {
            id: 'COMPLETED',
            label: 'Tasks Completed',
            value: metrics.tasksCompleted ?? metrics.done ?? 0,
            icon: CheckCircle,
            activeClass: 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-600 shadow-md',
            inactiveClass: 'bg-white text-slate-800 border-blue-200/90 hover:border-blue-400',
            iconBg: 'bg-blue-100 text-blue-700',
            subLabel: dateFilter === 'yesterday' ? 'Completed yesterday' : dateFilter === 'this_week' ? 'Completed this week' : dateFilter === 'custom' ? 'Completed in range' : dateFilter === 'today' ? 'Completed today' : 'All completed',
          },
          {
            id: 'PENDING',
            label: 'Tasks Pending',
            value: metrics.tasksPending ?? metrics.totalActive ?? 0,
            icon: Clock,
            activeClass: 'bg-[#07090F] text-white border-indigo-700 ring-2 ring-indigo-600/40 shadow-md',
            inactiveClass: 'bg-white text-slate-800 border-slate-200/90 hover:border-slate-400',
            iconBg: 'bg-slate-100 text-slate-800',
            subLabel: 'Awaiting completion',
          },
          {
            id: 'IN_PROGRESS',
            label: 'Tasks In Progress',
            value: metrics.tasksInProgress ?? metrics.inProgress ?? 0,
            icon: Play,
            activeClass: 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-600 shadow-md',
            inactiveClass: 'bg-white text-slate-800 border-blue-100 hover:border-blue-300',
            iconBg: 'bg-blue-50 text-blue-600',
            subLabel: 'Currently ongoing',
          },
          {
            id: 'OVERDUE',
            label: 'Tasks Overdue',
            value: metrics.tasksOverdue ?? metrics.overdueTasks ?? 0,
            icon: AlertTriangle,
            activeClass: 'bg-red-600 text-white border-red-600 ring-2 ring-red-600 shadow-md',
            inactiveClass: 'bg-red-50/70 text-slate-800 border-red-200 hover:border-red-400',
            iconBg: 'bg-red-100 text-red-600',
            subLabel: 'Missed target due date',
            isPulse: (metrics.tasksOverdue ?? metrics.overdueTasks ?? 0) > 0,
          },
        ].map((card) => {
          const IconComp = card.icon;
          const isSelected = statusFilter === card.id;
          const handleCardClick = () => {
            setStatusFilter(isSelected ? '' : card.id);
          };
          return (
            <div
              key={card.label}
              onClick={handleCardClick}
              className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-xs hover:-translate-y-1 hover:shadow-md flex flex-col justify-between ${
                isSelected ? card.activeClass : card.inactiveClass
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isSelected ? 'opacity-90' : 'text-slate-500'}`}>
                  {card.label}
                </span>
                <span className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/20 text-white' : card.iconBg}`}>
                  <IconComp size={15} className={card.isPulse && !isSelected ? 'animate-bounce' : ''} />
                </span>
              </div>
              <div className="mt-3">
                <div className="text-3xl font-black tracking-tight leading-none">
                  {card.value}
                </div>
                <div className={`text-[10px] font-medium mt-1 ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                  {card.subLabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Granular Sub-Status Chips */}
      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Status Breakdown:</span>
        {[
          { id: '', label: 'All Active', count: metrics.totalActive ?? 0, color: 'text-slate-700 bg-slate-100 hover:bg-slate-200' },
          { id: 'TODO', label: 'To Do', count: metrics.toDo ?? 0, color: 'text-slate-700 bg-slate-100 hover:bg-slate-200' },
          { id: 'SUBMITTED', label: 'In Review', count: metrics.submittedForReview ?? 0, color: 'text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200' },
          { id: 'REWORK', label: 'Rework Required', count: metrics.reworkRequired ?? 0, color: 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200' },
          { id: 'BLOCKED', label: 'Blocked / On Hold', count: metrics.blocked ?? 0, color: 'text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200' },
        ].map((chip) => {
          const active = statusFilter === chip.id && !['CREATED', 'COMPLETED', 'PENDING', 'OVERDUE'].includes(statusFilter);
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => setStatusFilter(active ? '' : chip.id)}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all flex items-center gap-1.5 ${
                active ? 'bg-[#07090F] text-white shadow-xs border border-indigo-600/50' : chip.color
              }`}
            >
              <span>{chip.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${active ? 'bg-white/20 text-white' : 'bg-white/80 text-slate-700 border border-slate-200'}`}>
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Super Admin Reassignment Approval Banner */}
      {isSuperAdminOrManager && tasksList.filter((t) => t.reassignmentStatus === 'PENDING').length > 0 && (
        <div className="bg-gradient-to-r from-[#07090F] via-[#0F172A] to-[#07090F] text-white rounded-2xl p-5 shadow-lg border border-indigo-800/70 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-2 text-indigo-200">
              <UserCheck size={18} className="text-indigo-400" /> Pending Task Transfer Requests (Super Admin Approval Required)
            </h3>
            <span className="bg-indigo-800 text-indigo-100 text-xs font-bold px-2.5 py-0.5 rounded-full border border-indigo-600/50">
              {tasksList.filter((t) => t.reassignmentStatus === 'PENDING').length} Pending
            </span>
          </div>

          <div className="space-y-2">
            {tasksList
              .filter((t) => t.reassignmentStatus === 'PENDING')
              .map((t) => (
                <div key={t._id} className="bg-indigo-950/60 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs border border-indigo-800/60">
                  <div>
                    <span className="font-bold text-white max-w-xs truncate">{t.title}</span> — Transfer from{' '}
                    <span className="text-amber-300 font-bold">{t.assignedTo?.name || 'Unassigned'}</span> to{' '}
                    <span className="text-indigo-300 font-bold">{t.pendingNewAssignee?.name}</span>
                    <div className="text-[11px] text-indigo-300 mt-0.5">
                      Requested by HOD: <span className="font-semibold">{t.reassignmentRequestedBy?.name}</span> | Reason: "{t.reassignmentReason}"
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={async () => {
                        try {
                          await tasksAPI.approveReassign(t._id);
                          Swal.fire('Approved!', 'Task transferred successfully.', 'success');
                          fetchTasks();
                        } catch (err) {
                          Swal.fire('Error', err.response?.data?.message || 'Approval failed', 'error');
                        }
                      }}
                      className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs"
                    >
                      Approve Transfer
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await tasksAPI.rejectReassign(t._id, {});
                          Swal.fire('Rejected', 'Transfer request rejected.', 'info');
                          fetchTasks();
                        } catch (err) {
                          Swal.fire('Error', err.response?.data?.message || 'Rejection failed', 'error');
                        }
                      }}
                      className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg text-xs"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Main Module Navigation Tabs */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-200/80 px-6 bg-slate-50/70">
          <div className="flex gap-2 py-3 overflow-x-auto">
            {[
              ...(isSuperAdminOrManager ? [{ id: 'all_tasks', label: 'Master Overview', icon: Layers, count: metrics.totalActive }] : []),
              { id: 'my_work', label: isSuperAdminOrManager ? 'My Assigned & Created' : 'My Assigned Tasks', icon: CheckSquare },
              ...(isSuperAdminOrManager
                ? [
                    { id: 'sales_tasks', label: 'Sales & Client Orders', icon: TrendingUp, count: tasksList.filter((t) => t.taskType === 'SALES' || (t.department || '').toLowerCase() === 'sales').length },
                    ...(isSuperAdmin ? [{ id: 'admin_tasks', label: 'Admin Work Orders', icon: ShieldCheck, count: tasksList.filter((t) => t.taskType === 'ADMIN' || (t.department || '').toLowerCase() === 'admin').length }] : []),
                    { id: 'bugs', label: 'Bug Tracker & Fixes', icon: Bug, count: tasksList.filter((t) => t.taskType === 'BUG').length },
                    { id: 'tickets', label: 'Client Support Tickets', icon: LifeBuoy, count: openTicketsCount },
                    { id: 'dept_workload', label: 'Department Delegation', icon: Users },
                    { id: 'cross_dept', label: 'Cross-Dept Requests', icon: Building, count: tasksList.filter((t) => t.crossDeptStatus === 'PENDING').length },
                    { id: 'deliverables', label: 'Marketing Deliverables', icon: BarChart2, count: tasksList.filter((t) => t.taskType === 'MARKETING').length },
                  ]
                : []),
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#07090F] text-white shadow-md border border-indigo-600/40 ring-1 ring-indigo-500/20'
                      : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-900'
                  }`}
                >
                  <IconComp size={15} className={isActive ? 'text-indigo-400' : 'text-slate-400'} />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-indigo-500 text-slate-950' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* View Mode Segmented Control */}
          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl py-2">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid size={13} />
              <span>Kanban Board</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'table'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List size={13} />
              <span>Table View</span>
            </button>
          </div>
        </div>

        {/* Sub-Filters for "My Assigned & Created Tasks" */}
        {activeTab === 'my_work' && (
          <div className="flex flex-wrap items-center gap-2 px-6 py-3 bg-slate-100/70 border-b border-slate-200 text-xs">
            <span className="font-bold text-slate-500 uppercase tracking-wider text-[11px] mr-1">View Scope:</span>
            {[
              { id: 'assigned', label: 'Assigned to Me' },
              { id: 'personal', label: 'Personal Tasks (Private)' },
              ...(isSuperAdminOrManager
                ? [
                    { id: 'my_work', label: 'All My Work' },
                    { id: 'created', label: 'Created by Me' },
                  ]
                : []),
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setMyWorkScope(sub.id)}
                className={`px-3.5 py-1.5 rounded-lg font-bold transition-all text-xs ${
                  myWorkScope === sub.id
                    ? 'bg-[#07090F] text-white shadow-xs border border-indigo-600/50'
                    : 'bg-white text-slate-700 hover:bg-indigo-50/60 border border-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
            {myWorkScope === 'personal' && (
              <span className="text-[11px] text-slate-500 italic ml-2">
                Personal tasks are self-managed and excluded from company KPIs.
              </span>
            )}
          </div>
        )}

        {/* Filter Controls Bar */}
        <div className="p-4 bg-white border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-2.5 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search tasks, title, employee, department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-xs rounded-xl border border-gray-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Department Filter - Visible to Super Admin / Managers */}
          {isSuperAdminOrManager && isSuperAdmin && (
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setEmployeeFilter('');
              }}
              className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 outline-none max-w-[170px] bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
            >
              <option value="">All Departments</option>
              <option value="admin">Admin & Operations</option>
              <option value="management">Executive & Management</option>
              <option value="development">Development</option>
              <option value="sales">Sales</option>
              <option value="digital_marketing">Digital Marketing</option>
              <option value="seo">SEO & Content</option>
              <option value="hr">Human Resources</option>
              <option value="design">UI/UX Design</option>
            </select>
          )}

          {/* Searchable Employee Select */}
          {isSuperAdminOrManager && (
            <div className="w-[230px]">
              <SearchableSelect
                options={visibleUsersList.map((u) => ({
                  _id: u._id || u.id,
                  name: `${u.name} (${u.department || u.role})`,
                  department: u.department,
                  role: u.role,
                  email: u.email,
                }))}
                value={employeeFilter}
                onChange={(val) => setEmployeeFilter(val)}
                placeholder="Filter by Employee..."
                searchPlaceholder="Search employee by name, email or role..."
                emptyMessage="No employee found in selected dept"
              />
            </div>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 outline-none bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SUBMITTED">In Review</option>
            <option value="REWORK">Rework</option>
            <option value="COMPLETED">Done</option>
            <option value="BLOCKED">Blocked</option>
            <option value="OVERDUE">Overdue Only</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 outline-none bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>

          {/* Date Filter (Creation / Deadline / Custom Range) */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-gray-200 outline-none bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
          >
            <option value="">All Deadlines & Creation</option>
            <option value="created_today">Created Today</option>
            <option value="today">Due Today</option>
            <option value="this_week">Due This Week</option>
            <option value="this_month">Due This Month</option>
            <option value="this_year">Due This Year</option>
            <option value="custom">Custom Date Range...</option>
          </select>

          {/* Custom Date Inputs */}
          {dateFilter === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <select
                value={dateTypeFilter}
                onChange={(e) => setDateTypeFilter(e.target.value)}
                className="px-2 py-1 text-xs font-bold rounded-lg border border-gray-300 bg-white outline-none text-slate-700"
              >
                <option value="created">Created Date</option>
                <option value="due">Due Date</option>
                <option value="both">Both (Created or Due)</option>
              </select>
              <input
                type="date"
                value={startDateFilter}
                onChange={(e) => setStartDateFilter(e.target.value)}
                className="px-2 py-1 text-xs rounded-lg border border-gray-300 bg-white outline-none"
              />
              <span className="text-[10px] font-bold text-slate-500">to</span>
              <input
                type="date"
                value={endDateFilter}
                onChange={(e) => setEndDateFilter(e.target.value)}
                className="px-2 py-1 text-xs rounded-lg border border-gray-300 bg-white outline-none"
              />
            </div>
          )}

          {/* Reset Filters Button */}
          {activeFiltersCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-rose-200 shadow-xs"
              title="Reset all active filters"
            >
              <FilterX size={14} />
              <span>Reset Filters ({activeFiltersCount})</span>
            </button>
          )}

          <div className="ml-auto text-xs text-slate-500 font-semibold whitespace-nowrap">
            Showing <span className="font-bold text-slate-900">{filteredTasks.length}</span> tasks
          </div>
        </div>

        {/* Tab Content Display */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12 text-slate-500 text-sm">Loading task workspace...</div>
          ) : activeTab === 'tickets' ? (
            <ErrorBoundary title="Support Helpdesk Error">
              <SupportTicketsView onOpenTaskDetail={(tId) => handleOpenDetail(tId)} />
            </ErrorBoundary>
          ) : activeTab === 'dept_workload' ? (
            /* Department Workload & Employee Capacity Matrix */
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-[#07090F] via-[#0F172A] to-[#07090F] text-white rounded-2xl p-5 shadow-sm border border-indigo-900/60">
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <BarChart2 size={18} className="text-indigo-400" /> Department Delegation & Employee Workload Distribution
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Real-time workload metrics aggregated from backend API. Monitor active task load and capacity across employees.
                </p>
              </div>

              {/* Department Aggregated Performance Metrics */}
              {deptMetrics && deptMetrics.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Department Completion & Overdue Overview
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {deptMetrics.map((dm) => (
                      <div key={dm._id} className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs capitalize text-slate-900">{dm._id || 'General'}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {dm.completionRate}% Done
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                          <div className="bg-slate-50 p-1.5 rounded-lg">
                            <span className="text-slate-500 block">Total</span>
                            <span className="font-black text-slate-800 text-xs">{dm.totalTasks}</span>
                          </div>
                          <div className="bg-blue-50 p-1.5 rounded-lg">
                            <span className="text-blue-600 block">Active</span>
                            <span className="font-black text-blue-800 text-xs">{dm.activeTasks}</span>
                          </div>
                          <div className="bg-red-50 p-1.5 rounded-lg">
                            <span className="text-red-600 block">Overdue</span>
                            <span className="font-black text-red-700 text-xs">{dm.overdueTasks}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Workload Summary Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {visibleUsersList.map((u) => {
                  const uId = (u._id || u.id)?.toString();
                  const userWorkloads = workload.filter(
                    (w) => w._id?.assignedTo?.toString() === uId
                  );
                  const totalActive = userWorkloads.reduce((acc, w) => acc + (w.totalTasks || 0), 0);
                  const totalOverdue = userWorkloads.reduce((acc, w) => acc + (w.overdueTasks || 0), 0);
                  const totalEstHours = userWorkloads.reduce((acc, w) => acc + (w.totalEstHours || 0), 0);

                  const capacityColor =
                    totalActive >= 5
                      ? 'bg-red-500/10 text-red-700 border-red-200'
                      : totalActive >= 3
                      ? 'bg-amber-500/10 text-amber-700 border-amber-200'
                      : 'bg-indigo-500/10 text-indigo-700 border-indigo-200';

                  const capacityLabel =
                    totalActive >= 5 ? 'High Load' : totalActive >= 3 ? 'Moderate Load' : 'Optimal Capacity';

                  return (
                    <div
                      key={uId}
                      className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                            {u.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-900 line-clamp-1">{u.name}</div>
                            <div className="text-[10px] text-slate-500 uppercase font-semibold">
                              {u.department || u.role}
                            </div>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${capacityColor}`}>
                          {capacityLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-gray-100">
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <div className="text-[10px] font-bold text-slate-500 uppercase">Active</div>
                          <div className="text-sm font-black text-slate-900">{totalActive}</div>
                        </div>
                        <div className="bg-red-50 p-2 rounded-xl">
                          <div className="text-[10px] font-bold text-red-500 uppercase">Overdue</div>
                          <div className="text-sm font-black text-red-600">{totalOverdue}</div>
                        </div>
                        <div className="bg-blue-50 p-2 rounded-xl">
                          <div className="text-[10px] font-bold text-blue-500 uppercase">Est. Hrs</div>
                          <div className="text-sm font-black text-blue-700">{totalEstHours}h</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tasks List / Kanban below Workload Matrix */}
              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
                  Department Tasks Board
                </h4>
                {viewMode === 'kanban' ? (
                  <div className="flex gap-4 overflow-x-auto pb-4 min-w-full items-start">
                    {kanbanColumns.map((col) => {
                      const columnTasks = filteredTasks.filter((t) => normalizeTaskStatus(t.status) === col.id);
                      const isOver = dragOverColumn === col.id;
                      return (
                        <div
                          key={col.id}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                            if (dragOverColumn !== col.id) setDragOverColumn(col.id);
                          }}
                          onDragLeave={(e) => {
                            if (e.currentTarget.contains(e.relatedTarget)) return;
                            if (dragOverColumn === col.id) setDragOverColumn(null);
                          }}
                          onDrop={async (e) => {
                            e.preventDefault();
                            const tId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                            setDragOverColumn(null);
                            setDraggedTaskId(null);
                            if (tId) await handleStatusTransition(tId, col.id);
                          }}
                          className={`rounded-2xl border-t-4 ${col.color} p-3 min-w-[240px] flex-1 min-h-[480px] flex flex-col space-y-3 shadow-sm transition-all duration-200 ${
                            isOver ? 'ring-2 ring-indigo-500 scale-[1.01] bg-indigo-50/50 shadow-md' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between px-1">
                            <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">{col.title}</span>
                            <span className={`${col.badgeColor || 'bg-white/80 text-slate-700'} text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-200`}>
                              {columnTasks.length}
                            </span>
                          </div>

                          <div className="space-y-3 flex-1 overflow-y-auto">
                            {columnTasks.length === 0 ? (
                              <div className={`h-24 flex items-center justify-center text-[11px] font-medium italic border border-dashed rounded-xl transition-colors ${
                                isOver ? 'border-indigo-400 bg-indigo-50/60 text-indigo-700' : 'border-slate-200/80 text-slate-400'
                              }`}>
                                {isOver ? 'Drop to update status' : 'No tasks'}
                              </div>
                            ) : (
                              columnTasks.map(renderKanbanCard)
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs text-gray-700">
                      <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-600 uppercase">
                        <tr>
                          <th className="p-3">Task Title</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Department</th>
                          <th className="p-3">Assignee</th>
                          <th className="p-3">Priority</th>
                          <th className="p-3">Status</th>
                          <th className="p-3">Due Date</th>
                          <th className="p-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredTasks.map((t) => (
                          <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3">
                              <div className="font-semibold text-gray-900 max-w-sm truncate">{t.title}</div>
                              {(t.clientName || t.client?.name || t.project?.client?.name) && (
                                <div className="text-[10px] text-indigo-700 font-medium flex items-center gap-1 mt-0.5 truncate max-w-xs">
                                  <Building size={10} className="shrink-0" />
                                  <span className="truncate">{t.clientName || t.client?.name || t.project?.client?.name}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 uppercase text-[10px] font-bold text-gray-500">{t.taskType}</td>
                            <td className="p-3 capitalize">{t.department}</td>
                            <td className="p-3 font-medium">{t.assignedTo?.name || 'Unassigned'}</td>
                            <td className="p-3 font-bold">{t.priority}</td>
                            <td className="p-3 font-bold uppercase text-indigo-700">{t.status}</td>
                            <td className="p-3">
                              {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleOpenDetail(t._id)}
                                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                              >
                                View Detail
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'bugs' ? (
            /* Bug Tracker & Resolution Management Table */
            <div className="space-y-4">
              <div className="bg-red-900 text-white rounded-2xl p-5 shadow-sm border border-red-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red-400" /> Bug Tracking & Defect Resolution Queue
                  </h3>
                  <p className="text-xs text-red-200 mt-1">
                    Bugs reported across projects. **Super Admin** and **Development Head** assign developers, monitor resolution notes, and approve fixes.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-slate-900 border-b border-slate-800 font-bold text-slate-300 uppercase">
                    <tr>
                      <th className="p-3">Bug Issue & Project</th>
                      <th className="p-3">Severity</th>
                      <th className="p-3">Reported By</th>
                      <th className="p-3">Assigned Developer</th>
                      <th className="p-3">Fix Status</th>
                      <th className="p-3">Due Date</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-gray-400">
                          No bug reports found.
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((t) => {
                        const isPendingAssignment = !t.assignedTo && (t.crossDeptStatus === 'PENDING' || t.status === 'DRAFT');
                        const isDevHeadOrAdmin = isSuperAdminOrManager && (user?.department?.toLowerCase() === 'development' || isSuperAdminOrManager);

                        return (
                          <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-gray-900 max-w-xs truncate">{t.title}</div>
                              {t.bugEnvironment && (
                                <div className="text-[10px] text-blue-600 font-mono truncate max-w-xs mt-0.5 flex items-center gap-1">
                                  <Globe size={11} className="text-blue-500 shrink-0" />
                                  <span>{t.bugEnvironment}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                  t.bugSeverity === 'CRITICAL'
                                    ? 'bg-red-100 text-red-700 border border-red-200'
                                    : t.bugSeverity === 'HIGH'
                                    ? 'bg-orange-100 text-orange-700 border border-orange-200'
                                    : t.bugSeverity === 'LOW'
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {t.bugSeverity || t.priority || 'MEDIUM'}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="font-medium text-slate-800">{t.createdBy?.name || 'User'}</div>
                              <div className="text-[10px] text-slate-500 uppercase">{t.requestingDepartment || t.department}</div>
                            </td>
                            <td className="p-3 font-semibold">
                              {t.assignedTo ? (
                                <span className="text-slate-900 flex items-center gap-1">
                                  <User size={13} className="text-slate-400" />
                                  <span>{t.assignedTo.name}</span>
                                </span>
                              ) : (
                                <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  Pending Assignment
                                </span>
                              )}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  t.status === 'COMPLETED' || t.bugQaApproved
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : t.status === 'SUBMITTED'
                                    ? 'bg-purple-100 text-purple-700'
                                    : t.status === 'IN_PROGRESS'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {t.bugQaApproved ? 'QA APPROVED & FIXED' : t.status === 'SUBMITTED' ? 'FIX SUBMITTED (REVIEW)' : t.status}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px]">
                              {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </td>
                            <td className="p-3 text-right space-x-2">
                              {isPendingAssignment && isDevHeadOrAdmin && (
                                <button
                                  onClick={() => {
                                    setApprovingTask(t);
                                    const prev = t.pendingNewAssignee?._id || t.pendingNewAssignee || t.assignedTo?._id || t.assignedTo || '';
                                    setSelectedAssignee(prev);
                                  }}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                                >
                                  Assign Developer
                                </button>
                              )}
                              <button
                                onClick={() => handleOpenDetail(t._id)}
                                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold"
                              >
                                View / Fix Bug
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'cross_dept' ? (
            /* Cross Department Requests Management Table */
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-center justify-between">
                <div>
                  <span className="font-bold">Cross-Department Routing Governance:</span> Requester specifies target department. The Target HOD or Manager must approve the request and assign to their employee.
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-600 uppercase">
                    <tr>
                      <th className="p-3">Title & Scope</th>
                      <th className="p-3">Requesting Dept</th>
                      <th className="p-3">Target Dept</th>
                      <th className="p-3">Cross-Dept Status</th>
                      <th className="p-3">Assigned Employee</th>
                      <th className="p-3">Due Date</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-gray-400">
                          No cross-department requests found.
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((t) => (
                        <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-semibold text-gray-900 max-w-xs truncate">{t.title}</td>
                          <td className="p-3 capitalize">{t.requestingDepartment || 'General'}</td>
                          <td className="p-3 capitalize font-bold text-slate-800">{t.targetDepartment}</td>
                          <td className="p-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                t.crossDeptStatus === 'APPROVED'
                                  ? 'bg-indigo-100 text-indigo-700'
                                  : t.crossDeptStatus === 'REJECTED'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {t.crossDeptStatus || 'PENDING'}
                            </span>
                          </td>
                          <td className="p-3 font-medium">{t.assignedTo?.name || 'Pending Assignment'}</td>
                          <td className="p-3">
                            {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </td>
                          <td className="p-3 text-right space-x-2">
                            {t.crossDeptStatus === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => {
                                    setApprovingTask(t);
                                    const prev = t.pendingNewAssignee?._id || t.pendingNewAssignee || t.assignedTo?._id || t.assignedTo || '';
                                    setSelectedAssignee(prev);
                                  }}
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold"
                                >
                                  Approve & Assign
                                </button>
                                <button
                                  onClick={() => handleRejectCrossDept(t)}
                                  className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleOpenDetail(t._id)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'deliverables' ? (
            /* Marketing & Campaign Deliverables Management */
            <div className="space-y-4">
              <div className="bg-purple-900 text-white rounded-2xl p-5 shadow-sm border border-purple-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold flex items-center gap-2">
                    <BarChart2 size={18} className="text-purple-300" /> Marketing Campaigns & Deliverables Queue
                  </h3>
                  <p className="text-xs text-purple-200 mt-1">
                    Manage client deliverables, SEO target keywords, content assets, publication URLs, and campaigns.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="w-full text-left text-xs text-gray-700">
                  <thead className="bg-slate-900 border-b border-slate-800 font-bold text-slate-300 uppercase">
                    <tr>
                      <th className="p-3">Deliverable & Campaign</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Target Keywords</th>
                      <th className="p-3">Budget</th>
                      <th className="p-3">Assignee</th>
                      <th className="p-3">Publication URL</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Due Date</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredTasks.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center py-8 text-gray-400">
                          No marketing deliverables found.
                        </td>
                      </tr>
                    ) : (
                      filteredTasks.map((t) => {
                        const taskOverdue = isTaskOverdue(t);
                        const norm = normalizeTaskStatus(t.status);
                        return (
                          <tr key={t._id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-gray-900 max-w-xs truncate">{t.title}</div>
                              {t.campaignName && (
                                <div className="text-[10px] text-purple-700 font-semibold truncate max-w-xs mt-0.5">
                                  Campaign: {t.campaignName}
                                </div>
                              )}
                            </td>
                            <td className="p-3 capitalize font-medium">{t.department || 'Marketing'}</td>
                            <td className="p-3 font-mono text-[11px] text-slate-600 max-w-xs truncate">
                              {t.targetKeywords || '—'}
                            </td>
                            <td className="p-3 font-mono text-slate-800 font-bold">
                              {t.budget ? `$${Number(t.budget).toLocaleString()}` : '—'}
                            </td>
                            <td className="p-3 font-semibold text-slate-800">
                              {t.assignedTo?.name || 'Unassigned'}
                            </td>
                            <td className="p-3">
                              {t.publicationUrl ? (
                                <a
                                  href={t.publicationUrl.startsWith('http') ? t.publicationUrl : `https://${t.publicationUrl}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-blue-600 hover:underline font-mono text-[11px] max-w-[140px] truncate block"
                                >
                                  {t.publicationUrl}
                                </a>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                                  norm === 'COMPLETED'
                                    ? 'bg-indigo-100 text-indigo-700'
                                    : norm === 'SUBMITTED'
                                    ? 'bg-purple-100 text-purple-700'
                                    : norm === 'IN_PROGRESS'
                                    ? 'bg-blue-100 text-blue-700'
                                    : norm === 'BLOCKED'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {norm.replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-[11px]">
                              <span className={taskOverdue ? 'text-red-600 font-bold' : ''}>
                                {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </span>
                              {taskOverdue && (
                                <span className="block text-[9px] text-red-600 font-extrabold uppercase">Overdue</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleOpenDetail(t._id)}
                                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs"
                              >
                                View Deliverable
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : viewMode === 'kanban' ? (
            /* Kanban Board View with Drag and Drop (Canonical 6 Columns) */
            <div className="flex gap-4 overflow-x-auto pb-4 min-w-full items-start scrollbar-thin">
              {kanbanColumns.map((col) => {
                const columnTasks = filteredTasks.filter((t) => normalizeTaskStatus(t.status) === col.id);
                const isOver = dragOverColumn === col.id;
                const IconComp = col.icon;
                return (
                  <div
                    key={col.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverColumn !== col.id) setDragOverColumn(col.id);
                    }}
                    onDragLeave={(e) => {
                      if (e.currentTarget.contains(e.relatedTarget)) return;
                      if (dragOverColumn === col.id) setDragOverColumn(null);
                    }}
                    onDrop={async (e) => {
                      e.preventDefault();
                      const tId = e.dataTransfer.getData('text/plain') || draggedTaskId;
                      setDragOverColumn(null);
                      setDraggedTaskId(null);
                      if (tId) await handleStatusTransition(tId, col.id);
                    }}
                    className={`rounded-3xl border-t-4 ${col.color} p-3.5 min-w-[260px] flex-1 min-h-[580px] flex flex-col space-y-3.5 bg-slate-50/70 border border-slate-200/80 shadow-xs transition-all duration-200 ${
                      isOver ? 'ring-2 ring-indigo-500 scale-[1.01] bg-indigo-50/70 shadow-lg' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-1.5 font-extrabold text-xs text-slate-900 uppercase tracking-wider">
                        {IconComp && <IconComp size={14} className={col.iconColor} />}
                        <span>{col.title}</span>
                      </div>
                      <span className={`${col.badgeColor} text-[11px] font-black px-2.5 py-0.5 rounded-full border border-slate-200/90 shadow-2xs`}>
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto">
                      {columnTasks.length === 0 ? (
                        <div className={`h-28 flex flex-col items-center justify-center gap-1 text-[11px] font-medium border-2 border-dashed rounded-2xl transition-all ${
                          isOver ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-400 bg-white/40'
                        }`}>
                          <span>{isOver ? 'Drop card here' : 'No tasks in this stage'}</span>
                          {!isOver && <span className="text-[10px] text-slate-400">Drag tasks here to transition</span>}
                        </div>
                      ) : (
                        columnTasks.map(renderKanbanCard)
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Table View with Comprehensive Status and Overdue Indicators */
            <div className="overflow-x-auto border border-slate-200/90 rounded-2xl shadow-xs bg-white">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="bg-slate-900 border-b border-slate-800 font-bold text-slate-300 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3.5 pl-4">Task ID</th>
                    <th className="p-3.5">Title & Acceptance Scope</th>
                    <th className="p-3.5">Type</th>
                    <th className="p-3.5">Department</th>
                    <th className="p-3.5">Assignee</th>
                    <th className="p-3.5">Priority</th>
                    <th className="p-3.5">Lifecycle Status</th>
                    <th className="p-3.5">Created Date</th>
                    <th className="p-3.5">Due Date</th>
                    <th className="p-3.5 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-12 text-slate-400 font-medium">
                        No tasks match the active filters or scope.
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((t) => {
                      const norm = normalizeTaskStatus(t.status);
                      const taskOverdue = isTaskOverdue(t);
                      const notStartedYet = isTaskNotStartedYet(t);
                      const pri = getPriorityMeta(t.priority);
                      return (
                        <tr
                          key={t._id}
                          className={`transition-colors ${
                            notStartedYet
                              ? 'bg-amber-50/40 hover:bg-amber-50/70 border-l-4 border-l-amber-500'
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className="p-3.5 pl-4 font-mono font-bold text-slate-700 text-[11px]">
                            {t.taskId || `HR-${(t._id || '').slice(-4).toUpperCase()}`}
                          </td>
                          <td className="p-3.5">
                            <div className="font-bold text-slate-900 max-w-sm truncate hover:text-indigo-700 cursor-pointer flex items-center gap-1.5" onClick={() => handleOpenDetail(t._id)}>
                              <span>{t.title}</span>
                              {t.clientApproved && (
                                <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-300 px-1.5 py-0.2 rounded-full shrink-0">
                                  <CheckCircle size={10} className="text-indigo-700" />
                                  <span>Client Approved</span>
                                </span>
                              )}
                            </div>
                            {t.project && (
                              <Link
                                to={`/projects/${t.project._id || t.project}`}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 hover:text-blue-900 hover:underline mt-0.5 truncate max-w-sm"
                              >
                                <FolderKanban size={10} className="shrink-0 text-blue-600" />
                                <span className="truncate">{t.project.name || 'Project'}</span>
                              </Link>
                            )}
                            {t.acceptanceCriteria && (
                              <div className="text-[10px] text-indigo-700 truncate max-w-sm mt-0.5 font-medium">
                                AC: {t.acceptanceCriteria}
                              </div>
                            )}
                          </td>
                          <td className="p-3.5 uppercase text-[10px] font-bold text-slate-500">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] border border-slate-200 font-bold">
                              {t.taskType || 'GENERAL'}
                            </span>
                          </td>
                          <td className="p-3.5 capitalize">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getDepartmentBadgeClass(t.department)}`}>
                              {t.department || 'General'}
                            </span>
                          </td>
                          <td className="p-3.5 font-medium">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-slate-900 to-slate-700 text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-2xs">
                                {t.assignedTo?.name ? t.assignedTo.name.charAt(0).toUpperCase() : '?'}
                              </div>
                              <span className="font-semibold text-slate-800">{t.assignedTo?.name || 'Unassigned'}</span>
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${pri.bg}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${pri.dot}`} />
                              {t.priority || 'MEDIUM'}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                  norm === 'COMPLETED'
                                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                    : norm === 'IN_PROGRESS'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : norm === 'BLOCKED'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : norm === 'SUBMITTED'
                                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                    : norm === 'REWORK'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : 'bg-slate-100 text-slate-800 border border-slate-200'
                                }`}
                              >
                                {norm.replace(/_/g, ' ')}
                              </span>
                              {notStartedYet && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-amber-500 text-white uppercase shadow-2xs animate-pulse">
                                  Not Started Yet
                                </span>
                              )}
                              {taskOverdue && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-red-600 text-white uppercase shadow-2xs animate-pulse">
                                  Overdue
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                          </td>
                          <td className={`p-3.5 font-mono text-[11px] whitespace-nowrap ${taskOverdue ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                            {t.startDate && (
                              <div className={`text-[10px] ${notStartedYet ? 'text-amber-700 font-bold' : 'text-slate-400'}`}>
                                Start: {new Date(t.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </div>
                            )}
                            <div>Due: {new Date(t.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                          </td>
                          <td className="p-3.5 pr-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {isSuperAdmin && (
                                <>
                                  <button
                                    onClick={() => handleEditTask(t)}
                                    className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit Task"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTask(t._id, t.title)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                    title="Delete Task"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleOpenDetail(t._id)}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                              >
                                Open Details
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
          )}
        </div>
      </div>

      {/* Target Department Employee Selection Approval Modal */}
      {approvingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Approve & Assign Cross-Dept Task</h3>
            <p className="text-xs text-slate-500">
              Request from <span className="font-bold text-slate-800">{approvingTask.requestingDepartment}</span> for{' '}
              <span className="font-bold text-slate-800">{approvingTask.targetDepartment}</span>.
            </p>

            <form onSubmit={handleApproveCrossDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Select Employee in your Department <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={selectedAssignee}
                  onChange={(e) => setSelectedAssignee(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="">-- Choose Assignee in Target Department --</option>
                  {usersList
                    .filter((u) => !approvingTask?.targetDepartment || (u.department || u.role || '').toLowerCase() === approvingTask.targetDepartment.toLowerCase())
                    .map((u) => (
                      <option key={u._id || u.id} value={u._id || u.id}>
                        {u.name} ({u.role} {u.isDepartmentHead ? '- HOD' : ''})
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApprovingTask(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-300 text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                >
                  Approve & Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {isCreateModalOpen && (
        <CreateTaskModal
          key={taskToEdit ? `edit-${taskToEdit._id}` : 'create-new-task'}
          isOpen={isCreateModalOpen}
          taskToEdit={taskToEdit}
          onClose={() => {
            setIsCreateModalOpen(false);
            setTaskToEdit(null);
          }}
          onRefresh={() => {
            fetchTasks();
            fetchMetrics();
          }}
        />
      )}

      {/* Detail & Execution Drawer/Modal */}
      <TaskDetailModal
        taskId={selectedTaskId}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedTaskId(null);
        }}
        onRefresh={() => {
          fetchTasks();
          fetchMetrics();
        }}
        onEditTask={handleEditTask}
      />
    </div>
  );
}
