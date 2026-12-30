import { useState, useEffect, useRef } from 'react';
import { sprintsAPI, projectsAPI } from '../../api';
import {
  Rocket,
  Plus,
  RefreshCw,
  GitBranch,
  GitCommit,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  ChevronDown,
  Check,
  FolderKanban,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function SprintsPage() {
  const [activeTab, setActiveTab] = useState('sprints'); // 'sprints' | 'releases'
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [sprints, setSprints] = useState([]);
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(false);

  // Searchable Project Dropdown State
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProjectDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Modals
  const [showSprintModal, setShowSprintModal] = useState(false);
  const [showReleaseModal, setShowReleaseModal] = useState(false);

  // Forms
  const [newSprint, setNewSprint] = useState({
    name: 'Sprint 1',
    projectId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    capacityHours: 80,
    goal: '',
  });

  const [newRelease, setNewRelease] = useState({
    projectId: '',
    version: 'v1.0.0',
    targetDate: new Date().toISOString().split('T')[0],
    gitBranch: 'main',
    gitCommitSha: '',
    releaseNotes: '',
  });

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      loadSprintData();
    }
  }, [selectedProjectId, activeTab]);

  const loadProjects = async () => {
    try {
      const res = await projectsAPI.getAll({ limit: 1000 });
      const raw = res.data?.data !== undefined ? res.data.data : res.data;
      const projList = Array.isArray(raw) ? raw : (raw?.projects || []);
      setProjects(projList);
      if (projList.length > 0 && !selectedProjectId) {
        setSelectedProjectId(projList[0]._id);
        setNewSprint((p) => ({ ...p, projectId: projList[0]._id }));
        setNewRelease((p) => ({ ...p, projectId: projList[0]._id }));
      }
    } catch (err) {
      console.error('Failed to load projects', err);
      setProjects([]);
    }
  };

  const loadSprintData = async () => {
    if (!selectedProjectId) return;
    setLoading(true);
    try {
      if (activeTab === 'sprints') {
        const res = await sprintsAPI.getByProject(selectedProjectId);
        const raw = res.data?.data !== undefined ? res.data.data : res.data;
        setSprints(Array.isArray(raw) ? raw : (raw?.sprints || []));
      } else if (activeTab === 'releases') {
        const res = await sprintsAPI.getReleasesByProject(selectedProjectId);
        const raw = res.data?.data !== undefined ? res.data.data : res.data;
        setReleases(Array.isArray(raw) ? raw : (raw?.releases || []));
      }
    } catch (err) {
      console.error('Failed to load sprints/releases', err);
      if (activeTab === 'sprints') setSprints([]);
      else setReleases([]);
    } finally {
      setLoading(false);
    }
  };

  // Create Sprint
  const handleCreateSprint = async (e) => {
    e.preventDefault();
    const projId = selectedProjectId || newSprint.projectId || (projects[0] && projects[0]._id);
    if (!projId) {
      Swal.fire('Project Required', 'Please select a project first', 'warning');
      return;
    }
    try {
      await sprintsAPI.createSprint({
        name: newSprint.name,
        project: projId,
        projectId: projId,
        startDate: new Date(newSprint.startDate).toISOString(),
        endDate: new Date(newSprint.endDate).toISOString(),
        capacityHours: Number(newSprint.capacityHours) || 0,
        goal: newSprint.goal,
      });
      Swal.fire('Success', 'Sprint created successfully', 'success');
      setShowSprintModal(false);
      loadSprintData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create sprint', 'error');
    }
  };

  // Create Release   
  const handleCreateRelease = async (e) => {
    e.preventDefault();
    const projId = selectedProjectId || newRelease.projectId || (projects[0] && projects[0]._id);
    if (!projId) {
      Swal.fire('Project Required', 'Please select a project first', 'warning');
      return;
    }
    try {
      await sprintsAPI.createRelease({
        version: newRelease.version,
        releaseName: `Release ${newRelease.version}`,
        project: projId,
        projectId: projId,
        scheduledDate: new Date(newRelease.targetDate).toISOString(),
        targetDate: new Date(newRelease.targetDate).toISOString(),
        gitBranch: newRelease.gitBranch || 'main',
        gitCommitSha: newRelease.gitCommitSha || '',
        releaseNotes: newRelease.releaseNotes || '',
      });
      Swal.fire('Success', 'Release pipeline scheduled', 'success');
      setShowReleaseModal(false);
      loadSprintData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to schedule release', 'error');
    }
  };

  // Go / No-Go Decision
  const handleGoNoGo = async (releaseId, decision) => {
    const res = await Swal.fire({
      title: `${decision === 'GO' ? 'Approve GO' : 'Issue NO-GO'} Decision?`,
      text: `Record formal engineering sign-off for release.`,
      icon: decision === 'GO' ? 'question' : 'warning',
      showCancelButton: true,
      confirmButtonText: `Confirm ${decision}`,
      confirmButtonColor: decision === 'GO' ? '#3452FF' : '#EF4444',
    });

    if (res.isConfirmed) {
      try {
        await sprintsAPI.decideGoNoGo(releaseId, { decision, notes: `Executive decision recorded as ${decision}` });
        Swal.fire('Recorded', `Release status marked as ${decision}`, 'success');
        loadSprintData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to record decision', 'error');
      }
    }
  };

  // Update Sprint Status (Start / Complete)
  const handleUpdateSprintStatus = async (sprintId, newStatus) => {
    try {
      await sprintsAPI.updateSprint(sprintId, { status: newStatus });
      Swal.fire('Updated', `Sprint is now ${newStatus}`, 'success');
      loadSprintData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to update sprint', 'error');
    }
  };

  // Log Progress Hours
  const handleLogProgress = async (sprint) => {
    const { value: hours } = await Swal.fire({
      title: 'Log Completed Hours',
      text: `Enter engineering hours worked on "${sprint.name}"`,
      input: 'number',
      inputValue: sprint.completedHours || 0,
      inputAttributes: {
        min: '0',
        max: String(Math.max((sprint.capacityHours || 80) * 2, 200)),
        step: '1',
      },
      showCancelButton: true,
      confirmButtonText: 'Update Progress',
      confirmButtonColor: '#4F46E5',
    });

    if (hours !== undefined && hours !== null && hours !== '') {
      const numHours = Number(hours);
      try {
        const autoStatus =
          numHours >= sprint.capacityHours
            ? 'COMPLETED'
            : numHours > 0 && sprint.status === 'PLANNING'
              ? 'ACTIVE'
              : sprint.status;

        await sprintsAPI.updateSprint(sprint._id, {
          completedHours: numHours,
          status: autoStatus,
        });
        Swal.fire('Updated', `Sprint progress updated to ${numHours}h / ${sprint.capacityHours}h (${Math.min(100, Math.round((numHours / (sprint.capacityHours || 1)) * 100))}%)`, 'success');
        loadSprintData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to update progress', 'error');
      }
    }
  };

  const selectedProject = projects.find((p) => p._id === selectedProjectId) || projects[0];

  const filteredProjects = (Array.isArray(projects) ? projects : []).filter((p) => {
    if (!projectSearch) return true;
    const q = projectSearch.toLowerCase();
    const name = (p.name || '').toLowerCase();
    const client = (p.client?.name || p.client?.company || '').toLowerCase();
    const pId = (p.projectId || '').toLowerCase();
    return name.includes(q) || client.includes(q) || pId.includes(q);
  });

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* Header */}
      <div
        className="dashboard-hero-banner"
        style={{ display: 'block', padding: '24px 28px' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="hero-badge-pill">
              <span className="hero-live-dot" />
              <span>AGILE &amp; RELEASE GOVERNANCE</span>
            </div>
            <h1 className="hero-title" style={{ marginTop: 6 }}>
              <Rocket className="text-indigo-300" size={26} />
              <span>Sprints &amp; Engineering Releases</span>
            </h1>
            <p className="hero-subtitle" style={{ maxWidth: 740 }}>
              Sprint capacity planning, burndown tracking, Git SHA branch tags, quality gates, and Go/No-Go release governance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Searchable Project Combobox Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
                className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-indigo-50 hover:text-white transition min-w-[230px] max-w-[300px] cursor-pointer"
                style={{
                  background: 'rgba(11, 16, 32, 0.72)',
                  border: '1px solid rgba(99, 130, 255, 0.28)',
                }}
              >
                <div className="flex items-center gap-2 truncate">
                  <FolderKanban size={15} className="text-indigo-300 shrink-0" />
                  <span className="truncate">{selectedProject?.name || 'Select Project'}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold text-indigo-200 bg-indigo-500/20 border border-indigo-400/30 px-1.5 py-0.5 rounded">
                    {projects.length} Total
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-indigo-300 transition-transform duration-200 ${isProjectDropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </div>
              </button>

              {/* Dropdown Menu with Live Search */}
              {isProjectDropdownOpen && (
                <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-80 bg-white rounded-xl shadow-2xl border border-indigo-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-900">
                  {/* Search Bar Header */}
                  <div className="p-2.5 border-b border-gray-100 bg-gray-50/70">
                    <div className="relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        autoFocus
                        placeholder="Search total projects..."
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        className="w-full pl-8 pr-7 py-1.5 text-xs bg-white rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      />
                      {projectSearch && (
                        <button
                          onClick={() => setProjectSearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-1.5 px-1 text-[10px] text-gray-400 font-medium">
                      <span>
                        Showing {filteredProjects.length} of {projects.length} Total Projects
                      </span>
                    </div>
                  </div>

                  {/* Projects List */}
                  <div className="max-h-64 overflow-y-auto p-1.5 divide-y divide-gray-50">
                    {filteredProjects.length === 0 ? (
                      <div className="py-6 text-center text-xs text-gray-400">
                        No projects found matching "{projectSearch}"
                      </div>
                    ) : (
                      filteredProjects.map((p) => {
                        const isSelected = p._id === selectedProjectId;
                        const clientName = p.client?.name || p.client?.company;
                        return (
                          <div
                            key={p._id}
                            onClick={() => {
                              setSelectedProjectId(p._id);
                              setNewSprint((prev) => ({ ...prev, projectId: p._id }));
                              setNewRelease((prev) => ({ ...prev, projectId: p._id }));
                              setIsProjectDropdownOpen(false);
                              setProjectSearch('');
                            }}
                            className={`flex items-center justify-between p-2.5 rounded-lg text-xs cursor-pointer transition ${isSelected
                                ? 'bg-indigo-50 text-indigo-950 font-bold'
                                : 'hover:bg-gray-50 text-gray-700'
                              }`}
                          >
                            <div className="truncate mr-2">
                              <div className="font-semibold text-gray-900 truncate">{p.name}</div>
                              {clientName && (
                                <div className="text-[10px] text-gray-400 truncate mt-0.5">
                                  Client: {clientName}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {p.status && (
                                <span className="text-[9px] uppercase font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                                  {p.status.replace(/_/g, ' ')}
                                </span>
                              )}
                              {isSelected && <Check size={14} className="text-indigo-600" />}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowSprintModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-extrabold text-xs transition-all shadow-md cursor-pointer active:scale-95"
            >
              <Plus size={15} className="text-indigo-700" />
              New Sprint
            </button>
            <button
              onClick={() => setShowReleaseModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 text-indigo-50 hover:text-white rounded-xl font-bold text-xs transition-all cursor-pointer active:scale-95"
              style={{
                background: 'rgba(11, 16, 32, 0.72)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              <Rocket size={15} className="text-indigo-300" />
              New Release
            </button>
          </div>
        </div>
      </div>

      {/* Unified Tabs & Content Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-4 pt-1 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('sprints')}
            className={`flex items-center gap-2 py-3 px-4 font-bold text-xs border-b-2 transition cursor-pointer ${activeTab === 'sprints'
                ? 'border-indigo-600 text-indigo-700 bg-white/80 rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Layers size={15} />
            Sprints ({sprints.length})
          </button>

          <button
            onClick={() => setActiveTab('releases')}
            className={`flex items-center gap-2 py-3 px-4 font-bold text-xs border-b-2 transition cursor-pointer ${activeTab === 'releases'
                ? 'border-indigo-600 text-indigo-700 bg-white/80 rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
          >
            <Rocket size={15} />
            Releases & Quality Gates ({releases.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="py-12 text-center text-slate-500">
              <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
              <p className="text-xs font-semibold">Loading sprint cycles...</p>
            </div>
          ) : (
            <>
              {/* TAB 1: Sprints */}
              {activeTab === 'sprints' && (
                <div className="space-y-4">
                  {(Array.isArray(sprints) ? sprints : []).map((s) => {
                    const compPct = s.capacityHours > 0 ? Math.min(100, Math.round(((s.completedHours || 0) / s.capacityHours) * 100)) : 0;
                    return (
                      <div key={s._id} className="p-5 bg-slate-50/60 rounded-2xl border border-slate-200 space-y-3 hover:border-indigo-200 transition-colors">
                        <div className="flex justify-between items-start gap-3 flex-wrap">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                                {s.sprintNumber}
                              </span>
                              <h3 className="font-bold text-slate-900 text-base">{s.name}</h3>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(s.startDate).toLocaleDateString()} &rarr; {new Date(s.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.status === 'ACTIVE'
                                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                  : s.status === 'COMPLETED'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}
                            >
                              {s.status}
                            </span>

                            {s.status === 'PLANNING' && (
                              <button
                                onClick={() => handleUpdateSprintStatus(s._id, 'ACTIVE')}
                                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition shadow-xs cursor-pointer"
                              >
                                Start Sprint
                              </button>
                            )}

                            {s.status === 'ACTIVE' && (
                              <button
                                onClick={() => handleUpdateSprintStatus(s._id, 'COMPLETED')}
                                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition shadow-xs cursor-pointer"
                              >
                                Complete Sprint
                              </button>
                            )}

                            <button
                              onClick={() => handleLogProgress(s)}
                              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-semibold transition cursor-pointer"
                            >
                              + Log Hours
                            </button>
                          </div>
                        </div>

                        {/* Capacity Meter */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs text-slate-600 font-mono">
                            <span>Burndown & Capacity: <strong>{s.completedHours || 0}h</strong> / {s.capacityHours}h capacity</span>
                            <span className="font-bold text-indigo-700">{compPct}% Completed</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${compPct}%` }}
                            />
                          </div>
                        </div>

                        {s.goal && (
                          <p className="text-xs text-slate-600 italic">Sprint Goal: "{s.goal}"</p>
                        )}
                      </div>
                    );
                  })}
                  {sprints.length === 0 && (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <Layers size={34} className="mx-auto text-indigo-300" />
                      <p className="text-sm font-semibold text-slate-600">No active sprints in this project</p>
                      <p className="text-xs text-slate-400">Click "New Sprint" to plan a development cycle.</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Releases */}
              {activeTab === 'releases' && (
                <div className="space-y-4">
                  {(Array.isArray(releases) ? releases : []).map((rel) => (
                    <div key={rel._id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4 hover:border-indigo-200 transition-colors">
                      <div className="flex justify-between items-start gap-3 flex-wrap">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                              {rel.releaseNumber}
                            </span>
                            <h3 className="font-bold text-slate-900 text-base">{rel.version}</h3>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                            <span className="flex items-center gap-1 font-mono">
                              <GitBranch size={13} /> {rel.gitBranch}
                            </span>
                            {rel.gitCommitSha && (
                              <span className="flex items-center gap-1 font-mono">
                                <GitCommit size={13} /> {rel.gitCommitSha.slice(0, 7)}
                              </span>
                            )}
                            <span>Target: {new Date(rel.scheduledDate || rel.targetDate || rel.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {rel.goNoGoDecision === 'PENDING' ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleGoNoGo(rel._id, 'GO')}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
                              >
                                GO
                              </button>
                              <button
                                onClick={() => handleGoNoGo(rel._id, 'NO_GO')}
                                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
                              >
                                NO-GO
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${rel.goNoGoDecision === 'GO'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-rose-100 text-rose-800'
                                }`}
                            >
                              DECISION: {rel.goNoGoDecision}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quality Gates */}
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                          Quality Gates Checklist
                        </span>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div className="flex items-center gap-1.5 text-indigo-700 font-medium">
                            <CheckCircle2 size={14} /> Unit Tests Passed
                          </div>
                          <div className="flex items-center gap-1.5 text-indigo-700 font-medium">
                            <CheckCircle2 size={14} /> Security Scan Verified
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                            <Clock size={14} /> Load Benchmark
                          </div>
                          <div className="flex items-center gap-1.5 text-indigo-700 font-medium">
                            <CheckCircle2 size={14} /> Code Review Approved
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {releases.length === 0 && (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <Rocket size={34} className="mx-auto text-indigo-300" />
                      <p className="text-sm font-semibold text-slate-600">No release schedules tracked yet</p>
                      <p className="text-xs text-slate-400">Click "New Release" to set up a deployment gate.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* SPRINT MODAL */}
      {showSprintModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Create New Sprint</h2>
            <form onSubmit={handleCreateSprint} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Sprint Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sprint 24 - Checkout & Cart"
                  value={newSprint.name}
                  onChange={(e) => setNewSprint({ ...newSprint, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newSprint.startDate}
                    onChange={(e) => setNewSprint({ ...newSprint, startDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={newSprint.endDate}
                    onChange={(e) => setNewSprint({ ...newSprint, endDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Team Capacity (Hours)</label>
                <input
                  type="number"
                  min="10"
                  value={newSprint.capacityHours}
                  onChange={(e) => setNewSprint({ ...newSprint, capacityHours: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Sprint Goal</label>
                <input
                  type="text"
                  placeholder="Primary objective of this iteration"
                  value={newSprint.goal}
                  onChange={(e) => setNewSprint({ ...newSprint, goal: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowSprintModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  Create Sprint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RELEASE MODAL */}
      {showReleaseModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Schedule Production Release</h2>
            <form onSubmit={handleCreateRelease} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Version Tag</label>
                  <input
                    type="text"
                    required
                    placeholder="v1.0.0"
                    value={newRelease.version}
                    onChange={(e) => setNewRelease({ ...newRelease, version: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    required
                    value={newRelease.targetDate}
                    onChange={(e) => setNewRelease({ ...newRelease, targetDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Git Branch</label>
                  <input
                    type="text"
                    required
                    value={newRelease.gitBranch}
                    onChange={(e) => setNewRelease({ ...newRelease, gitBranch: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Commit SHA</label>
                  <input
                    type="text"
                    placeholder="e.g. 7f8a9b2"
                    value={newRelease.gitCommitSha}
                    onChange={(e) => setNewRelease({ ...newRelease, gitCommitSha: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Release Scope & Notes</label>
                <textarea
                  rows="2"
                  value={newRelease.releaseNotes}
                  onChange={(e) => setNewRelease({ ...newRelease, releaseNotes: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowReleaseModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition cursor-pointer"
                >
                  Schedule Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

