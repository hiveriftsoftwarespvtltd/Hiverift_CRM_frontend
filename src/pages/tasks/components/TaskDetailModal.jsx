import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Square,
  CheckCircle,
  Clock,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  User,
  Building,
  Calendar,
  FileText,
  History,
  CheckSquare,
  MessageSquare,
  UserCheck,
  UserPlus,
  ArrowRight,
  Paperclip,
  Send,
  Trash2,
  ExternalLink,
  Plus,
  Phone,
  Mail,
  Copy,
  Edit3,
  FolderKanban,
  BarChart2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { tasksAPI, usersAPI } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import Swal from 'sweetalert2';

export default function TaskDetailModal({ taskId, isOpen, onClose, onRefresh, onEditTask }) {
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  // Timelogs State
  const [timelogs, setTimelogs] = useState([]);
  const [timelogsLoading, setTimelogsLoading] = useState(false);
  const [showManualLogModal, setShowManualLogModal] = useState(false);
  const [manualHours, setManualHours] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualNotes, setManualNotes] = useState('');
  const [loggingManualTime, setLoggingManualTime] = useState(false);

  // Comments & Attachments State
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Live Backend Timer State (persisted across page refresh & browser reconnection)
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [activeTimerId, setActiveTimerId] = useState(null);
  const [otherActiveTask, setOtherActiveTask] = useState(null);

  // Sync with Backend Active Timer on mount or task change
  useEffect(() => {
    if (!taskId || !isOpen) return;
    syncActiveTimer();
  }, [isOpen, taskId]);

  const syncActiveTimer = async () => {
    try {
      const res = await tasksAPI.getActiveTimer();
      const active = res.data?.data?.activeTimer;
      const elapsed = res.data?.data?.elapsedSeconds || 0;

      if (active) {
        setActiveTimerId(active._id);
        const activeTaskId = (active.task?._id || active.task)?.toString();

        if (activeTaskId === taskId?.toString()) {
          setOtherActiveTask(null);
          setTimerSeconds(elapsed);
          if (active.isLive) {
            setIsTimerRunning(true);
            setIsTimerPaused(false);
          } else {
            setIsTimerRunning(false);
            setIsTimerPaused(true);
          }
        } else {
          // Timer active on a different task
          setOtherActiveTask(active.task?.title || 'Another Task');
          setIsTimerRunning(false);
          setIsTimerPaused(false);
          setTimerSeconds(0);
        }
      } else {
        setActiveTimerId(null);
        setOtherActiveTask(null);
        setIsTimerRunning(false);
        setIsTimerPaused(false);
        setTimerSeconds(0);
      }
    } catch (e) {
      console.warn('Failed to sync active timer:', e);
    }
  };

  // Live seconds ticker when running
  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  useEffect(() => {
    if (isOpen && taskId) {
      fetchTaskDetail();
      fetchTimelogs();
    }
  }, [isOpen, taskId]);

  const fetchTimelogs = async () => {
    if (!taskId) return;
    setTimelogsLoading(true);
    try {
      const res = await tasksAPI.getTimeEntries({ taskId });
      setTimelogs(res.data?.data || []);
    } catch (err) {
      console.error('Error loading task timelogs:', err);
    } finally {
      setTimelogsLoading(false);
    }
  };

  const fetchTaskDetail = async () => {
    setLoading(true);
    try {
      const [res, auditRes, uRes] = await Promise.all([
        tasksAPI.getOne(taskId),
        tasksAPI.getAuditTrail(taskId),
        usersAPI.getAll({ limit: 100 }),
      ]);
      setTask(res.data?.data || res.data || null);
      const aList = auditRes.data?.data || (Array.isArray(auditRes.data) ? auditRes.data : []);
      setAuditLogs(Array.isArray(aList) ? aList : []);
      const uList = uRes.data?.data?.users || uRes.data?.users || (Array.isArray(uRes.data?.data) ? uRes.data.data : []);
      setUsersList(Array.isArray(uList) ? uList : []);
    } catch (err) {
      console.error('Error loading task detail:', err);
      setAuditLogs([]);
      setUsersList([]);
    } finally {
      setLoading(false);
    }
  };

  // Workflow 2 & 5: Start live timer on backend
  const handleStartTimer = async () => {
    if (!taskId) return;
    try {
      const res = await tasksAPI.startTimer({ taskId });
      const timer = res.data?.data;
      setActiveTimerId(timer?._id);
      setIsTimerRunning(true);
      setIsTimerPaused(false);
      setOtherActiveTask(null);
      setTimerSeconds(0);
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire({
        title: 'Cannot Start Timer',
        text: err.response?.data?.message || 'A timer is already active. Please pause or stop the active timer before starting a new one.',
        icon: 'warning',
      });
      syncActiveTimer();
    }
  };

  // Workflow 4: Pause active timer on backend
  const handlePauseTimer = async () => {
    try {
      const res = await tasksAPI.pauseTimer(activeTimerId);
      const timer = res.data?.data;
      setIsTimerRunning(false);
      setIsTimerPaused(true);
      if (timer?.durationSeconds !== undefined) {
        setTimerSeconds(timer.durationSeconds);
      }
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || 'Failed to pause timer',
        icon: 'error',
      });
    }
  };

  // Workflow 4: Resume paused timer on backend
  const handleResumeTimer = async () => {
    try {
      const res = await tasksAPI.resumeTimer(activeTimerId);
      setIsTimerRunning(true);
      setIsTimerPaused(false);
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || 'Failed to resume timer',
        icon: 'error',
      });
    }
  };

  // Workflow 4: Stop timer on backend and log actual hours
  const handleStopTimer = async () => {
    try {
      const res = await tasksAPI.stopTimer({ timerId: activeTimerId });
      const timer = res.data?.data;
      const loggedMins = Math.max(1, Math.round((timer?.durationSeconds || timerSeconds) / 60));
      Swal.fire({
        title: 'Time Logged Successfully',
        text: `Logged ${loggedMins} minutes to this task. Total actual hours updated accurately.`,
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });
      setIsTimerRunning(false);
      setIsTimerPaused(false);
      setActiveTimerId(null);
      setTimerSeconds(0);
      fetchTaskDetail();
      fetchTimelogs();
      onRefresh();
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.response?.data?.message || 'Failed to stop timer',
        icon: 'error',
      });
    }
  };

  const handleLogManualTime = async (e) => {
    e.preventDefault();
    const h = parseInt(manualHours, 10) || 0;
    const m = parseInt(manualMinutes, 10) || 0;
    if (h === 0 && m === 0) {
      Swal.fire('Validation Error', 'Please enter at least 1 minute of work time', 'warning');
      return;
    }
    setLoggingManualTime(true);
    try {
      await tasksAPI.logManualTime({
        taskId: task._id,
        hours: h,
        minutes: m,
        notes: manualNotes,
      });
      Swal.fire({
        icon: 'success',
        title: 'Time Logged',
        text: `Logged ${h > 0 ? `${h}h ` : ''}${m}m to task`,
        timer: 1600,
        showConfirmButton: false,
      });
      setManualHours('');
      setManualMinutes('');
      setManualNotes('');
      setShowManualLogModal(false);
      fetchTimelogs();
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to log manual time', 'error');
    } finally {
      setLoggingManualTime(false);
    }
  };

  const handleDeleteTimeEntry = async (entryId) => {
    const confirm = await Swal.fire({
      title: 'Delete Time Entry?',
      text: 'This will remove the logged session and reduce actual hours on this task.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete Entry',
    });
    if (!confirm.isConfirmed) return;

    try {
      await tasksAPI.deleteTimeEntry(entryId);
      Swal.fire({ icon: 'success', title: 'Deleted', text: 'Time entry removed successfully', timer: 1200, showConfirmButton: false });
      fetchTimelogs();
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to delete time entry', 'error');
    }
  };

  const handleDeleteTask = async () => {
    const confirm = await Swal.fire({
      title: 'Delete Task?',
      text: `Are you sure you want to permanently delete task "${task?.title}"? This cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete Permanently',
    });
    if (!confirm.isConfirmed) return;

    try {
      await tasksAPI.delete(task._id);
      Swal.fire('Deleted', 'Task has been deleted successfully.', 'success');
      onRefresh();
      onClose();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  const handleToggleChecklist = async (index) => {
    try {
      const res = await tasksAPI.toggleChecklist(task._id, index);
      setTask(res.data?.data || res.data);
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to update checklist item', 'error');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await tasksAPI.addComment(task._id, commentText);
      setTask(res.data?.data || res.data);
      setCommentText('');
      const auditRes = await tasksAPI.getAuditTrail(taskId);
      setAuditLogs(auditRes.data?.data || auditRes.data || []);
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add comment', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirm = await Swal.fire({
      title: 'Delete Comment?',
      text: 'Are you sure you want to delete this comment?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
    });
    if (!confirm.isConfirmed) return;

    try {
      const res = await tasksAPI.deleteComment(task._id, commentId);
      setTask(res.data?.data || res.data);
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to delete comment', 'error');
    }
  };

  const handleAddAttachment = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Add Document / Link Attachment',
      html:
        '<div style="text-align:left;font-size:12px;" class="space-y-3">' +
        '<label style="font-weight:bold;display:block;margin-bottom:4px;">File / Document Name *</label>' +
        '<input id="att-name" class="swal2-input" placeholder="e.g. Design Specs, APK Build, Test Report" style="width:100%;margin:0 0 10px 0;" />' +
        '<label style="font-weight:bold;display:block;margin-bottom:4px;">File Link / URL *</label>' +
        '<input id="att-url" class="swal2-input" placeholder="https://drive.google.com/... or https://..." style="width:100%;margin:0;" />' +
        '</div>',
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Add Attachment',
      preConfirm: () => {
        const name = document.getElementById('att-name').value;
        const url = document.getElementById('att-url').value;
        if (!name || !url) {
          Swal.showValidationMessage('Both Name and URL are required!');
          return false;
        }
        return { name, url };
      },
    });

    if (!formValues) return;

    try {
      const res = await tasksAPI.addAttachment(task._id, formValues);
      setTask(res.data?.data || res.data);
      Swal.fire('Attached!', 'Attachment registered successfully.', 'success');
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add attachment', 'error');
    }
  };

  const handleRemoveAttachment = async (index) => {
    const confirm = await Swal.fire({
      title: 'Remove Attachment?',
      text: 'Are you sure you want to delete this file reference?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Remove',
    });
    if (!confirm.isConfirmed) return;

    try {
      const res = await tasksAPI.removeAttachment(task._id, index);
      setTask(res.data?.data || res.data);
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to remove attachment', 'error');
    }
  };

  const handleStatusChange = async (newStatus) => {
    let payload = { status: newStatus };

    // Require bug fix details for SUBMITTED status on BUG task
    if (newStatus === 'SUBMITTED' && task?.taskType === 'BUG') {
      const { value: formValues } = await Swal.fire({
        title: 'Submit Bug Fix Details',
        html:
          '<div className="space-y-3 text-left">' +
          '<label style="display:block;font-size:12px;font-weight:bold;margin-bottom:4px">Fix Summary / Root Cause Resolution *</label>' +
          '<textarea id="swal-bug-summary" class="swal2-textarea" style="width:100%;height:80px;margin:0 0 10px 0" placeholder="Detail what code/logic was fixed..."></textarea>' +
          '<label style="display:block;font-size:12px;font-weight:bold;margin-bottom:4px">PR / Git Commit Link (Optional)</label>' +
          '<input id="swal-bug-commit" class="swal2-input" style="width:100%;margin:0" placeholder="https://github.com/myrepo/commit/..." />' +
          '</div>',
        focusConfirm: false,
        showCancelButton: true,
        preConfirm: () => {
          const summary = document.getElementById('swal-bug-summary').value;
          const commit = document.getElementById('swal-bug-commit').value;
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

    // Require reason for ON_HOLD
    if (newStatus === 'ON_HOLD') {
      const { value: reason } = await Swal.fire({
        title: 'Reason for Putting Task ON HOLD',
        input: 'textarea',
        inputPlaceholder: 'Enter clear reason (e.g. Waiting for client design assets)...',
        showCancelButton: true,
        inputValidator: (value) => {
          if (!value) return 'Reason is required!';
        },
      });
      if (!reason) return;
      payload.onHoldReason = reason;
    }

    // Require notes for REWORK
    if (newStatus === 'REWORK') {
      const { value: notes } = await Swal.fire({
        title: 'Return Task for REWORK',
        input: 'textarea',
        inputPlaceholder: 'Detail what changes/revisions are required from the employee...',
        showCancelButton: true,
        inputValidator: (value) => {
          if (!value) return 'Rework instructions are required!';
        },
      });
      if (!notes) return;
      payload.reworkNotes = notes;
    }

    try {
      await tasksAPI.updateStatus(task._id, payload);
      Swal.fire('Updated', `Task status changed to ${newStatus}`, 'success');
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Status transition failed', 'error');
    }
  };

  // Reassignment Modal State
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [reassignDeptFilter, setReassignDeptFilter] = useState('development');
  const [reassignSearchTerm, setReassignSearchTerm] = useState('');
  const [selectedNewAssignee, setSelectedNewAssignee] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [submittingReassign, setSubmittingReassign] = useState(false);

  const handleOpenReassignModal = () => {
    const taskDept = (task?.department || 'development').toLowerCase();
    setReassignDeptFilter(taskDept);
    setReassignSearchTerm('');
    setSelectedNewAssignee('');
    setReassignReason('');
    setIsReassignModalOpen(true);
  };

  const handleSubmitReassign = async (e) => {
    e.preventDefault();
    if (!selectedNewAssignee) {
      Swal.fire('Validation Error', 'Please select a new employee to transfer this task to', 'warning');
      return;
    }
    if (!reassignReason.trim()) {
      Swal.fire('Validation Error', 'Reason for transfer is required', 'warning');
      return;
    }

    setSubmittingReassign(true);
    try {
      const res = await tasksAPI.requestReassign(task._id, {
        newAssignee: selectedNewAssignee,
        reason: reassignReason,
      });
      Swal.fire({
        title: 'Task Transferred!',
        text: res.data?.message || 'Task transfer successfully processed',
        icon: 'success',
      });
      setIsReassignModalOpen(false);
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Transfer failed', 'error');
    } finally {
      setSubmittingReassign(false);
    }
  };

  const handleApproveReassignment = async () => {
    try {
      await tasksAPI.approveReassign(task._id);
      Swal.fire('Approved!', 'Task reassignment approved and transferred to new employee.', 'success');
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Approval failed', 'error');
    }
  };

  const handleRejectReassignment = async () => {
    try {
      await tasksAPI.rejectReassign(task._id, {});
      Swal.fire('Rejected', 'Reassignment request rejected.', 'info');
      fetchTaskDetail();
      onRefresh();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Rejection failed', 'error');
    }
  };

  const formatSeconds = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  // Role Security Helpers
  const currentUserId = (user?._id || user?.id || '').toString();
  const assignedUserId = (task?.assignedTo?._id || task?.assignedTo?.id || task?.assignedTo || '').toString();
  const isAssignedEmployee = currentUserId === assignedUserId;
  const isSuperAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(user?.role?.toLowerCase());
  const isAdminOrManager = isSuperAdmin || user?.isDepartmentHead;
  const normStatus = String(task?.status || '').toUpperCase().trim().replace(/[-\s]/g, '_');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden my-6 transform transition-all border border-gray-100">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                normStatus === 'COMPLETED'
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40'
                  : normStatus === 'IN_PROGRESS'
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
                  : normStatus === 'OVERDUE'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                  : normStatus === 'SUBMITTED'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                  : normStatus === 'BLOCKED' || normStatus === 'ON_HOLD'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              }`}
            >
              {task?.status}
            </span>
            <h2 className="text-lg font-bold truncate max-w-lg">{task?.title || 'Loading...'}</h2>
          </div>

          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <div className="flex items-center gap-1.5 mr-2">
                <button
                  type="button"
                  onClick={() => onEditTask?.(task)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/30 text-blue-300 hover:bg-blue-600/50 border border-blue-500/40 text-xs font-bold transition-all shadow-xs"
                  title="Edit Task"
                >
                  <Edit3 size={13} /> Edit
                </button>
                <button
                  type="button"
                  onClick={handleDeleteTask}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/30 text-red-300 hover:bg-red-600/50 border border-red-500/40 text-xs font-bold transition-all shadow-xs"
                  title="Delete Task"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-slate-800"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading task details...</div>
        ) : (
          <div>
            {/* Tabs */}
            <div className="flex border-b border-gray-200 px-6 bg-gray-50/50 overflow-x-auto">
              <button
                onClick={() => setActiveTab('details')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'details'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText size={15} /> Overview & Scope
              </button>
              <button
                onClick={() => {
                  setActiveTab('timelogs');
                  fetchTimelogs();
                }}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'timelogs'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Clock size={15} /> Timelogs ({timelogs.length})
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'comments'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <MessageSquare size={15} /> Comments ({task?.comments?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('attachments')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'attachments'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Paperclip size={15} /> Files ({task?.attachments?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`py-3 px-4 font-semibold text-xs border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'audit'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <History size={15} /> Audit Trail ({auditLogs.length})
              </button>
            </div>

            {/* Content Area */}
            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
              {activeTab === 'details' ? (
                <>
                  {/* Client Approval Sign-off Banner */}
                  {task?.clientApproved && (
                    <div className="bg-indigo-50 border border-indigo-300 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                          <CheckCircle size={22} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-indigo-950 flex items-center gap-1.5">
                            Deliverable Approved by Client
                          </h4>
                          <p className="text-xs text-indigo-800 mt-0.5">
                            Sign-off by: <strong>{task.clientSignoffBy || 'Client'}</strong>
                            {task.clientSignoffDate && ` on ${new Date(task.clientSignoffDate).toLocaleString()}`}
                            {task.clientSignoffNotes && ` — Notes: "${task.clientSignoffNotes}"`}
                          </p>
                        </div>
                      </div>
                      <span className="bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shrink-0 shadow-xs flex items-center gap-1">
                        <CheckCircle size={12} /> Approved
                      </span>
                    </div>
                  )}

                  {/* Top Bar: Action Buttons & Live Timer */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                    
                    {/* Live Work Session Timer: Only Active for Assigned Employee */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      {otherActiveTask && (
                        <div className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                          <AlertTriangle size={14} className="text-amber-600 shrink-0" />
                          <span>Active timer on: <strong>{otherActiveTask}</strong>. Only 1 timer permitted at a time.</span>
                        </div>
                      )}

                      {isAssignedEmployee ? (
                        <div className="flex items-center gap-2">
                          <div className={`text-center font-mono font-bold text-lg px-3 py-1.5 rounded-lg border ${
                            isTimerRunning
                              ? 'text-indigo-700 bg-indigo-50 border-indigo-300 animate-pulse'
                              : isTimerPaused
                              ? 'text-amber-700 bg-amber-50 border-amber-300'
                              : 'text-slate-800 bg-white border-slate-300'
                          }`}>
                            {formatSeconds(timerSeconds)}
                          </div>

                          {isTimerPaused && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-1 rounded">
                              Paused
                            </span>
                          )}

                          {!isTimerRunning && !isTimerPaused && (
                            <button
                              onClick={handleStartTimer}
                              disabled={!!otherActiveTask}
                              className={`px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm text-white ${
                                otherActiveTask
                                  ? 'bg-slate-400 cursor-not-allowed opacity-60'
                                  : 'bg-indigo-600 hover:bg-indigo-700'
                              }`}
                            >
                              <Play size={14} /> Start Execution Session
                            </button>
                          )}

                          {isTimerRunning && (
                            <>
                              <button
                                onClick={handlePauseTimer}
                                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <Pause size={14} /> Pause
                              </button>
                              <button
                                onClick={handleStopTimer}
                                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <Square size={14} /> Stop & Log
                              </button>
                            </>
                          )}

                          {isTimerPaused && (
                            <>
                              <button
                                onClick={handleResumeTimer}
                                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <Play size={14} /> Resume
                              </button>
                              <button
                                onClick={handleStopTimer}
                                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                <Square size={14} /> Stop & Log
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 flex items-center gap-1.5">
                          <Clock size={14} className="text-blue-600 shrink-0" />
                          <span>Work Timer: <span className="text-slate-900 font-bold">{task?.actualHours || 0} Hours logged</span> (Execution Timer active for assigned worker: <span className="text-indigo-700 font-bold">{task?.assignedTo?.name || 'Unassigned'}</span>)</span>
                        </div>
                      )}
                    </div>

                    {/* State Lifecycle Action Controls (Strict Role Enforcement) */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Employee Execution Controls */}
                      {isAssignedEmployee && normStatus === 'TODO' && (
                        <button
                          onClick={() => handleStatusChange('IN_PROGRESS')}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                        >
                          Start Work
                        </button>
                      )}

                      {isAssignedEmployee && ['IN_PROGRESS', 'REWORK'].includes(normStatus) && (
                        <>
                          {task?.reviewRequired === false ? (
                            <button
                              onClick={() => handleStatusChange('DONE')}
                              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
                            >
                              <CheckCircle size={14} /> Mark Done
                            </button>
                          ) : (
                            <button
                              onClick={() => handleStatusChange('SUBMITTED')}
                              className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                            >
                              Submit for Review
                            </button>
                          )}
                        </>
                      )}

                      {/* Admin / Manager Review & Approval Controls */}
                      {(isAdminOrManager || task?.reviewer?._id === currentUserId || task?.createdBy?._id === currentUserId) && ['SUBMITTED', 'REVIEW'].includes(normStatus) && (
                        <>
                          <button
                            onClick={async () => {
                              const { value: evidence } = await Swal.fire({
                                title: 'Approve & Mark Done',
                                input: 'textarea',
                                inputPlaceholder: 'Optional completion evidence or verification notes...',
                                showCancelButton: true,
                                confirmButtonText: 'Approve & Complete',
                              });
                              if (evidence !== undefined) {
                                try {
                                  await tasksAPI.updateStatus(task._id, { status: 'DONE', completionEvidence: evidence });
                                  Swal.fire('Approved!', 'Task verified and marked as Done.', 'success');
                                  fetchTaskDetail();
                                  onRefresh();
                                } catch (err) {
                                  Swal.fire('Error', err.response?.data?.message || 'Approval failed', 'error');
                                }
                              }
                            }}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <CheckCircle size={14} /> Approve & Mark Done
                          </button>
                          <button
                            onClick={() => handleStatusChange('REWORK')}
                            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <RotateCcw size={13} /> Request Rework
                          </button>
                        </>
                      )}

                      {/* Reopen Action for Done tasks */}
                      {isAdminOrManager && ['DONE', 'COMPLETED'].includes(normStatus) && (
                        <button
                          onClick={async () => {
                            const { value: reason } = await Swal.fire({
                              title: 'Reopen Completed Task',
                              input: 'textarea',
                              inputPlaceholder: 'Enter clear reason for reopening this task...',
                              showCancelButton: true,
                              inputValidator: (val) => (!val ? 'Reopen reason is required!' : null),
                            });
                            if (reason) {
                              try {
                                await tasksAPI.reopen(task._id, reason);
                                Swal.fire('Reopened', 'Task has been reopened and placed back in To Do.', 'success');
                                fetchTaskDetail();
                                onRefresh();
                              } catch (err) {
                                Swal.fire('Error', err.response?.data?.message || 'Reopening failed', 'error');
                              }
                            }
                          }}
                          className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
                        >
                          <RotateCcw size={13} /> Reopen Task
                        </button>
                      )}

                      {/* Block / Unblock Controls */}
                      {normStatus !== 'BLOCKED' && normStatus !== 'ON_HOLD' && normStatus !== 'DONE' && normStatus !== 'COMPLETED' && (
                        <button
                          onClick={() => handleStatusChange('BLOCKED')}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
                        >
                          Block Task
                        </button>
                      )}

                      {['BLOCKED', 'ON_HOLD'].includes(normStatus) && (
                        <button
                          onClick={() => handleStatusChange('IN_PROGRESS')}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                        >
                          Unblock / Resume Work
                        </button>
                      )}

                      {/* Transfer / Reassign Task (HOD / Admin) */}
                      {isAdminOrManager && task?.status !== 'COMPLETED' && (
                        <button
                          onClick={handleOpenReassignModal}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-sm"
                        >
                          <UserPlus size={13} /> Transfer / Reassign Task
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Pending Transfer Approval Banner */}
                  {task?.reassignmentStatus === 'PENDING' && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-indigo-950 text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-indigo-900 flex items-center gap-1.5">
                          <UserPlus size={16} className="text-indigo-600" /> Pending Task Transfer Request (Requires Super Admin Approval)
                        </div>
                        <div>
                          Requested by <span className="font-bold">{task?.reassignmentRequestedBy?.name || 'Department Head'}</span> to transfer task to{' '}
                          <span className="font-bold text-indigo-800">{task?.pendingNewAssignee?.name}</span>.
                        </div>
                        <div className="text-indigo-700 italic">Reason: {task?.reassignmentReason}</div>
                      </div>

                      {isAdminOrManager && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleApproveReassignment}
                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs shadow-sm"
                          >
                            Approve Transfer
                          </button>
                          <button
                            onClick={handleRejectReassignment}
                            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs shadow-sm"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bug Defect & Fix Resolution Card */}
                  {task?.taskType === 'BUG' && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black uppercase text-red-950 flex items-center gap-2">
                          <AlertTriangle size={16} className="text-red-600" /> Bug Defect Report & Resolution Notes
                        </h3>
                        <span className="px-3 py-1 bg-red-600 text-white font-extrabold text-[10px] rounded-full uppercase tracking-wider">
                          Severity: {task?.bugSeverity || 'MEDIUM'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        {task?.bugEnvironment && (
                          <div className="bg-white p-3 rounded-xl border border-red-200">
                            <div className="font-bold text-red-900 text-[11px] mb-1">Affected URL / Environment:</div>
                            <a
                              href={task.bugEnvironment.startsWith('http') ? task.bugEnvironment : `https://${task.bugEnvironment}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 underline font-mono text-[11px] break-all"
                            >
                              {task.bugEnvironment}
                            </a>
                          </div>
                        )}

                        {task?.bugStepsToReproduce && (
                          <div className="bg-white p-3 rounded-xl border border-red-200 md:col-span-2">
                            <div className="font-bold text-red-900 text-[11px] mb-1">Steps to Reproduce Bug:</div>
                            <div className="text-slate-700 whitespace-pre-line text-[11px]">{task.bugStepsToReproduce}</div>
                          </div>
                        )}
                      </div>

                      {/* Developer Fix Summary & Commit Link */}
                      {task?.bugFixSummary && (
                        <div className="bg-indigo-50 border border-indigo-300 rounded-xl p-4 text-xs text-indigo-950 space-y-2">
                          <div className="font-extrabold flex items-center gap-1.5 text-indigo-900">
                            <ShieldCheck size={16} className="text-indigo-600" /> Developer Resolution Summary:
                          </div>
                          <div className="text-slate-800 text-[11px] whitespace-pre-line">{task.bugFixSummary}</div>
                          {task?.bugFixCommitLink && (
                            <div className="pt-2 border-t border-indigo-200">
                              <span className="font-bold text-indigo-900 text-[11px]">Git Commit / PR Link: </span>
                              <a
                                href={task.bugFixCommitLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 underline font-mono text-[11px]"
                              >
                                {task.bugFixCommitLink}
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {/* QA Approval Control for Super Admin / Dev Head */}
                      {isAdminOrManager && task?.status === 'SUBMITTED' && (
                        <div className="bg-white p-3.5 rounded-xl border border-indigo-300 flex items-center justify-between gap-3">
                          <div className="text-xs text-slate-700">
                            Developer has submitted the bug fix. Verify the fix on staging/production and approve.
                          </div>
                          <button
                            onClick={() => handleStatusChange('COMPLETED')}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                          >
                            <ShieldCheck size={16} /> Approve Fix & Close Bug
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-gray-500 font-bold uppercase">Task Type</div>
                      <div className="text-xs font-black text-slate-800 mt-1 capitalize">{task?.taskType?.replace(/_/g, ' ')}</div>
                    </div>

                    <div className="bg-indigo-50/60 p-3 rounded-xl border border-indigo-200/60">
                      <div className="text-[10px] text-indigo-800 font-bold uppercase">Assigned Worker</div>
                      <div className="text-xs font-black text-indigo-950 mt-1 truncate">{task?.assignedTo?.name || 'Unassigned'}</div>
                      <div className="text-[10px] text-indigo-700 capitalize">{task?.assignedTo?.role || ''}</div>
                    </div>

                    <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-200/60">
                      <div className="text-[10px] text-blue-800 font-bold uppercase">Assigned / Created By</div>
                      <div className="text-xs font-black text-blue-950 mt-1 truncate">{task?.createdBy?.name || 'System Admin'}</div>
                      <div className="text-[10px] text-blue-700 capitalize">{task?.createdBy?.role || 'Admin'}</div>
                    </div>

                    <div className="bg-purple-50/60 p-3 rounded-xl border border-purple-200/60">
                      <div className="text-[10px] text-purple-800 font-bold uppercase">Created Date & Time</div>
                      <div className="text-xs font-black text-purple-950 mt-1">
                        {new Date(task?.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                      <div className="text-[10px] text-purple-700">
                        {new Date(task?.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
                      <div className="text-[10px] text-amber-800 font-bold uppercase">Due Date</div>
                      <div className="text-xs font-black text-amber-950 mt-1">
                        {new Date(task?.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                      <div className="text-[10px] text-gray-500 font-bold uppercase">Department</div>
                      <div className="text-xs font-black text-gray-800 mt-1 capitalize">{task?.department || 'General'}</div>
                    </div>

                    {/* Linked Project Information */}
                    {task?.project && (
                      <div className="bg-blue-50/80 p-3.5 rounded-xl border border-blue-200 col-span-2 md:col-span-3 lg:col-span-6 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="text-[10px] text-blue-800 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                            <FolderKanban size={13} className="text-blue-700" />
                            Linked Project
                          </div>
                          <Link
                            to={`/projects/${task.project._id || task.project}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-white px-2.5 py-0.5 rounded-lg border border-blue-300 hover:bg-blue-100 transition-colors"
                          >
                            <span>Open Project Dashboard</span>
                            <ExternalLink size={10} />
                          </Link>
                        </div>
                        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-blue-950">
                              {task.project.name || 'Project'}
                            </span>
                            {task.project.projectId && (
                              <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded border border-blue-200">
                                {task.project.projectId}
                              </span>
                            )}
                            {task.project.status && (
                              <span className="text-[10px] font-bold uppercase text-slate-700 bg-white px-2 py-0.5 rounded-full border border-blue-200">
                                {task.project.status}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Linked Client & Contact Details - Enrolled or Manual */}
                    {(task?.client || task?.clientName || task?.project?.client) && (() => {
                      const c = (typeof task.client === 'object' && task.client) ? task.client : (task.project?.client || {});
                      const displayName = task.clientName || c.name || c.company || 'Client';
                      const isManual = !task.client && Boolean(task.clientName);
                      return (
                        <div className="bg-indigo-50/80 p-3.5 rounded-xl border border-indigo-200 col-span-2 md:col-span-3 lg:col-span-6 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="text-[10px] text-indigo-800 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                              <Building size={12} className="text-indigo-700" />
                              {isManual ? 'Client / Account Information' : 'Project Client & Contact Details'}
                            </div>
                            <span className="text-[10px] font-bold bg-indigo-200 text-indigo-900 px-2 py-0.5 rounded-full">
                              {isManual ? 'Manual Client' : 'Enrolled Client'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
                            <div>
                              <span className="text-xs font-black text-indigo-950">
                                {displayName}
                              </span>
                              {c.company && c.company !== displayName && (
                                <span className="text-xs font-semibold text-indigo-800 ml-1.5">
                                  ({c.company})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              {c.phone && (
                                <a
                                  href={`tel:${c.phone}`}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-800 bg-white px-2.5 py-1 rounded-lg border border-indigo-300 hover:bg-indigo-100 transition-colors"
                                >
                                  <Phone size={12} className="text-indigo-600" />
                                  {c.phone}
                                </a>
                              )}
                              {(c.whatsapp || c.phone) && (
                                <a
                                  href={`https://wa.me/${(c.whatsapp || c.phone).replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900 underline"
                                >
                                  WhatsApp
                                </a>
                              )}
                              {c.email && (
                                <a
                                  href={`mailto:${c.email}`}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-800 hover:underline"
                                >
                                  <Mail size={12} className="text-indigo-600" />
                                  {c.email}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Description / Scope */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-2 bg-white">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText size={15} className="text-indigo-600" /> What Needs To Be Done (Scope & Instructions)
                    </h3>
                    <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {task?.description || 'No detailed instructions provided.'}
                    </p>
                  </div>

                  {/* Acceptance Criteria */}
                  {task?.acceptanceCriteria && (
                    <div className="border border-indigo-200 bg-indigo-50/40 rounded-xl p-4 space-y-2">
                      <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckSquare size={15} className="text-indigo-600" /> Acceptance Criteria & Definition of Done
                      </h3>
                      <p className="text-xs text-indigo-950 leading-relaxed whitespace-pre-wrap bg-white p-3 rounded-lg border border-indigo-100">
                        {task.acceptanceCriteria}
                      </p>
                    </div>
                  )}

                  {/* Marketing & Campaign Deliverables Details */}
                  {(task?.campaignName || task?.targetKeywords || task?.publicationUrl || task?.budget || task?.taskType === 'MARKETING') && (
                    <div className="border border-indigo-200 bg-indigo-50/40 rounded-xl p-4 space-y-3">
                      <h3 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                        <BarChart2 size={15} className="text-indigo-600" /> Campaign & Deliverable Information
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                        {task?.campaignName && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Campaign Name</span>
                            <span className="font-bold text-slate-800">{task.campaignName}</span>
                          </div>
                        )}
                        {task?.budget !== undefined && task?.budget !== null && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Budget</span>
                            <span className="font-bold text-slate-800">${Number(task.budget).toLocaleString()}</span>
                          </div>
                        )}
                        {task?.targetKeywords && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Target Keywords</span>
                            <span className="font-mono text-slate-800 text-[11px]">{task.targetKeywords}</span>
                          </div>
                        )}
                        {task?.publicationUrl && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100 sm:col-span-2">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Publication / Live URL</span>
                            <a
                              href={task.publicationUrl.startsWith('http') ? task.publicationUrl : `https://${task.publicationUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline font-mono text-[11px] truncate block"
                            >
                              {task.publicationUrl}
                            </a>
                          </div>
                        )}
                        {task?.deliveryEvidence && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100 sm:col-span-2 md:col-span-3">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Delivery Evidence / Asset Links</span>
                            <p className="text-slate-800 whitespace-pre-wrap">{task.deliveryEvidence}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Bug Expected vs Actual Results */}
                  {task?.taskType === 'BUG' && (task?.bugExpectedResult || task?.bugActualResult || task?.bugUrlOrModule) && (
                    <div className="border border-red-200 bg-red-50/30 rounded-xl p-4 space-y-3">
                      <h3 className="text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-1.5">
                        <AlertTriangle size={15} className="text-red-600" /> Defect Verification Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {task?.bugUrlOrModule && (
                          <div className="bg-white p-2.5 rounded-lg border border-red-100 md:col-span-2">
                            <span className="text-[10px] text-gray-500 font-bold uppercase block">Affected URL / Module</span>
                            <span className="font-mono text-slate-800 text-[11px]">{task.bugUrlOrModule}</span>
                          </div>
                        )}
                        {task?.bugExpectedResult && (
                          <div className="bg-white p-2.5 rounded-lg border border-indigo-100">
                            <span className="text-[10px] text-indigo-800 font-bold uppercase block mb-1">Expected Result</span>
                            <p className="text-slate-700 whitespace-pre-wrap">{task.bugExpectedResult}</p>
                          </div>
                        )}
                        {task?.bugActualResult && (
                          <div className="bg-white p-2.5 rounded-lg border border-red-100">
                            <span className="text-[10px] text-red-800 font-bold uppercase block mb-1">Actual Result</span>
                            <p className="text-slate-700 whitespace-pre-wrap">{task.bugActualResult}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Blocked Reason Alert */}
                  {(task?.blockedReason || task?.onHoldReason) && (
                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                      <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-900">Task Blocked Reason: </span>
                        <span>{task.blockedReason || task.onHoldReason}</span>
                      </div>
                    </div>
                  )}

                  {/* Rework Notes Alert */}
                  {task?.reworkNotes && (
                    <div className="bg-rose-50 border border-rose-300 rounded-xl p-3.5 text-xs text-rose-950 flex items-start gap-2.5">
                      <RotateCcw size={16} className="text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-rose-900">Rework Required Instructions: </span>
                        <span>{task.reworkNotes}</span>
                      </div>
                    </div>
                  )}

                  {/* Reopened Banner */}
                  {task?.reopenReason && (
                    <div className="bg-slate-100 border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 flex items-start gap-2.5">
                      <RotateCcw size={16} className="text-slate-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-800">Task Reopened Reason: </span>
                        <span>{task.reopenReason}</span>
                        {task.reopenedAt && (
                          <div className="text-[10px] text-slate-500 mt-1">
                            Reopened on {new Date(task.reopenedAt).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Completion Evidence */}
                  {task?.completionEvidence && (
                    <div className="bg-indigo-50 border border-indigo-300 rounded-xl p-3.5 text-xs text-indigo-950 flex items-start gap-2.5">
                      <CheckCircle size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-indigo-900">Completion & Verification Evidence: </span>
                        <span className="whitespace-pre-wrap">{task.completionEvidence}</span>
                      </div>
                    </div>
                  )}

                  {/* Checklist Items */}
                  {task?.checklist?.length > 0 && (
                    <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                      <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-between">
                        <span>Checklist Sub-Tasks</span>
                        <span className="text-indigo-600 font-bold">
                          {task.checklist.filter((c) => c.completed).length} / {task.checklist.length} Completed
                        </span>
                      </h3>
                      <div className="space-y-2">
                        {task.checklist.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2.5 text-xs text-gray-700 bg-slate-50 hover:bg-slate-100 p-2 rounded-lg transition-colors">
                            <input
                              type="checkbox"
                              checked={item.completed}
                              onChange={() => handleToggleChecklist(idx)}
                              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                            />
                            <span className={`flex-1 ${item.completed ? 'line-through text-gray-400 font-normal' : 'font-semibold text-slate-800'}`}>
                              {item.title}
                            </span>
                            {item.completedAt && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(item.completedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : activeTab === 'comments' ? (
                /* Collaborative Discussion & Comments Feed */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      <MessageSquare size={16} className="text-indigo-600" /> Discussion & Activity Stream
                    </h3>
                    <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-full border">
                      {task?.comments?.length || 0} Comments
                    </span>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-3">
                    {(!task?.comments || task.comments.length === 0) ? (
                      <div className="text-xs text-gray-500 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-gray-200">
                        No comments yet. Start a discussion below!
                      </div>
                    ) : (
                      task.comments.map((c) => {
                        const commenterName = c.user?.name || 'Team Member';
                        const commenterRole = c.user?.role || '';
                        const isOwnComment = (c.user?._id || c.user?.id || c.user)?.toString() === currentUserId;
                        const canDelete = isOwnComment || isAdminOrManager;

                        return (
                          <div key={c._id} className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[10px]">
                                  {commenterName.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-bold text-xs text-slate-900">{commenterName}</span>
                                {commenterRole && (
                                  <span className="text-[10px] text-slate-500 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                                    {commenterRole}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}{' '}
                                  {new Date(c.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {canDelete && (
                                  <button
                                    onClick={() => handleDeleteComment(c._id)}
                                    className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors"
                                    title="Delete comment"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-slate-700 whitespace-pre-wrap pl-8">{c.comment}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add Comment Form */}
                  <form onSubmit={handleAddComment} className="pt-2">
                    <div className="border border-gray-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500">
                      <textarea
                        rows={3}
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a message, technical note, or update..."
                        className="w-full p-3 text-xs outline-none resize-none bg-slate-50/50"
                      />
                      <div className="bg-slate-50 px-3 py-2 border-t border-gray-200 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">Team members will receive a notification</span>
                        <button
                          type="submit"
                          disabled={submittingComment || !commentText.trim()}
                          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <Send size={13} />
                          <span>{submittingComment ? 'Sending...' : 'Send'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              ) : activeTab === 'attachments' ? (
                /* Attachments & Document Deliverables */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                        <Paperclip size={16} className="text-indigo-600" /> Files & Deliverable Documents
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">Attach design files, specifications, APK builds, and client proof</p>
                    </div>
                    <button
                      onClick={handleAddAttachment}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <Plus size={14} /> Add File / Link
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(!task?.attachments || task.attachments.length === 0) ? (
                      <div className="text-xs text-gray-500 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-gray-200">
                        No files or attachments linked yet. Click "+ Add File / Link" to attach documents.
                      </div>
                    ) : (
                      task.attachments.map((att, idx) => {
                        const name = typeof att === 'object' ? att.name || 'File' : 'Attached Document';
                        const url = typeof att === 'object' ? att.url : att;
                        const uploadedBy = typeof att === 'object' ? att.uploadedBy : null;
                        const uploadedAt = typeof att === 'object' && att.uploadedAt ? new Date(att.uploadedAt).toLocaleDateString('en-IN') : null;

                        return (
                          <div key={idx} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                                <Paperclip size={16} />
                              </div>
                              <div className="overflow-hidden">
                                <a
                                  href={url?.startsWith('http') ? url : `https://${url}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs font-bold text-slate-900 hover:text-indigo-600 truncate flex items-center gap-1"
                                >
                                  <span>{name}</span>
                                  <ExternalLink size={12} className="shrink-0 text-slate-400" />
                                </a>
                                <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                  {uploadedBy && <span>Uploaded by {uploadedBy} • </span>}
                                  {uploadedAt && <span>{uploadedAt} • </span>}
                                  <span className="font-mono text-blue-600">{url}</span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => handleRemoveAttachment(idx)}
                              className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                              title="Delete attachment"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : activeTab === 'timelogs' ? (
                /* Task Timelogs Tab */
                <div className="space-y-6">
                  {/* Top Header & Metrics Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Estimated Time</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-1">
                        {task?.estimatedHours || 0} <span className="text-xs font-semibold text-slate-500">hrs</span>
                      </div>
                    </div>

                    <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-3.5">
                      <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">Actual Logged</div>
                      <div className="text-xl font-extrabold text-indigo-800 mt-1">
                        {task?.actualHours || 0} <span className="text-xs font-semibold text-indigo-600">hrs</span>
                      </div>
                    </div>

                    <div className={`border rounded-xl p-3.5 ${
                      (task?.actualHours || 0) > (task?.estimatedHours || 0) && (task?.estimatedHours || 0) > 0
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-blue-50/60 border-blue-200 text-blue-800'
                    }`}>
                      <div className="text-[10px] font-bold uppercase tracking-wider">Variance / Budget</div>
                      <div className="text-xs font-bold mt-2">
                        {(task?.estimatedHours || 0) > 0 ? (
                          (task?.actualHours || 0) > (task?.estimatedHours || 0) ? (
                            <span className="text-rose-600 font-extrabold">Over budget by +{((task?.actualHours || 0) - (task?.estimatedHours || 0)).toFixed(1)}h</span>
                          ) : (
                            <span className="text-indigo-700 font-extrabold">{((task?.estimatedHours || 0) - (task?.actualHours || 0)).toFixed(1)}h remaining</span>
                          )
                        ) : (
                          <span className="text-slate-500">No estimated cap</span>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Sessions</div>
                      <div className="text-xl font-extrabold text-slate-900 mt-1">
                        {timelogs.length} <span className="text-xs font-semibold text-slate-500">entries</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-3">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                      <Clock size={16} className="text-indigo-600" />
                      <span>Task Work Sessions & Timelogs</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowManualLogModal(!showManualLogModal)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                      >
                        <Plus size={14} /> Log Time Manually
                      </button>

                      <Link
                        to="/tasks/timelogs"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
                        title="Open Dedicated Timelogs Board"
                      >
                        <ExternalLink size={13} /> Dedicated Page
                      </Link>
                    </div>
                  </div>

                  {/* Manual Log Inline Form / Modal */}
                  {showManualLogModal && (
                    <form onSubmit={handleLogManualTime} className="bg-slate-50 border border-indigo-300 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <Plus size={14} className="text-indigo-600" /> Record Manual Work Session
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowManualLogModal(false)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Hours</label>
                          <input
                            type="number"
                            min="0"
                            max="24"
                            value={manualHours}
                            onChange={(e) => setManualHours(e.target.value)}
                            placeholder="e.g. 1"
                            className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Minutes</label>
                          <input
                            type="number"
                            min="0"
                            max="59"
                            value={manualMinutes}
                            onChange={(e) => setManualMinutes(e.target.value)}
                            placeholder="e.g. 30"
                            className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Session Notes / Activities Performed</label>
                        <textarea
                          rows={2}
                          value={manualNotes}
                          onChange={(e) => setManualNotes(e.target.value)}
                          placeholder="Describe what work or debugging was completed..."
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowManualLogModal(false)}
                          className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loggingManualTime}
                          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                        >
                          {loggingManualTime ? 'Logging...' : 'Save Time Entry'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Timelog Records List */}
                  {timelogsLoading ? (
                    <div className="py-8 text-center text-xs text-slate-400">Loading session timelogs...</div>
                  ) : timelogs.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 border border-dashed border-gray-200 rounded-xl space-y-2">
                      <Clock size={28} className="mx-auto text-slate-400" />
                      <div className="text-xs font-bold text-slate-700">No Timelog Entries Recorded</div>
                      <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                        Track live time using the play button on this task, or log manual hours using the button above.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {timelogs.map((log) => {
                        const durSec = log.durationSeconds || 0;
                        const hrs = Math.floor(durSec / 3600);
                        const mins = Math.floor((durSec % 3600) / 60);
                        const secs = durSec % 60;
                        const durText = hrs > 0 ? `${hrs}h ${mins}m` : mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

                        const isManual = log.source === 'manual';
                        const canDelete = isSuperAdmin || (log.user?._id || log.user) === currentUserId;

                        return (
                          <div
                            key={log._id}
                            className="bg-white border border-gray-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 transition-all shadow-xs"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0 uppercase">
                                {log.user?.name ? log.user.name.charAt(0) : 'U'}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                                  <span>{log.user?.name || 'User'}</span>
                                  <span className="text-[10px] text-slate-400 font-normal">
                                    ({log.user?.role || log.user?.department || 'Employee'})
                                  </span>
                                  <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${
                                    isManual
                                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                                      : 'bg-blue-50 text-blue-700 border-blue-200'
                                  }`}>
                                    {isManual ? 'Manual Log' : 'Live Timer'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {log.notes || 'No description provided'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0">
                              <div className="text-right">
                                <div className="text-xs font-mono font-extrabold text-slate-900 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200 inline-block">
                                  {durText}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                                  {new Date(log.startTime || log.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}{' '}
                                  {new Date(log.startTime || log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>

                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTimeEntry(log._id)}
                                  className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                  title="Delete time entry"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Audit History Log Timeline */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      <History size={16} className="text-indigo-600" /> Immutable Audit Trail & Activity Timeline
                    </h3>
                    <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-full border">
                      {auditLogs.length} Events Recorded
                    </span>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="text-xs text-gray-500 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-gray-200">
                      No audit activity logged yet.
                    </div>
                  ) : (
                    <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-slate-200">
                      {auditLogs.map((log) => {
                        const performerName = log.performedBy?.name || 'System / Admin';
                        const performerRole = log.performedBy?.role || 'Admin';
                        const isCreation = log.action?.includes('CREATED');
                        const isApproval = log.action?.includes('APPROVED');
                        const isTimer = log.action?.includes('TIME');

                        const badgeColor = isCreation
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                          : isApproval
                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                          : isTimer
                          ? 'bg-blue-100 text-blue-800 border-blue-300'
                          : 'bg-slate-100 text-slate-800 border-slate-300';

                        return (
                          <div key={log._id} className="relative pl-7 text-xs">
                            <div className={`absolute left-1.5 top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-xs ${
                              isCreation ? 'bg-indigo-500' : isApproval ? 'bg-indigo-600' : isTimer ? 'bg-blue-500' : 'bg-slate-500'
                            }`} />
                            <div className="bg-white border border-gray-200 rounded-xl p-3.5 shadow-xs space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded-md border ${badgeColor}`}>
                                  {log.action?.replace(/_/g, ' ')}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {new Date(log.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{' '}
                                  {new Date(log.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-slate-800 text-xs">
                                <span className="font-semibold text-slate-900 flex items-center gap-1">
                                  <User size={12} className="text-slate-500" />
                                  <span>{performerName}</span>
                                </span>
                                <span className="text-[10px] text-slate-500 capitalize bg-slate-100 px-1.5 py-0.5 rounded">
                                  {performerRole}
                                </span>
                              </div>

                              {log.comment && (
                                <div className="text-slate-600 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                                  "{log.comment}"
                                </div>
                              )}

                              {(log.oldValue || log.newValue) && (
                                <div className="text-[11px] text-slate-500 flex items-center gap-2 pt-1 font-mono">
                                  {log.oldValue && <span className="text-red-600 line-through">{log.oldValue}</span>}
                                  {log.oldValue && log.newValue && <ArrowRight size={12} className="text-slate-400" />}
                                  {log.newValue && <span className="text-indigo-700 font-bold">{log.newValue}</span>}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Transfer / Reassign Modal Popup */}
        {isReassignModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4 border border-gray-100">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-base">
                  <UserPlus className="text-indigo-600" size={20} />
                  Transfer / Reassign Task
                </div>
                <button
                  onClick={() => setIsReassignModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmitReassign} className="space-y-4">
                {/* Department Filter & Search */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Filter by Department
                    </label>
                    <select
                      value={reassignDeptFilter}
                      onChange={(e) => setReassignDeptFilter(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold capitalize outline-none"
                    >
                      <option value="all">All Departments</option>
                      <option value="development">Development Team</option>
                      <option value="digital_marketing">Digital Marketing Team</option>
                      <option value="seo">SEO & Content</option>
                      <option value="sales">Sales Team</option>
                      <option value="hr">Human Resources</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Search Employee
                    </label>
                    <input
                      type="text"
                      placeholder="Type name (e.g. dev, Vineet)..."
                      value={reassignSearchTerm}
                      onChange={(e) => setReassignSearchTerm(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-xs outline-none"
                    />
                  </div>
                </div>

                {/* Employee Selector */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Select New Employee <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={selectedNewAssignee}
                    onChange={(e) => setSelectedNewAssignee(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Choose New Employee --</option>
                    {usersList
                      .filter((u) => {
                        const uDept = (u.department || u.role || '').toLowerCase();
                        const filterDept = reassignDeptFilter.toLowerCase();
                        const matchesDept =
                          filterDept === 'all' ||
                          uDept === filterDept ||
                          (filterDept === 'development' && (uDept === 'development' || u.role === 'development')) ||
                          (filterDept === 'digital_marketing' && (uDept === 'digital_marketing' || u.role === 'digital_marketing')) ||
                          (filterDept === 'sales' && (uDept === 'sales' || u.role === 'sales')) ||
                          (filterDept === 'hr' && (uDept === 'hr' || u.role === 'hr'));

                        const matchesSearch =
                          !reassignSearchTerm ||
                          u.name?.toLowerCase().includes(reassignSearchTerm.toLowerCase()) ||
                          u.role?.toLowerCase().includes(reassignSearchTerm.toLowerCase());

                        return matchesDept && matchesSearch;
                      })
                      .map((u) => (
                        <option key={u._id || u.id} value={u._id || u.id}>
                          {u.name} ({u.role} - {u.department || 'General'})
                        </option>
                      ))}
                  </select>
                </div>

                {/* Transfer Reason */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Reason for Transfer (e.g., Leave / Resignation / Overload) <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reassignReason}
                    onChange={(e) => setReassignReason(e.target.value)}
                    placeholder="Enter detailed reason for transfer..."
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReassignModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReassign}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 disabled:opacity-50"
                  >
                    {submittingReassign ? 'Transferring...' : 'Submit Transfer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
