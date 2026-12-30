import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { projectsAPI, tasksAPI, usersAPI } from '../../api';
import { ArrowLeft, CheckSquare, Plus, Calendar, User, FolderKanban, Clock, Send, ShieldCheck, Tag, RefreshCw, CheckCircle2, Paperclip, FileText, UploadCloud, Download, Trash2, X, Phone, Mail, MessageSquare, Building, MapPin, Copy, ExternalLink } from 'lucide-react';
import Swal from 'sweetalert2';
import PaginationControls from '../../components/common/PaginationControls';
import HiveRiftLoader from '../../components/common/HiveRiftLoader';

const PROJECT_STATUSES = ['assigned', 'started', 'in_progress', 'review', 'client_review', 'completed', 'on_hold', 'cancelled'];
const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical'];
const PROGRESS_QUICK_PRESETS = [0, 25, 50, 75, 100];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [taskPage, setTaskPage] = useState(1);

  // Create Task Modal
  const [showTaskModal, setShowTaskModal] = useState(false);
  const emptyTaskData = {
    title: '', description: '', assignedTo: '', priority: 'medium', dueDate: ''
  };
  const [taskData, setTaskData] = useState(emptyTaskData);

  const [noteText, setNoteText] = useState('');

  const canSeeCommercialValue = ['admin', 'management', 'sales'].includes(user?.role);

  useEffect(() => {
    fetchProjectAndTasks();
    fetchUsers();
  }, [id]);

  const fetchProjectAndTasks = async () => {
    setLoading(true);
    try {
      const [pRes, tRes] = await Promise.all([
        projectsAPI.getOne(id),
        tasksAPI.getAll({ project: id }),
      ]);
      setProject(pRes.data.data);
      setTasks(tRes.data.data.tasks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await usersAPI.getAll({ limit: 100 });
      const allUsers = data.data.users || [];
      const filteredTechUsers = allUsers.filter(u =>
        ['development', 'digital_marketing'].includes(u.role) ||
        ['development', 'digital_marketing'].includes(u.department)
      );
      setUsers(filteredTechUsers.length > 0 ? filteredTechUsers : allUsers);
    } catch {}
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await projectsAPI.updateStatus(id, newStatus);
      if (newStatus === 'completed' && project?.progress < 100) {
        await projectsAPI.updateProgress(id, 100);
      }
      Swal.fire({ icon: 'success', title: `Project status set to ${newStatus.replace('_', ' ').toUpperCase()}`, timer: 1500, showConfirmButton: false });
      fetchProjectAndTasks();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Status update failed' });
    }
  };

  const handleProgressChange = async (newProgress) => {
    const pVal = Math.min(100, Math.max(0, Number(newProgress)));
    setUpdatingProgress(true);
    try {
      await projectsAPI.updateProgress(id, pVal);
      setProject(prev => prev ? { ...prev, progress: pVal } : prev);
      Swal.fire({ icon: 'success', title: `Progress updated to ${pVal}%!`, timer: 1000, showConfirmButton: false });
      fetchProjectAndTasks();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not update progress' });
    } finally {
      setUpdatingProgress(false);
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await tasksAPI.updateStatus(taskId, newStatus);
      fetchProjectAndTasks();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Task status update failed' });
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...taskData, project: id };
      Object.keys(payload).forEach(k => {
        if (payload[k] === '' || payload[k] === null || payload[k] === undefined) delete payload[k];
      });
      await tasksAPI.create(payload);
      Swal.fire({ icon: 'success', title: 'Task Created!', timer: 1200, showConfirmButton: false });
      setShowTaskModal(false);
      setTaskData(emptyTaskData);
      fetchProjectAndTasks();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to create task' });
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await projectsAPI.addNote(id, noteText);
      setNoteText('');
      fetchProjectAndTasks();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not add note' });
    }
  };

  const handleDirectFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      if (file.size > 15 * 1024 * 1024) {
        Swal.fire({ icon: 'warning', title: 'File too large', text: `${file.name} exceeds 15MB.` });
        continue;
      }
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          await projectsAPI.addAttachment(id, {
            name: file.name,
            url: ev.target.result,
            fileType: file.type || 'application/pdf',
            size: file.size,
          });
          Swal.fire({ icon: 'success', title: 'Document Uploaded!', timer: 1200, showConfirmButton: false });
          fetchProjectAndTasks();
        } catch (err) {
          Swal.fire({ icon: 'error', title: 'Upload failed', text: err.response?.data?.message || 'Failed to upload document' });
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleRemoveAttachment = async (index, attName) => {
    const res = await Swal.fire({
      title: 'Remove document?',
      text: `Are you sure you want to remove "${attName}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Remove'
    });
    if (res.isConfirmed) {
      try {
        await projectsAPI.removeAttachment(id, index);
        Swal.fire({ icon: 'success', title: 'Removed', timer: 1000, showConfirmButton: false });
        fetchProjectAndTasks();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not remove attachment' });
      }
    }
  };

  const handleDownloadAttachment = (att) => {
    const attUrl = typeof att === 'string' ? att : att.url;
    const attName = typeof att === 'string' ? att : att.name || 'Project_Document';
    if (!attUrl) return;
    const link = document.createElement('a');
    link.href = attUrl;
    link.download = attName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <HiveRiftLoader title="Loading Project Workspace" subtitle="Fetching tasks, milestones & client files..." />;
  if (!project) return <div>Project not found</div>;

  const completedTasksCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <div>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')} style={{ marginBottom: 16 }}>
        <ArrowLeft size={16} /> Back to Projects
      </button>

      {/* Header */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: 'var(--text-heading)' }}>{project.name}</h1>
              <span className={`badge badge-${project.status}`}>{project.status.replace('_', ' ').toUpperCase()}</span>
              <span className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--primary)', fontWeight: 700 }}>
                {project.projectId}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Building size={14} style={{ color: 'var(--primary)' }} />
                <span>Client: </span>
                <strong style={{ color: 'var(--text-heading)' }}>{project.client?.name || 'No Client Assigned'}</strong>
                {project.client?.company && <span>({project.client.company})</span>}
              </div>
              {project.client?.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={13} style={{ color: '#3452FF' }} />
                  <a
                    href={`tel:${project.client.phone}`}
                    style={{ color: '#3452FF', fontWeight: 700, textDecoration: 'none' }}
                    title="Call client"
                  >
                    {project.client.phone}
                  </a>
                </div>
              )}
              <div>• Department: <strong>{project.department?.replace('_', ' ').toUpperCase()}</strong></div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                setTaskData(emptyTaskData);
                setShowTaskModal(true);
              }}
            >
              <Plus size={16} /> Add Task
            </button>
          </div>
        </div>

        {/* Interactive Progress Bar & Quick Milestone Buttons */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-heading)' }}>Project Completion Progress</span>
              {tasks.length > 0 && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  ({completedTasksCount}/{tasks.length} Tasks Completed)
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: project.progress === 100 ? '#3452FF' : 'var(--primary)' }}>
                {project.progress}%
              </span>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="progress-bar-wrap" style={{ height: 12, borderRadius: 6, marginBottom: 12 }}>
            <div
              className="progress-bar-fill"
              style={{
                width: `${project.progress}%`,
                background: project.progress === 100 ? '#3452FF' : 'linear-gradient(90deg, #3452FF 0%, #3452FF 100%)',
                borderRadius: 6,
                transition: 'width 0.4s ease',
              }}
            />
          </div>

          {/* Quick Progress Buttons & Interactive Slider — ONLY for Assigned Developer / Technical Staff */}
          {['development', 'digital_marketing'].includes(user?.role) && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Update My Progress:</span>
                {PROGRESS_QUICK_PRESETS.map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProgressChange(p)}
                    className={`btn btn-sm ${project.progress === p ? 'btn-primary' : 'btn-secondary'}`}
                    style={{
                      padding: '3px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      borderRadius: 6,
                      background: project.progress === p ? '#3452FF' : undefined,
                    }}
                  >
                    {p}%
                  </button>
                ))}
              </div>

              {/* Slider for custom % */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Custom:</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={project.progress}
                  onChange={e => handleProgressChange(e.target.value)}
                  style={{ width: 120, cursor: 'pointer', accentColor: '#3452FF' }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Status Lifecycle Change bar */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
            Update Project Status:
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PROJECT_STATUSES.map(st => (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                className={`btn btn-sm ${project.status === st ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: 12, textTransform: 'capitalize' }}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="crm-grid-split-2-1">
        {/* Left column — Tasks & Requirements */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Tasks List */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Project Tasks ({tasks.length})</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/tasks?project=${id}`)}
                  title="Open this project in full Task Tracker"
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <FolderKanban size={13} style={{ color: 'var(--primary)' }} />
                  Open in Task Tracker
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setTaskData(emptyTaskData);
                    setShowTaskModal(true);
                  }}
                >
                  <Plus size={13} /> Add Task
                </button>
              </div>
            </div>

            {/* Project Task Mini Summary Bar */}
            {tasks.length > 0 && (() => {
              const completedCount = tasks.filter(t => ['completed', 'done', 'DONE', 'COMPLETED'].includes(t.status)).length;
              const inProgressCount = tasks.filter(t => ['in_progress', 'IN_PROGRESS'].includes(t.status)).length;
              const overdueCount = tasks.filter(t => !['completed', 'done', 'DONE', 'COMPLETED'].includes(t.status) && t.dueDate && new Date(t.dueDate) < new Date()).length;
              const calculatedProgress = Math.round((completedCount / tasks.length) * 100);

              return (
                <div style={{ padding: '10px 20px', background: '#F8FAFC', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12 }}>
                    <span>Total: <strong>{tasks.length}</strong></span>
                    <span style={{ color: '#1D35C7' }}>Done: <strong>{completedCount}</strong></span>
                    <span style={{ color: '#2563EB' }}>In Progress: <strong>{inProgressCount}</strong></span>
                    {overdueCount > 0 && (
                      <span style={{ color: '#DC2626', fontWeight: 700 }}>Overdue: {overdueCount}</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span>Task Velocity: <strong>{calculatedProgress}%</strong></span>
                    {project.progress !== calculatedProgress && (
                      <button
                        type="button"
                        onClick={() => handleProgressChange(calculatedProgress)}
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: 11, padding: '2px 8px', color: 'var(--primary)' }}
                        title="Sync project progress percentage with task completion"
                      >
                        Sync Progress
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {tasks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, padding: '16px 20px' }}>No tasks created for this project yet.</p>
            ) : (
              <div className="table-wrapper">
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Task Title</th>
                        <th>Assigned To</th>
                        <th>Priority</th>
                        <th>Due Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks
                        .slice((taskPage - 1) * 7, taskPage * 7)
                        .map(t => (
                        <tr key={t._id}>
                          <td style={{ fontWeight: 600 }}>
                            {t.title}
                            {t.clientApproved && (
                              <span style={{ marginLeft: 8, fontSize: 10, background: '#EEF2FF', color: '#2440EB', border: '1px solid #93C5FD', padding: '2px 6px', borderRadius: 4, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <CheckCircle2 size={11} /> Client Approved
                              </span>
                            )}
                          </td>
                          <td>{t.assignedTo?.name || 'Unassigned'}</td>
                          <td><span className={`badge badge-${t.priority}`}>{t.priority.toUpperCase()}</span></td>
                          <td style={{ fontSize: 12 }}>{new Date(t.dueDate).toLocaleDateString()}</td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: '3px 8px', fontSize: 12, width: 'auto', fontWeight: 600 }}
                              value={t.status?.toLowerCase()}
                              onChange={e => handleTaskStatusChange(t._id, e.target.value)}
                            >
                              <option value="todo">TO DO</option>
                              <option value="in_progress">IN PROGRESS</option>
                              <option value="review">REVIEW</option>
                              <option value="approved">APPROVED</option>
                              <option value="completed">COMPLETED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  currentPage={taskPage}
                  totalPages={Math.ceil(tasks.length / 7) || 1}
                  totalItems={tasks.length}
                  itemsPerPage={7}
                  onPageChange={setTaskPage}
                />
              </div>
            )}
          </div>

          {/* Technical Requirements */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 8 }}>Requirements & Tech Stack</h3>
            <p style={{ fontSize: 14, color: 'var(--text-body)', lineHeight: 1.6, margin: 0 }}>
              {project.requirements || 'No specific technical requirements documented.'}
            </p>
          </div>

          {/* Project Attachments & Documents (PDF / DOC) */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Paperclip size={18} style={{ color: 'var(--primary)' }} />
                <h3 className="card-title" style={{ margin: 0 }}>Project Documents & PDF Attachments</h3>
              </div>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <UploadCloud size={14} />
                Upload File
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.csv,.xlsx"
                  onChange={handleDirectFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {project.attachments && project.attachments.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                {project.attachments.map((att, idx) => {
                  const attName = typeof att === 'string' ? att : att.name || `Document_${idx + 1}`;
                  const attUrl = typeof att === 'string' ? att : att.url;
                  const isPdf = attName.toLowerCase().endsWith('.pdf');
                  const ext = attName.split('.').pop()?.toUpperCase() || 'FILE';
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 10
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{
                          padding: '6px 10px',
                          borderRadius: 6,
                          background: isPdf ? '#FEE2E2' : '#E0F2FE',
                          color: isPdf ? '#DC2626' : '#0284C7',
                          fontWeight: 800,
                          fontSize: 12
                        }}>
                          {isPdf ? 'PDF' : ext}
                        </div>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-heading)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }} title={attName}>
                            {attName}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            {att.size ? `${(att.size / 1024).toFixed(1)} KB • ` : ''}
                            {att.uploadedAt ? new Date(att.uploadedAt).toLocaleDateString() : 'Attached'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                        {attUrl && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '3px 8px', fontSize: 11 }}
                            onClick={() => handleDownloadAttachment(att)}
                          >
                            <Download size={13} /> View / Download
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--red)', padding: '3px 6px' }}
                          onClick={() => handleRemoveAttachment(idx, attName)}
                          title="Remove file"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px dashed var(--border)' }}>
                <FileText size={24} style={{ color: 'var(--text-muted)', marginBottom: 4 }} />
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-heading)' }}>No attachments uploaded yet</div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '2px 0 10px' }}>
                  Attach scope PDF, client documents, wireframes, or credentials here.
                </p>
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <UploadCloud size={14} />
                  Upload First Document
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.csv,.xlsx"
                    onChange={handleDirectFileUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Project Notes */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Project Discussion & Notes</h3>
            <form onSubmit={handleAddNote} style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
              <input className="form-input" placeholder="Add technical note or updates..." value={noteText} onChange={e => setNoteText(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm">Post</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {project.notes?.map((n, i) => (
                <div key={i} style={{ padding: 10, background: 'var(--bg-secondary)', borderRadius: 8, fontSize: 13 }}>
                  <div>{n.text}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column — Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Client & Contact Details Card */}
          <div className="card" style={{ border: '1px solid #C7D2FE', background: '#F5F7FF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building size={18} style={{ color: '#3452FF' }} />
                <h3 className="card-title" style={{ margin: 0, color: '#3452FF', fontSize: 15 }}>Client & Contact Details</h3>
              </div>
              <span className="badge" style={{ background: '#EEF2FF', color: '#3452FF', fontWeight: 700, fontSize: 11 }}>
                Project Client
              </span>
            </div>

            {project.client ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
                <div>
                  <div style={{ fontSize: 11, color: '#2440EB', fontWeight: 700, textTransform: 'uppercase' }}>Client Name</div>
                  <div style={{ fontWeight: 800, color: '#1D35C7', fontSize: 15 }}>{project.client.name}</div>
                  {project.client.company && (
                    <div style={{ fontSize: 12, color: '#2440EB', fontWeight: 600 }}>{project.client.company}</div>
                  )}
                </div>

                {/* Phone / Mobile */}
                <div style={{ borderTop: '1px solid #C7D2FE', paddingTop: 10 }}>
                  <div style={{ fontSize: 11, color: '#2440EB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                    Mobile / Contact No.
                  </div>
                  {project.client.phone ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <a
                        href={`tel:${project.client.phone}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 14,
                          fontWeight: 700,
                          color: '#3452FF',
                          textDecoration: 'none',
                        }}
                      >
                        <Phone size={15} style={{ color: '#3452FF' }} />
                        {project.client.phone}
                      </a>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '2px 6px', color: '#2440EB' }}
                        title="Copy Mobile Number"
                        onClick={() => {
                          navigator.clipboard.writeText(project.client.phone);
                          Swal.fire({ icon: 'success', title: 'Copied!', text: `Phone number ${project.client.phone} copied to clipboard`, timer: 1200, showConfirmButton: false });
                        }}
                      >
                        <Copy size={13} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Not provided</div>
                  )}
                </div>

                {/* WhatsApp */}
                {(project.client.whatsapp || project.client.phone) && (
                  <div style={{ borderTop: '1px solid #C7D2FE', paddingTop: 10 }}>
                    <div style={{ fontSize: 11, color: '#2440EB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                      WhatsApp
                    </div>
                    <a
                      href={`https://wa.me/${(project.client.whatsapp || project.client.phone).replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#3452FF',
                        textDecoration: 'none',
                        background: '#EEF2FF',
                        padding: '6px 12px',
                        borderRadius: 6,
                        width: 'fit-content',
                      }}
                    >
                      <MessageSquare size={13} />
                      Chat on WhatsApp ({project.client.whatsapp || project.client.phone})
                    </a>
                  </div>
                )}

                {/* Email */}
                {project.client.email && (
                  <div style={{ borderTop: '1px solid #C7D2FE', paddingTop: 10 }}>
                    <div style={{ fontSize: 11, color: '#2440EB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                      Email Address
                    </div>
                    <a
                      href={`mailto:${project.client.email}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#3452FF', fontWeight: 600, textDecoration: 'none', wordBreak: 'break-all' }}
                    >
                      <Mail size={14} style={{ color: '#3452FF' }} />
                      {project.client.email}
                    </a>
                  </div>
                )}

                {/* Address / Location */}
                {(project.client.city || project.client.address) && (
                  <div style={{ borderTop: '1px solid #C7D2FE', paddingTop: 10 }}>
                    <div style={{ fontSize: 11, color: '#2440EB', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>
                      Location
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12, color: '#1D35C7' }}>
                      <MapPin size={14} style={{ color: '#3452FF', flexShrink: 0, marginTop: 2 }} />
                      <div>
                        {project.client.address && <div>{project.client.address}</div>}
                        {project.client.city && <div style={{ fontWeight: 600 }}>{project.client.city}</div>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                No client details linked to this project.
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 16 }}>Project Meta</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
              <div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Assigned Project Team ({project.assignedTeam?.length || (project.assignedTo ? 1 : 0)})
                </div>
                {project.assignedTeam && project.assignedTeam.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {project.assignedTeam.map((m, idx) => {
                      const devName = m.user?.name || 'Developer';
                      const devRole = m.user?.role === 'development' ? 'Developer' : m.user?.role === 'digital_marketing' ? 'Digital Marketer' : m.user?.role;
                      return (
                        <div
                          key={idx}
                          style={{
                            padding: '8px 10px',
                            background: '#EEF2FF',
                            border: '1px solid #C7D2FE',
                            borderRadius: 8,
                          }}
                        >
                          <div style={{ fontWeight: 700, color: '#3452FF', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <User size={14} color="#3452FF" />
                            {devName}
                            <span style={{ fontSize: 11, color: '#2440EB', fontWeight: 600 }}>({devRole})</span>
                          </div>
                          {m.roleTask && (
                            <div style={{ fontSize: 12, color: '#1D35C7', marginTop: 4, fontWeight: 600, paddingLeft: 20 }}>
                              • {m.roleTask}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{project.assignedTo?.name || 'Unassigned'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{project.assignedTo?.email}</div>
                  </div>
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Department / Service</div>
                <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                  {project.service || project.department?.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Start Date</div>
                <div style={{ fontWeight: 500 }}>{new Date(project.startDate).toLocaleDateString()}</div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Deadline</div>
                <div style={{ fontWeight: 600, color: 'var(--red)' }}>{new Date(project.deadline).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Create Project Task</h3>
              <button className="modal-close" onClick={() => { setShowTaskModal(false); setTaskData(emptyTaskData); }}>×</button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label required">Task Title</label>
                  <input className="form-input" required placeholder="Setup API Authentication" value={taskData.title} onChange={e => setTaskData({ ...taskData, title: e.target.value })} />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Assign To</label>
                    <select className="form-select" required value={taskData.assignedTo} onChange={e => setTaskData({ ...taskData, assignedTo: e.target.value })}>
                      <option value="">Select Developer</option>
                       {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={taskData.priority} onChange={e => setTaskData({ ...taskData, priority: e.target.value })}>
                      {TASK_PRIORITIES.map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label required">Due Date</label>
                  <input type="date" className="form-input" required value={taskData.dueDate} onChange={e => setTaskData({ ...taskData, dueDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowTaskModal(false); setTaskData(emptyTaskData); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
