import { useState, useEffect, useRef } from 'react';
import { projectsAPI, clientsAPI, usersAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Plus, Search, FolderKanban, Calendar, User, Users, Eye, CheckSquare, Trash2, UploadCloud, Paperclip, FileText, X, Download, Phone, Mail, MessageSquare, Building } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PaginationControls from '../../components/common/PaginationControls';

const PROJECT_STATUSES = ['all', 'active', 'assigned', 'started', 'in_progress', 'review', 'client_review', 'completed', 'on_hold', 'cancelled'];
const DEPARTMENTS = ['digital_marketing', 'development', 'design', 'other'];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlStatusParam = searchParams.get('status') || '';
  const urlResetParam = searchParams.get('reset') || '';
  const hasUrlFilter = Boolean((urlStatusParam && PROJECT_STATUSES.includes(urlStatusParam)) || urlResetParam);

  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState(() => {
    if (urlStatusParam && PROJECT_STATUSES.includes(urlStatusParam)) return urlStatusParam;
    if (urlResetParam) return 'all';
    return sessionStorage.getItem('projects_statusTab') || 'all';
  });
  const [search, setSearch] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('projects_search') || '')));
  const [deptFilter, setDeptFilter] = useState(() => (hasUrlFilter ? '' : (sessionStorage.getItem('projects_deptFilter') || '')));
  const [projectPage, setProjectPage] = useState(() => {
    if (hasUrlFilter) return 1;
    const saved = sessionStorage.getItem('projects_page');
    return saved ? parseInt(saved, 10) : 1;
  });

  const lastUrlKeyRef = useRef(searchParams.toString());

  useEffect(() => {
    const currentKey = searchParams.toString();
    if (currentKey === lastUrlKeyRef.current) return;
    lastUrlKeyRef.current = currentKey;
    if (!hasUrlFilter) return;
    if (urlStatusParam && PROJECT_STATUSES.includes(urlStatusParam)) {
      setStatusTab(urlStatusParam);
    } else if (urlResetParam) {
      setStatusTab('all');
    }
    setSearch('');
    setDeptFilter('');
    setProjectPage(1);
  }, [searchParams, hasUrlFilter, urlStatusParam, urlResetParam]);
  const [showModal, setShowModal] = useState(false);
  const [clients, setClients] = useState([]);
  const [techUsers, setTechUsers] = useState([]);
  const [devSearch, setDevSearch] = useState('');

  useEffect(() => {
    sessionStorage.setItem('projects_statusTab', statusTab);
    sessionStorage.setItem('projects_search', search);
    sessionStorage.setItem('projects_deptFilter', deptFilter);
    sessionStorage.setItem('projects_page', projectPage.toString());
  }, [statusTab, search, deptFilter, projectPage]);

  const [formData, setFormData] = useState({
    name: '', client: '', department: 'development', service: 'Web Development', assignedTo: '', startDate: new Date().toISOString().split('T')[0], deadline: '', requirements: '', attachments: []
  });

  useEffect(() => {
    fetchProjects();
    fetchClientsAndUsers();
  }, [statusTab, search, deptFilter]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusTab !== 'all' && statusTab !== 'active') params.status = statusTab;
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      const { data } = await projectsAPI.getAll(params);
      let list = data.data.projects || [];

      if (statusTab === 'active') {
        list = list.filter(p => ['assigned', 'started', 'in_progress', 'review', 'client_review'].includes(p.status));
      }

      const role = String(user?.role || '').toLowerCase().trim();
      const isDevHead = Boolean(user?.isDepartmentHead) && (user?.department === 'development' || role === 'development');
      const isAdmin = role === 'admin' || role === 'management' || role === 'super_admin' || isDevHead;

      if (!isAdmin && user) {
        const uId = (user._id || user.id || '').toString();
        const uDept = String(user.department || user.role || '').toLowerCase();
        list = list.filter(p => {
          const assignedById = (p.assignedBy?._id || p.assignedBy || '').toString();
          const assignedToId = (p.assignedTo?._id || p.assignedTo || '').toString();
          const isTeamMember = p.assignedTeam?.some(m => (m.user?._id || m.user || '').toString() === uId);
          const isSameDept = p.department && p.department.toLowerCase() === uDept;
          return (assignedById && assignedById === uId) || (assignedToId && assignedToId === uId) || isTeamMember || isSameDept;
        });
      }

      setProjects(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClientsAndUsers = async () => {
    try {
      const [cRes, uRes] = await Promise.all([
        clientsAPI.getAll({ limit: 10000 }),
        usersAPI.getAll({ limit: 10000 }),
      ]);
      setClients(cRes.data.data.clients || []);
      const allUsers = uRes.data.data.users || [];
      const filteredTechUsers = allUsers.filter(u =>
        ['development', 'digital_marketing'].includes(u.role) ||
        ['development', 'digital_marketing'].includes(u.department)
      );
      setTechUsers(filteredTechUsers.length > 0 ? filteredTechUsers : allUsers);
    } catch { }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach(file => {
      if (file.size > 15 * 1024 * 1024) {
        Swal.fire({ icon: 'warning', title: 'File too large', text: `${file.name} exceeds 15MB limit.` });
        return;
      }
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const fileObj = {
          name: file.name,
          url: uploadEvent.target.result,
          fileType: file.type || 'application/pdf',
          size: file.size,
          uploadedAt: new Date(),
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...(prev.attachments || []), fileObj]
        }));
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: (prev.attachments || []).filter((_, idx) => idx !== index)
    }));
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      Object.keys(payload).forEach(k => {
        if (payload[k] === '' || payload[k] === null || payload[k] === undefined) delete payload[k];
      });
      await projectsAPI.create(payload);
      Swal.fire({ icon: 'success', title: 'Project Assigned!', text: 'Project created and assigned to tech team successfully', timer: 1500, showConfirmButton: false });
      setShowModal(false);
      setFormData({
        name: '', client: '', department: 'development', service: 'Web Development', assignedTo: '', startDate: new Date().toISOString().split('T')[0], deadline: '', requirements: '', attachments: []
      });
      fetchProjects();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Failed to create project' });
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    const res = await Swal.fire({
      title: 'Delete Project?',
      text: `Are you sure you want to delete "${name}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
    });
    if (res.isConfirmed) {
      try {
        await projectsAPI.delete(id);
        Swal.fire({ icon: 'success', title: 'Deleted', timer: 1200, showConfirmButton: false });
        fetchProjects();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed to delete' });
      }
    }
  };

  const filteredProjects = projects.filter(p => {
    const s = search.toLowerCase();
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(s) ||
      p.projectId.toLowerCase().includes(s) ||
      (p.client?.name && p.client.name.toLowerCase().includes(s)) ||
      (p.client?.company && p.client.company.toLowerCase().includes(s)) ||
      (p.client?.phone && p.client.phone.includes(s));
    const matchesDept = !deptFilter || p.department === deptFilter;
    const matchesStatus = statusTab === 'all' || p.status === statusTab;
    return matchesSearch && matchesDept && matchesStatus;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, minWidth: 0, boxSizing: 'border-box' }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          flexShrink: 0,
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Technical Projects
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#EEF2FF',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <FolderKanban size={12} /> DELIVERY PIPELINE
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            Assign, track deliverables, and manage Development & Marketing projects
          </p>
        </div>

        <button
          className="btn"
          style={{
            background: '#FFFFFF',
            color: '#1D35C7',
            border: 'none',
            borderRadius: 10,
            padding: '9px 16px',
            fontWeight: 700,
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}
          onClick={() => setShowModal(true)}
        >
          <Plus size={16} /> Assign New Project
        </button>
      </div>

      {/* Status Tabs & Filters Card */}
      <div
        style={{
          flexShrink: 0,
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '10px 14px', borderBottom: '1px solid #E2E8F0', overflowX: 'auto' }}>
          <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            {PROJECT_STATUSES.map((s) => {
              const isActive = statusTab === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setStatusTab(s);
                    setProjectPage(1);
                    if (urlStatusParam || urlResetParam) {
                      const next = new URLSearchParams(searchParams);
                      next.delete('status');
                      next.delete('reset');
                      lastUrlKeyRef.current = next.toString();
                      setSearchParams(next, { replace: true });
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: isActive ? '1px solid #3452FF' : '1px solid transparent',
                    background: isActive ? '#3452FF' : '#F8FAFC',
                    color: isActive ? '#FFFFFF' : '#475569',
                    fontSize: 11.5,
                    fontWeight: isActive ? 700 : 600,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {s.replace('_', ' ').toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            padding: '10px 16px',
            background: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div className="search-box" style={{ flex: '1 1 260px', maxWidth: 420, background: '#FFFFFF' }}>
            <Search size={15} />
            <input
              className="search-input"
              placeholder="Search by project name, ID, client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ maxWidth: 220, background: '#FFFFFF' }}
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      <div
        className="table-wrapper"
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="loading-spinner" style={{ margin: '0 auto' }} /></div>
        ) : filteredProjects.length === 0 ? (
          <div className="empty-state">
            <FolderKanban />
            <h3>No Projects Found</h3>
            <p>Assign technical projects to Development & Digital Marketing teams.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                  <tr>
                    <th>Project ID</th>
                    <th>Project Name</th>
                    <th>Client & Contact</th>
                    <th>Department</th>
                    <th>Assigned Tech</th>
                    <th>Progress</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects
                    .slice((projectPage - 1) * 10, projectPage * 10)
                    .map(p => (
                      <tr key={p._id} onClick={() => navigate(`/projects/${p._id}`)}>
                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{p.projectId}</td>
                        <td style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{p.name}</td>
                        <td>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                              {p.client?.name || <span style={{ color: 'var(--text-muted)' }}>No Client</span>}
                            </div>
                            {p.client?.company && (
                              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>
                                {p.client.company}
                              </div>
                            )}
                            {p.client?.phone && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                                <a
                                  href={`tel:${p.client.phone}`}
                                  onClick={e => e.stopPropagation()}
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: '#3452FF',
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    background: '#EEF2FF',
                                    padding: '2px 6px',
                                    borderRadius: 4,
                                    border: '1px solid #C7D2FE',
                                  }}
                                  title="Click to call client"
                                >
                                  <Phone size={10} color="#3452FF" />
                                  {p.client.phone}
                                </a>
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="badge" style={{ background: 'var(--bg-secondary)', color: 'var(--text-body)' }}>
                            {p.department?.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          {p.assignedTeam && p.assignedTeam.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                              {p.assignedTeam.map((m, i) => {
                                const devName = m.user?.name || 'Developer';
                                return (
                                  <span
                                    key={i}
                                    className="badge"
                                    style={{ background: '#EEF2FF', color: '#3452FF', border: '1px solid #C7D2FE', fontSize: 11, fontWeight: 700 }}
                                    title={m.roleTask ? `${devName}: ${m.roleTask}` : devName}
                                  >
                                    {devName}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            p.assignedTo?.name || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="progress-bar-wrap" style={{ width: 80 }}>
                              <div className="progress-bar-fill" style={{ width: `${p.progress}%` }} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700 }}>{p.progress}%</span>
                          </div>
                        </td>
                        <td style={{ fontSize: 13 }}>{new Date(p.deadline).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge badge-${p.status}`}>
                            {p.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/projects/${p._id}`); }}>
                            <Eye size={15} />
                          </button>
                          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={(e) => handleDelete(p._id, p.name, e)}>
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={projectPage}
                totalPages={Math.ceil(filteredProjects.length / 10) || 1}
                totalItems={filteredProjects.length}
                itemsPerPage={10}
                onPageChange={setProjectPage}
              />
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">Create Technical Project</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Project Name</label>
                    <input className="form-input" required placeholder="E-commerce Redesign" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Select Client</label>
                    <select className="form-select" required value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })}>
                      <option value="">Select Client</option>
                      {clients.map(c => <option key={c._id} value={c._id}>{c.name} ({c.company || 'Individual'})</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Department</label>
                    <select className="form-select" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}>
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d.replace('_', ' ').toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Service Type</label>
                    <input className="form-input" placeholder="SEO / Web Dev" value={formData.service} onChange={e => setFormData({ ...formData, service: e.target.value })} />
                  </div>
                </div>

                {/* Multi-Developer Assignment & Responsibilities Section */}
                <div className="form-group" style={{ marginTop: 4 }}>
                  <label className="form-label" style={{ fontWeight: 800, color: 'var(--text-heading)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={16} color="var(--primary)" />
                    Assign Developers & Technical Team (Select Multiple)
                  </label>

                  {/* Search Developer Input Field */}
                  <div style={{ position: 'relative', marginBottom: 8 }}>
                    <Search size={14} color="#64748B" style={{ position: 'absolute', left: 10, top: 9 }} />
                    <input
                      type="text"
                      placeholder="Search developer by name..."
                      value={devSearch}
                      onChange={e => setDevSearch(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px 12px 6px 32px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                        fontSize: '12.5px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Multi-Select Developer Pills with Scrollbar */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      padding: '10px 12px',
                      background: 'var(--bg-secondary)',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      marginBottom: '8px',
                      maxHeight: '95px',
                      overflowY: 'auto'
                    }}
                  >
                    {techUsers
                      .filter(u => !devSearch || u.name?.toLowerCase().includes(devSearch.toLowerCase()) || u.role?.toLowerCase().includes(devSearch.toLowerCase()))
                      .map(u => {
                        const isSelected = (formData.assignedTeam || []).some(m => m.user === u._id);
                        return (
                          <label
                            key={u._id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '5px 12px',
                              borderRadius: '20px',
                              background: isSelected ? '#EEF2FF' : '#FFFFFF',
                              border: `1.5px solid ${isSelected ? '#3452FF' : '#CBD5E1'}`,
                              color: isSelected ? '#3452FF' : '#334155',
                              fontWeight: isSelected ? 700 : 500,
                              fontSize: '12.5px',
                              cursor: 'pointer',
                              userSelect: 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                const currentTeam = formData.assignedTeam || [];
                                if (e.target.checked) {
                                  const updated = [...currentTeam, { user: u._id, roleTask: '' }];
                                  setFormData({
                                    ...formData,
                                    assignedTeam: updated,
                                    assignedTo: formData.assignedTo || u._id
                                  });
                                } else {
                                  const updated = currentTeam.filter(m => m.user !== u._id);
                                  setFormData({
                                    ...formData,
                                    assignedTeam: updated,
                                    assignedTo: updated.length > 0 ? updated[0].user : ''
                                  });
                                }
                              }}
                              style={{ accentColor: '#3452FF', cursor: 'pointer' }}
                            />
                            <span>{u.name} ({u.role === 'development' ? 'Developer' : u.role === 'digital_marketing' ? 'Digital Marketer' : u.role})</span>
                          </label>
                        );
                      })}
                  </div>

                  {/* Individual Task / Responsibility Input Cards for Selected Members (with Scrollbar) */}
                  {formData.assignedTeam && formData.assignedTeam.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        marginTop: 8,
                        marginBottom: 12,
                        maxHeight: '140px',
                        overflowY: 'auto',
                        paddingRight: '4px'
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>
                        Specify Individual Responsibilities & Tasks for Each Developer:
                      </div>
                      {formData.assignedTeam.map((m, idx) => {
                        const u = techUsers.find(userObj => userObj._id === m.user) || { name: 'Developer', role: 'Dev' };
                        return (
                          <div
                            key={m.user || idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '8px 12px',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              borderRadius: '8px'
                            }}
                          >
                            <div style={{ minWidth: 140, fontWeight: 700, fontSize: 12.5, color: '#3452FF', display: 'flex', alignItems: 'center', gap: 6 }}>
                              <User size={14} color="#3452FF" />
                              <span>{u.name}</span>
                            </div>
                            <input
                              type="text"
                              className="form-input"
                              placeholder={`Specify task/module (e.g. Backend APIs, Frontend Dashboard, Database design)...`}
                              value={m.roleTask || ''}
                              onChange={(e) => {
                                const updated = [...formData.assignedTeam];
                                updated[idx] = { ...updated[idx], roleTask: e.target.value };
                                setFormData({ ...formData, assignedTeam: updated });
                              }}
                              style={{ fontSize: 12.5, padding: '5px 10px', height: 'auto' }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Start Date</label>
                    <input type="date" className="form-input" required value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label required">Deadline</label>
                    <input type="date" className="form-input" required value={formData.deadline} onChange={e => setFormData({ ...formData, deadline: e.target.value })} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Technical Requirements & Scope</label>
                  <textarea className="form-textarea" placeholder="Tech stack, features, API requirements, credentials..." value={formData.requirements} onChange={e => setFormData({ ...formData, requirements: e.target.value })} />
                </div>

                {/* File / PDF / Document Upload */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Paperclip size={15} style={{ color: 'var(--primary)' }} />
                      Attach PDF / Documents / Wireframes
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Max 15MB each</span>
                  </label>

                  <div style={{
                    border: '2px dashed var(--border)',
                    borderRadius: 8,
                    padding: '14px',
                    textAlign: 'center',
                    background: 'var(--bg-secondary)',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'border-color 0.2s'
                  }}>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.csv,.xlsx"
                      onChange={handleFileUpload}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer'
                      }}
                    />
                    <UploadCloud size={24} style={{ color: 'var(--primary)', marginBottom: 4 }} />
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-heading)' }}>
                      Click or drag files here to attach PDF or Documents
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      Supports: PDF, DOC, DOCX, TXT, Images, ZIP, Excel
                    </div>
                  </div>

                  {/* Attached Files List */}
                  {formData.attachments && formData.attachments.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
                      {formData.attachments.map((att, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            background: 'var(--bg-main)',
                            border: '1px solid var(--border)',
                            borderRadius: 6
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
                            <div style={{
                              padding: '4px 8px',
                              borderRadius: 4,
                              background: att.name?.toLowerCase().endsWith('.pdf') ? '#FEE2E2' : '#E0F2FE',
                              color: att.name?.toLowerCase().endsWith('.pdf') ? '#DC2626' : '#0284C7',
                              fontWeight: 700,
                              fontSize: 11
                            }}>
                              {att.name?.toLowerCase().endsWith('.pdf') ? 'PDF' : att.name?.split('.').pop()?.toUpperCase() || 'FILE'}
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-heading)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: 280 }}>
                                {att.name}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                {(att.size / 1024).toFixed(1)} KB
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeAttachment(idx)}
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--red)', padding: '4px 6px' }}
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
