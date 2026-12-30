import React, { useState, useEffect } from 'react';
import {
  X, Plus, Trash2, ShieldAlert, ShieldCheck, CheckSquare, Layers, Clock, AlertCircle, Bug,
  Lock, Search, Edit3, Crown, TrendingUp, UserCheck, Users, PlayCircle, Calendar, AlertTriangle, Zap
} from 'lucide-react';
import { tasksAPI, usersAPI, projectsAPI, clientsAPI, capacityAPI } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import SearchableSelect from '../../../components/common/SearchableSelect';
import Swal from 'sweetalert2';

const formatDateTimeInput = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function CreateTaskModal({ isOpen, onClose, onRefresh, taskToEdit = null }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const userRole = (user?.role || '').toLowerCase();
  const isSuperAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(userRole);
  const isDeptHead = Boolean(user?.isDepartmentHead) || ['manager', 'head', 'lead'].includes(userRole);
  const isSales = userRole === 'sales' || (user?.department || '').toLowerCase() === 'sales';
  const canAssignOthers = isSuperAdmin || isDeptHead || isSales;

  // Form State
  const [taskType, setTaskType] = useState('DEPARTMENT');
  const [department, setDepartment] = useState('admin');
  const [bugSeverity, setBugSeverity] = useState('MEDIUM');
  const [bugEnvironment, setBugEnvironment] = useState('');
  const [bugStepsToReproduce, setBugStepsToReproduce] = useState('');
  const [bugExpectedResult, setBugExpectedResult] = useState('');
  const [bugActualResult, setBugActualResult] = useState('');
  const [bugUrlOrModule, setBugUrlOrModule] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [startDate, setStartDate] = useState(formatDateTimeInput(new Date()));
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [projectId, setProjectId] = useState('');
  const [isManualProjectInput, setIsManualProjectInput] = useState(false);
  const [clientId, setClientId] = useState('');
  const [isManualClientInput, setIsManualClientInput] = useState(false);
  const [manualClientName, setManualClientName] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('');
  const [crossDeptReason, setCrossDeptReason] = useState('');
  const [deliverableType, setDeliverableType] = useState('seo_keyword');
  const [campaignName, setCampaignName] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');
  const [publicationUrl, setPublicationUrl] = useState('');
  const [budget, setBudget] = useState('');
  const [clientReviewRequired, setClientReviewRequired] = useState(false);
  const [checklist, setChecklist] = useState([{ title: '', completed: false }]);
  const [assigneeDeptFilter, setAssigneeDeptFilter] = useState('');
  const [capacityCheck, setCapacityCheck] = useState(null);
  const [capacityLoading, setCapacityLoading] = useState(false);
  const [adminCapacityOverride, setAdminCapacityOverride] = useState(false);
  const [adminOverrideReason, setAdminOverrideReason] = useState('');

  // Developer Availability Inspector State
  const [devCapacityList, setDevCapacityList] = useState([]);
  const [devCapacityLoading, setDevCapacityLoading] = useState(false);
  const [devSearchQuery, setDevSearchQuery] = useState('');
  const [showDevCapacityInspector, setShowDevCapacityInspector] = useState(false);

  // Data Options
  const [usersList, setUsersList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [clientsList, setClientsList] = useState([]);

  const departmentsList = [
    { value: 'admin', label: 'Admin & Operations' },
    { value: 'management', label: 'Executive & Management' },
    { value: 'development', label: 'Development' },
    { value: 'digital_marketing', label: 'Digital Marketing' },
    { value: 'seo', label: 'SEO & Content' },
    { value: 'social_media', label: 'Social Media' },
    { value: 'performance_marketing', label: 'Performance Marketing (Ads)' },
    { value: 'design', label: 'UI/UX & Design' },
    { value: 'sales', label: 'Sales' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'support', label: 'Customer Support' },
  ];

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAcceptanceCriteria('');
    setPriority('MEDIUM');
    setStartDate(formatDateTimeInput(new Date()));
    setDueDate('');
    setEstimatedHours('');
    setProjectId('');
    setIsManualProjectInput(false);
    setClientId('');
    setManualClientName('');
    setIsManualClientInput(false);
    setAssignedTo('');
    setChecklist([{ title: '', completed: false }]);
    setTargetDepartment('');
    setCrossDeptReason('');
    setDeliverableType('seo_keyword');
    setCampaignName('');
    setTargetKeywords('');
    setPublicationUrl('');
    setBudget('');
    setClientReviewRequired(false);
    setBugSeverity('MEDIUM');
    setBugEnvironment('');
    setBugStepsToReproduce('');
    setBugExpectedResult('');
    setBugActualResult('');
    setBugUrlOrModule('');
    setAssigneeDeptFilter('');
    setCapacityCheck(null);
    setAdminCapacityOverride(false);
    setAdminOverrideReason('');
    setShowDevCapacityInspector(false);
    setDevSearchQuery('');
    if (isSuperAdmin) {
      setTaskType('ADMIN');
      setDepartment('admin');
    } else if (isSales) {
      setTaskType('SALES');
      setDepartment('development');
    } else if (!canAssignOthers) {
      setTaskType('PERSONAL');
      setAssignedTo(user?._id || user?.id || '');
    } else {
      setTaskType('DEPARTMENT');
      setDepartment(user?.department || 'development');
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      fetchData();
      if (taskToEdit) {
        setTitle(taskToEdit.title || '');
        setDescription(taskToEdit.description || '');
        setAcceptanceCriteria(taskToEdit.acceptanceCriteria || '');
        setTaskType(taskToEdit.taskType || 'DEPARTMENT');
        setDepartment(taskToEdit.department || 'admin');
        setPriority(taskToEdit.priority || 'MEDIUM');
        setStartDate(taskToEdit.startDate ? formatDateTimeInput(taskToEdit.startDate) : formatDateTimeInput(new Date()));
        setDueDate(taskToEdit.dueDate ? formatDateTimeInput(taskToEdit.dueDate) : '');
        setEstimatedHours(taskToEdit.estimatedHours ?? '');
        const pId = taskToEdit.project?._id || taskToEdit.project || '';
        setProjectId(pId);
        const cId = taskToEdit.client?._id || taskToEdit.client || '';
        setClientId(cId);
        setManualClientName(taskToEdit.clientName || '');
        if (taskToEdit.clientName && !cId) {
          setIsManualClientInput(true);
        } else {
          setIsManualClientInput(false);
        }
        setAssignedTo(taskToEdit.assignedTo?._id || taskToEdit.assignedTo || '');
        setTargetDepartment(taskToEdit.targetDepartment || '');
        setCrossDeptReason(taskToEdit.crossDeptReason || '');
        setDeliverableType(taskToEdit.deliverableType || 'seo_keyword');
        setCampaignName(taskToEdit.campaignName || '');
        setTargetKeywords(taskToEdit.targetKeywords || '');
        setPublicationUrl(taskToEdit.publicationUrl || '');
        setBudget(taskToEdit.budget ?? '');
        setClientReviewRequired(Boolean(taskToEdit.clientReviewRequired));
        setChecklist(
          Array.isArray(taskToEdit.checklist) && taskToEdit.checklist.length > 0
            ? taskToEdit.checklist
            : [{ title: '', completed: false }]
        );
        setBugSeverity(taskToEdit.bugSeverity || 'MEDIUM');
        setBugEnvironment(taskToEdit.bugEnvironment || '');
        setBugStepsToReproduce(taskToEdit.bugStepsToReproduce || '');
        setBugExpectedResult(taskToEdit.bugExpectedResult || '');
        setBugActualResult(taskToEdit.bugActualResult || '');
        setBugUrlOrModule(taskToEdit.bugUrlOrModule || '');
      } else {
        resetForm();
      }
    }
  }, [isOpen, taskToEdit, canAssignOthers, isSuperAdmin, user]);

  const fetchData = async () => {
    try {
      const [uRes, pRes, cRes] = await Promise.all([
        usersAPI.getAll({ limit: 10000 }),
        projectsAPI.getAll({ limit: 10000 }),
        clientsAPI.getAll({ limit: 10000 }),
      ]);
      const uList = uRes.data?.data?.users || uRes.data?.users || (Array.isArray(uRes.data?.data) ? uRes.data.data : []);
      setUsersList(Array.isArray(uList) ? uList : []);
      const pList = pRes.data?.data?.projects || pRes.data?.projects || (Array.isArray(pRes.data?.data) ? pRes.data.data : []);
      setProjectsList(Array.isArray(pList) ? pList : []);
      const cList = cRes.data?.data?.clients || cRes.data?.clients || (Array.isArray(cRes.data?.data) ? cRes.data.data : []);
      setClientsList(Array.isArray(cList) ? cList : []);
    } catch (e) {
      console.error('Failed to load form options:', e);
      setUsersList([]);
      setProjectsList([]);
      setClientsList([]);
    }

    // Fetch live developer capacity roster for checking capability
    setDevCapacityLoading(true);
    try {
      const capRes = await capacityAPI.getOverview({ department: 'development' });
      const devEmps = capRes.data?.data?.employees || [];
      setDevCapacityList(devEmps);
    } catch (err) {
      console.warn('Failed to load dev capacity roster:', err);
      setDevCapacityList([]);
    } finally {
      setDevCapacityLoading(false);
    }
  };

  // Live Assignee Capacity Pre-flight Check (Section 9)
  useEffect(() => {
    if (assignedTo && canAssignOthers && /^[0-9a-fA-F]{24}$/.test(assignedTo)) {
      let isMounted = true;
      setCapacityLoading(true);
      capacityAPI
        .checkEmployeeCapacity(assignedTo, {
          estimatedHours: Number(estimatedHours) || 0,
          dueDate: dueDate || undefined,
        })
        .then((res) => {
          if (isMounted) setCapacityCheck(res.data?.data);
        })
        .catch(() => {
          if (isMounted) setCapacityCheck(null);
        })
        .finally(() => {
          if (isMounted) setCapacityLoading(false);
        });

      return () => {
        isMounted = false;
      };
    } else {
      setCapacityCheck(null);
    }
  }, [assignedTo, estimatedHours, dueDate, canAssignOthers]);

  const handleAddCheckitem = () => {
    setChecklist([...checklist, { title: '', completed: false }]);
  };

  const handleRemoveCheckitem = (idx) => {
    setChecklist(checklist.filter((_, i) => i !== idx));
  };

  const handleCheckitemChange = (idx, val) => {
    const updated = [...checklist];
    updated[idx].title = val;
    setChecklist(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      Swal.fire('Validation Error', 'Task title is required', 'warning');
      return;
    }
    if (!dueDate) {
      Swal.fire('Validation Error', 'Due date is required', 'warning');
      return;
    }

    if (taskType === 'CROSS_DEPARTMENT') {
      if (!targetDepartment) {
        Swal.fire('Validation Error', 'Target Department is required for cross-department requests', 'warning');
        return;
      }
      if (!crossDeptReason.trim()) {
        Swal.fire('Validation Error', 'Reason for cross-department request is required', 'warning');
        return;
      }
    }

    // Workload Capacity Overload Guard (Section 9)
    if (capacityCheck?.isOverloaded && !adminCapacityOverride) {
      const confirmResult = await Swal.fire({
        title: 'Workload Capacity Warning!',
        text: `Assigning this task (${estimatedHours}h) will overload ${capacityCheck.employee?.name} to ${capacityCheck.timeWindow?.projectedUtilization}% capacity. Do you want to enable Admin Override and proceed?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Override & Assign',
        cancelButtonText: 'Cancel',
      });
      if (!confirmResult.isConfirmed) {
        return;
      }
      setAdminCapacityOverride(true);
    }

    setLoading(true);
    try {
      const chosenClient = isManualClientInput ? manualClientName.trim() : (clientId || '').trim();
      const isClientObjectId = /^[0-9a-fA-F]{24}$/.test(chosenClient);

      const payload = {
        title,
        description,
        acceptanceCriteria,
        taskType,
        department: department || (taskType === 'ADMIN' ? 'admin' : taskType === 'SALES' ? 'development' : undefined),
        priority,
        startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
        dueDate: new Date(dueDate).toISOString(),
        estimatedHours: Number(estimatedHours) || 0,
        project: projectId || undefined,
        client: isClientObjectId ? chosenClient : undefined,
        clientName: !isClientObjectId && chosenClient ? chosenClient : undefined,
        checklist: checklist.filter(c => c.title.trim() !== ''),
      };

      if (taskType === 'ADMIN') {
        payload.department = department || 'admin';
        payload.assignedTo = assignedTo || (user._id || user.id);
        payload.reviewRequired = false;
      } else if (taskType === 'SALES') {
        payload.department = department || 'development';
        if (assignedTo) payload.assignedTo = assignedTo;
        payload.reviewRequired = false;
      } else if (taskType === 'PERSONAL') {
        payload.assignedTo = user._id || user.id;
        payload.reviewRequired = false;
      } else if (taskType === 'CROSS_DEPARTMENT') {
        payload.targetDepartment = targetDepartment;
        payload.crossDeptReason = crossDeptReason;
      } else if (taskType === 'BUG') {
        payload.bugSeverity = bugSeverity;
        payload.bugEnvironment = bugEnvironment;
        payload.bugStepsToReproduce = bugStepsToReproduce;
        payload.bugExpectedResult = bugExpectedResult;
        payload.bugActualResult = bugActualResult;
        payload.bugUrlOrModule = bugUrlOrModule;
        payload.targetDepartment = 'Development';
        if (assignedTo) payload.assignedTo = assignedTo;
      } else {
        if (assignedTo) payload.assignedTo = assignedTo;
      }

      if (taskType === 'CLIENT_DELIVERABLE' || taskType === 'MARKETING') {
        payload.deliverableType = deliverableType;
        payload.campaignName = campaignName;
        payload.targetKeywords = targetKeywords;
        payload.publicationUrl = publicationUrl;
        payload.budget = Number(budget) || 0;
        payload.clientReviewRequired = clientReviewRequired;
      }

      let res;
      if (taskToEdit) {
        res = await tasksAPI.update(taskToEdit._id, payload);
      } else {
        res = await tasksAPI.create(payload);
      }
      try {
        window.dispatchEvent(new CustomEvent('employee-capacity-sync'));
        localStorage.setItem('employee_capacity_updated_at', Date.now().toString());
      } catch (e) {
        console.warn('Capacity sync event failed:', e);
      }
      Swal.fire({
        title: 'Success!',
        text: res.data?.message || (taskToEdit ? 'Task updated successfully' : 'Task created successfully'),
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      onRefresh();
      handleClose();
    } catch (err) {
      console.error(err);
      Swal.fire('Error', err.response?.data?.message || (taskToEdit ? 'Failed to update task' : 'Failed to create task'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const activeDevelopers = (() => {
    // Developers from usersList
    const devUsers = usersList.filter((u) => {
      const d = (u.department || u.role || '').toLowerCase();
      return d.includes('dev') || d.includes('tech') || d.includes('software');
    });

    // Map capacity metrics from devCapacityList
    const capMap = new Map();
    (devCapacityList || []).forEach((c) => {
      if (c && c._id) capMap.set(String(c._id), c);
    });

    const list = devUsers.map((u) => {
      const cap = capMap.get(String(u._id)) || {};
      const util = cap.utilizationPercent ?? 0;
      let status = cap.status || (util > 100 ? 'OVERLOADED' : util >= 85 ? 'NEAR_CAPACITY' : 'OPTIMAL');
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        designation: u.designation || u.role || 'Developer',
        availableCapacity: cap.availableCapacity ?? 40,
        plannedWorkloadHours: cap.plannedWorkloadHours ?? 0,
        utilizationPercent: util,
        activeTasksCount: cap.activeTasksCount ?? 0,
        status,
      };
    });

    return list.filter((d) => {
      if (!devSearchQuery.trim()) return true;
      const q = devSearchQuery.toLowerCase();
      return (
        d.name?.toLowerCase().includes(q) ||
        d.email?.toLowerCase().includes(q) ||
        d.designation?.toLowerCase().includes(q)
      );
    });
  })();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden my-8 transform transition-all border border-gray-100">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${taskToEdit ? 'bg-amber-500/20 text-amber-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
              {taskToEdit ? <Edit3 size={22} /> : <CheckSquare size={22} />}
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                {taskToEdit ? 'Edit Task' : 'Create New Task / Work Order'}
                {taskToEdit?.taskId && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 font-mono border border-slate-700">
                    {taskToEdit.taskId}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                {taskToEdit ? 'Update task specification, assignee, and milestones' : 'Strict permission controls & cross-dept workflow'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">

          {/* Task Type Tabs */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              Task Category & Flow Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {[
                ...(isSuperAdmin ? [{ type: 'ADMIN', label: 'Admin Task', desc: 'Admin & Ops', icon: Crown }] : []),
                { type: 'SALES', label: 'Sales Task', desc: 'New sale & dev', icon: TrendingUp },
                ...(canAssignOthers ? [{ type: 'DEPARTMENT', label: 'Dept Task', desc: 'Team work', icon: Layers }] : []),
                { type: 'BUG', label: 'Report Bug', desc: 'Dev defect', icon: Bug },
                { type: 'PERSONAL', label: 'My Task', desc: 'Personal todo', icon: CheckSquare },
                ...(canAssignOthers
                  ? [
                      { type: 'CROSS_DEPARTMENT', label: 'Cross-Dept', desc: 'Other team', icon: ShieldAlert },
                      { type: 'CLIENT_DELIVERABLE', label: 'Deliverable', desc: 'Marketing/SEO', icon: Clock },
                    ]
                  : []),
              ].map((t) => {
                const IconComp = t.icon;
                return (
                  <button
                    key={t.type}
                    type="button"
                    onClick={() => {
                      setTaskType(t.type);
                      if (t.type === 'ADMIN') {
                        setDepartment('admin');
                        setAssignedTo(user?._id || user?.id || '');
                      } else if (t.type === 'SALES') {
                        setDepartment('development');
                        setShowDevCapacityInspector(true);
                      }
                    }}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      taskType === t.type
                        ? t.type === 'ADMIN'
                          ? 'border-amber-500 bg-amber-50/80 text-amber-950 ring-2 ring-amber-500/30 shadow-sm'
                          : t.type === 'SALES'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/20 shadow-sm'
                        : 'border-gray-200 bg-gray-50/50 hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      {IconComp && (
                        <IconComp
                          size={13}
                          className={
                            t.type === 'BUG'
                              ? 'text-red-500'
                              : t.type === 'ADMIN'
                              ? 'text-amber-600'
                              : t.type === 'SALES'
                              ? 'text-indigo-600'
                              : 'text-indigo-600'
                          }
                        />
                      )}
                      <span>{t.label}</span>
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sales Task Banner */}
          {taskType === 'SALES' && (
            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-xl p-4 text-xs space-y-2 border border-indigo-600/40 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-indigo-300 text-sm">
                  <TrendingUp size={18} className="text-indigo-400" />
                  <span>New Sale Closed - Technical & Development Work Order</span>
                </div>
                <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                  Dev Capacity Enabled
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                When a new sale is won, sales team can add tasks directly into the tracker, check developer capacity, and assign technical execution without bottleneck.
              </p>
            </div>
          )}

          {/* Admin Task Banner */}
          {taskType === 'ADMIN' && (
            <div className="bg-amber-500/10 border border-amber-300 rounded-xl p-4 text-xs text-amber-950 space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <Crown size={18} className="text-amber-600" />
                <span>Super Admin & Executive Work Order</span>
              </div>
              <p className="text-[11px] text-amber-800">
                Created directly for company administration, operational maintenance, financial verification, or executive governance. Direct approval and automatic tracking under Admin scope.
              </p>
            </div>
          )}

          {/* Bug Report Specific Governance Banner */}
          {taskType === 'BUG' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-900 space-y-3">
              <div className="flex items-center gap-2 font-bold text-red-950">
                <AlertCircle size={18} className="text-red-600" />
                <span>Bug Report Governance: Sent to Development Team</span>
              </div>
              <p className="text-[11px] text-red-800">
                Bugs reported by Sales or other departments are routed to the **Development Team Queue**. **Super Admin** or **Development Team Head** will assign a Developer to resolve it.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-red-200/60">
                <div>
                  <label className="block text-[11px] font-bold text-red-900 mb-1">
                    Bug Severity Level <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={bugSeverity}
                    onChange={(e) => setBugSeverity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs text-slate-800 outline-none font-medium"
                  >
                    <option value="LOW">Low Severity (Cosmetic / Text issue)</option>
                    <option value="MEDIUM">Medium Severity (Normal functionality glitch)</option>
                    <option value="HIGH">High Severity (Important feature broken)</option>
                    <option value="CRITICAL">Critical Blocker (System crash / Payment failure)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-red-900 mb-1">
                    Affected URL / Page / Device
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://hiverift.com/dashboard/invoices"
                    value={bugEnvironment}
                    onChange={(e) => setBugEnvironment(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs text-slate-800 outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-red-900 mb-1">
                    Steps to Reproduce Bug
                  </label>
                  <textarea
                    rows={2}
                    placeholder="1. Open website page&#10;2. Click on Submit Invoice button&#10;3. Page crashes with error..."
                    value={bugStepsToReproduce}
                    onChange={(e) => setBugStepsToReproduce(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-red-900 mb-1">
                    Expected Result
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Invoice should be generated without error"
                    value={bugExpectedResult}
                    onChange={(e) => setBugExpectedResult(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-red-900 mb-1">
                    Actual Result
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Blank white screen and 500 error in console"
                    value={bugActualResult}
                    onChange={(e) => setBugActualResult(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-red-200 bg-white text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Cross Department Governance Alert */}
          {taskType === 'CROSS_DEPARTMENT' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-900 text-xs">
              <ShieldAlert className="text-amber-600 shrink-0 mt-0.5" size={18} />
              <div>
                <span className="font-bold">Super Admin Approval Governance Rule:</span> When assigning a task to another department (e.g. Sales Head assigning to Development Head / Team), your request will go to <span className="font-bold text-amber-950 underline">Super Admin for Approval</span>. Once Super Admin approves, the task is officially assigned.
              </div>
            </div>
          )}

          {/* Personal Task Info */}
          {taskType === 'PERSONAL' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center gap-2 text-blue-900 text-xs">
              <AlertCircle className="text-blue-600 shrink-0" size={16} />
              <span>Self-assigned Personal Task. Will appear under "My Work" for direct execution and does not inflate department commitment KPIs.</span>
            </div>
          )}

          {/* Title, Description & Acceptance Criteria */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Task Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Design Landing Page UI for HiveRift Website"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Detailed Scope / Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide technical requirement or deliverable expectations..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Acceptance Criteria <span className="text-gray-400 font-normal">(Definition of Done)</span>
              </label>
              <textarea
                rows={2}
                value={acceptanceCriteria}
                onChange={(e) => setAcceptanceCriteria(e.target.value)}
                placeholder="List clear verification points that must be satisfied before task is marked Done..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Developer Capability & Availability Inspector */}
          {(taskType === 'SALES' || showDevCapacityInspector) && (
            <div className="bg-slate-900 text-white rounded-2xl p-4.5 space-y-3.5 border border-slate-800 shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    <Users size={16} className="text-indigo-400" />
                    <span>Developer Capability & Live Availability Inspector</span>
                    <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 font-mono">
                      {activeDevelopers.filter(d => d.status !== 'OVERLOADED').length} of {activeDevelopers.length} Available
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Live dev workload tracking. Check developer availability and assign technical work orders directly.
                  </p>
                </div>
                {taskType !== 'SALES' && (
                  <button
                    type="button"
                    onClick={() => setShowDevCapacityInspector(false)}
                    className="text-xs text-slate-400 hover:text-white font-medium px-2 py-1 rounded-md hover:bg-slate-800 transition-colors"
                  >
                    Hide Inspector
                  </button>
                )}
              </div>

              {/* Search Bar for Developers */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={13} className="absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={devSearchQuery}
                    onChange={(e) => setDevSearchQuery(e.target.value)}
                    placeholder="Search developer by name, role, or designation..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-700 bg-slate-800/90 text-white placeholder-slate-400 outline-none focus:border-indigo-500"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {activeDevelopers.length} developers
                </span>
              </div>

              {/* Developer Cards Grid */}
              {devCapacityLoading ? (
                <div className="text-center py-4 text-xs text-slate-400 flex items-center justify-center gap-2 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                  <span>Loading live developer capacity & workload...</span>
                </div>
              ) : activeDevelopers.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-400 bg-slate-800/40 rounded-xl">
                  No development team members found matching your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-52 overflow-y-auto pr-1">
                  {activeDevelopers.map((dev) => {
                    const isSelected = assignedTo === dev._id;
                    const isOverloaded = dev.status === 'OVERLOADED';
                    const isNear = dev.status === 'NEAR_CAPACITY';

                    return (
                      <div
                        key={dev._id}
                        onClick={() => {
                          setAssignedTo(dev._id);
                          setDepartment('development');
                        }}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-indigo-400 bg-indigo-950/60 ring-2 ring-indigo-500/40 shadow-sm'
                            : isOverloaded
                            ? 'border-red-900/60 bg-red-950/20 hover:border-red-600'
                            : 'border-slate-800 bg-slate-800/70 hover:border-indigo-500/60 hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-white truncate">{dev.name}</span>
                            <span
                              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full whitespace-nowrap ${
                                isOverloaded
                                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                  : isNear
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                              }`}
                            >
                              {isOverloaded ? 'Overloaded' : isNear ? 'Near Capacity' : 'Available'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate capitalize">{dev.designation}</div>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px]">
                          <span className="font-mono text-slate-300">
                            {dev.availableCapacity}h free • {dev.activeTasksCount} active
                          </span>
                          <span
                            className={`font-bold flex items-center gap-1 ${
                              isSelected ? 'text-indigo-300' : 'text-slate-400 group-hover:text-indigo-400'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <UserCheck size={12} className="text-indigo-400" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <span>Assign</span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Dynamic Row 1: Target Dept vs Assignee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {taskType === 'CROSS_DEPARTMENT' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Target Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={targetDepartment}
                    onChange={(e) => {
                      setTargetDepartment(e.target.value);
                      setAssignedTo('');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none capitalize"
                  >
                    <option value="">-- Select Target Department --</option>
                    {departmentsList.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Assign Target Employee / Head <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <SearchableSelect
                    options={usersList.filter(
                      (u) => !targetDepartment || (u.department || u.role || '').toLowerCase() === targetDepartment.toLowerCase()
                    )}
                    value={assignedTo}
                    onChange={(val) => setAssignedTo(val)}
                    placeholder={targetDepartment ? `-- Search & Select Employee --` : '-- Select Target Dept First --'}
                    searchPlaceholder="Search target employee by name, role or email..."
                    emptyMessage="No matching employee in target department"
                  />
                </div>
              </>
            ) : taskType !== 'PERSONAL' ? (
              canAssignOthers ? (
                <div>
                  {/* Department Scope Selector for Admin & Managers */}
                  {(taskType === 'ADMIN' || isSuperAdmin) && (
                    <div className="mb-3">
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Task Department / Scope <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={department}
                        onChange={(e) => {
                          setDepartment(e.target.value);
                          setAssigneeDeptFilter(e.target.value);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none capitalize bg-white font-medium"
                      >
                        {departmentsList.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-gray-700">
                      Assign To {isSuperAdmin ? '(All Departments)' : isSales || taskType === 'SALES' ? '(Developers & Sales)' : `(${user?.department || 'Own Dept'})`}
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setShowDevCapacityInspector(!showDevCapacityInspector)}
                        className="text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-md transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                        title="Inspect developer availability and workload"
                      >
                        <Users size={11} /> {showDevCapacityInspector ? 'Hide Dev Inspector' : `Dev Availability (${activeDevelopers.filter(d => d.status !== 'OVERLOADED').length} Free)`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAssignedTo(user?._id || user?.id);
                          setAssigneeDeptFilter('');
                        }}
                        className="text-[10px] font-bold text-indigo-800 bg-indigo-100/90 hover:bg-indigo-200 border border-indigo-300 px-2 py-0.5 rounded-md transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                        title="Quick assign this task to yourself"
                      >
                        <Zap size={11} className="text-amber-500 shrink-0" />
                        <span>Assign to Me ({user?.name ? user.name.split(' ')[0] : 'Admin'})</span>
                      </button>
                      {isSuperAdmin && (
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-400 font-medium">Filter:</span>
                          <select
                            value={assigneeDeptFilter}
                            onChange={(e) => setAssigneeDeptFilter(e.target.value)}
                            className="text-[11px] border border-gray-300 rounded-md px-1.5 py-0.5 bg-gray-50 text-gray-700 outline-none focus:ring-1 focus:ring-indigo-500 capitalize"
                          >
                            <option value="">All Depts</option>
                            {departmentsList.map((d) => (
                              <option key={d.value} value={d.value}>
                                {d.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                  <SearchableSelect
                    options={usersList.filter((u) => {
                      if (isSuperAdmin) {
                        return !assigneeDeptFilter || (u.department || u.role || '').toLowerCase() === assigneeDeptFilter.toLowerCase();
                      }
                      if (isSales || taskType === 'SALES') {
                        const uDept = (u.department || u.role || '').toLowerCase();
                        return uDept.includes('dev') || uDept.includes('tech') || uDept.includes('sales') || u.role?.toLowerCase() === 'development';
                      }
                      // For HOD / Manager: Only show employees in their own department
                      const managerDept = (user?.department || user?.role || '').toLowerCase();
                      return (u.department || u.role || '').toLowerCase() === managerDept;
                    })}
                    value={assignedTo}
                    onChange={(val) => setAssignedTo(val)}
                    placeholder="-- Search & Select Employee / Developer --"
                    searchPlaceholder="Search employee by name, department, role or email..."
                    emptyMessage="No matching employee or developer found"
                  />

                  {/* Live Capacity Pre-flight Indicator (Section 9) */}
                  {capacityLoading ? (
                    <div className="text-[11px] text-slate-500 font-medium mt-1.5 flex items-center gap-1.5 animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                      Evaluating employee capacity & workload...
                    </div>
                  ) : capacityCheck ? (
                    <div className="mt-2 space-y-1.5">
                      {capacityCheck.isOverloaded ? (
                        <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs space-y-1.5">
                          <div className="flex items-center gap-1.5 font-bold text-red-700">
                            <AlertCircle size={14} className="shrink-0" />
                            <span>Capacity Warning: {capacityCheck.warningMessage}</span>
                          </div>
                          {capacityCheck.alternativeEmployees?.length > 0 && (
                            <div className="text-[11px] text-slate-700 pt-1 border-t border-red-200/60">
                              <span className="font-semibold block mb-1">Recommended Available Alternatives:</span>
                              <div className="flex flex-wrap gap-1.5">
                                {capacityCheck.alternativeEmployees.map((alt) => (
                                  <button
                                    key={alt._id}
                                    type="button"
                                    onClick={() => setAssignedTo(alt._id)}
                                    className="px-2 py-0.5 bg-white hover:bg-indigo-50 text-indigo-800 rounded-md border border-indigo-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                                  >
                                    <span>{alt.name}</span>
                                    <span className="text-indigo-600 font-mono">({alt.availableHours}h free)</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="pt-1 flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-[11px] font-bold text-red-800 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={adminCapacityOverride}
                                onChange={(e) => setAdminCapacityOverride(e.target.checked)}
                                className="rounded text-red-600 focus:ring-red-500 cursor-pointer"
                              />
                              <span>Admin Capacity Override (Acknowledge workload risk)</span>
                            </label>
                          </div>
                        </div>
                      ) : capacityCheck.isNearCapacity ? (
                        <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
                          <span className="flex items-center gap-1.5 font-semibold text-[11px]">
                            <AlertCircle size={13} className="text-amber-600 shrink-0" />
                            <span>Near Capacity: {capacityCheck.timeWindow?.projectedUtilization}% utilized ({capacityCheck.timeWindow?.remainingFreeHours}h safe free hours left)</span>
                          </span>
                        </div>
                      ) : (
                        <div className="p-1.5 px-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-semibold flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <CheckSquare size={12} className="text-indigo-600 shrink-0" />
                            <span>Capacity Available: {capacityCheck.timeWindow?.remainingFreeHours}h free ({capacityCheck.timeWindow?.projectedUtilization}% utilized)</span>
                          </span>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Assign Employee
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${user?.name} (Self - Assigned to You)`}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-700 text-sm cursor-not-allowed font-medium"
                  />
                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <Lock size={12} className="text-amber-600 shrink-0" />
                    <span>As an employee/developer, tasks created by you are automatically assigned to yourself. Only Managers and Super Admin can assign tasks to other team members.</span>
                  </p>
                </div>
              )
            ) : (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Assigned To</label>
                <input
                  type="text"
                  disabled
                  value={`${user?.name} (Self)`}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-100 text-gray-600 text-sm cursor-not-allowed"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical (Urgent)</option>
              </select>
            </div>
          </div>

          {/* Cross Department Reason */}
          {taskType === 'CROSS_DEPARTMENT' && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Reason & Deliverable Requirement for Target Dept <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={crossDeptReason}
                onChange={(e) => setCrossDeptReason(e.target.value)}
                placeholder="Why is this cross-department deliverable required? What is the expected input?"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          )}

          {/* Digital Marketing Deliverable Fields */}
          {(taskType === 'CLIENT_DELIVERABLE' || taskType === 'MARKETING') && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Deliverable Type</label>
                  <select
                    value={deliverableType}
                    onChange={(e) => setDeliverableType(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm outline-none"
                  >
                    <option value="seo_keyword">SEO Keyword / Ranking</option>
                    <option value="content_blog">Content / Blog Post</option>
                    <option value="social_post">Social Media Graphic / Reel</option>
                    <option value="google_ads">Google Ads Campaign</option>
                    <option value="meta_ads">Meta Ads Campaign</option>
                    <option value="landing_page">Landing Page Development</option>
                    <option value="monthly_report">Monthly Client Report</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Campaign Name</label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="e.g. Q4 Brand Awareness Campaign"
                    className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target Keywords (SEO)</label>
                  <input
                    type="text"
                    value={targetKeywords}
                    onChange={(e) => setTargetKeywords(e.target.value)}
                    placeholder="e.g. b2b crm software, real estate crm"
                    className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target / Publication URL</label>
                  <input
                    type="text"
                    value={publicationUrl}
                    onChange={(e) => setPublicationUrl(e.target.value)}
                    placeholder="https://instagram.com/... or https://..."
                    className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Campaign Budget (₹)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="clientReviewCheck"
                    checked={clientReviewRequired}
                    onChange={(e) => setClientReviewRequired(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                  />
                  <label htmlFor="clientReviewCheck" className="text-xs font-semibold text-gray-700 cursor-pointer">
                    Requires Client Approval before Completion
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Project & Client Linkage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-gray-700">Related Project</label>
                <button
                  type="button"
                  onClick={() => {
                    setIsManualProjectInput(!isManualProjectInput);
                    setProjectId('');
                  }}
                  className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {isManualProjectInput ? (
                    <>
                      <Search size={12} /> <span>Select Existing Project</span>
                    </>
                  ) : (
                    <>
                      <Edit3 size={12} /> <span>Type Project Manually</span>
                    </>
                  )}
                </button>
              </div>

              {isManualProjectInput ? (
                <input
                  type="text"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="Type project name manually (e.g. HiveRift CRM Mobile App)..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-medium"
                />
              ) : (
                <SearchableSelect
                  options={projectsList}
                  value={projectId}
                  onChange={(val) => {
                    setProjectId(val);
                    if (val && projectsList?.length) {
                      const pObj = projectsList.find(p => (p._id || p.id) === val);
                      if (pObj?.client) {
                        const cId = pObj.client._id || pObj.client.id || pObj.client;
                        if (cId) setClientId(String(cId));
                      }
                    }
                  }}
                  placeholder="-- Search & Select Project --"
                  searchPlaceholder="Search project by name or PRJ ID..."
                  emptyMessage="No matching project found"
                  allowCustom={true}
                  customPlaceholder="Use custom project"
                />
              )}
            </div>

            {/* Related Client & Contact Details */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-gray-700">
                  Related Client <span className="text-gray-400 font-normal text-[10px]">(Optional)</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsManualClientInput(!isManualClientInput);
                    if (isManualClientInput) {
                      setManualClientName('');
                    } else {
                      setClientId('');
                    }
                  }}
                  className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {isManualClientInput ? (
                    <>
                      <Search size={12} /> <span>Select Enrolled Client</span>
                    </>
                  ) : (
                    <>
                      <Edit3 size={12} /> <span>Type Client Manually</span>
                    </>
                  )}
                </button>
              </div>

              {isManualClientInput ? (
                <input
                  type="text"
                  value={manualClientName}
                  onChange={(e) => setManualClientName(e.target.value)}
                  placeholder="Type client or company name manually (e.g. Acme Corp, Walk-in Client)..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-medium"
                />
              ) : (
                <SearchableSelect
                  options={clientsList}
                  value={clientId}
                  onChange={(val) => setClientId(val)}
                  placeholder="-- None / Search Enrolled Client --"
                  searchPlaceholder="Search client by name, company, email, phone or CLT ID..."
                  emptyMessage="No matching client found"
                  allowCustom={true}
                  customPlaceholder="Use custom client name"
                />
              )}
            </div>
          </div>

          {/* Dates & Effort */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                <span>Start / Execution Date & Time</span>
                <span className="text-[10px] text-indigo-600 font-bold">Scheduled</span>
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Execution time. Highlights card if start time arrives without starting.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                <span>Due Date & Time</span>
                <span className="text-red-500 font-bold">* Deadline</span>
              </label>
              <input
                type="datetime-local"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Target completion deadline.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Estimated Hours</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                placeholder="e.g. 8"
                className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Effort in hours for live developer capacity checks.
              </span>
            </div>
          </div>

          {/* Checklist Builder */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Task Checklist Sub-Items
              </label>
              <button
                type="button"
                onClick={handleAddCheckitem}
                className="text-xs text-indigo-600 font-semibold hover:text-indigo-700 flex items-center gap-1"
              >
                <Plus size={14} /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {checklist.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Checklist item #${index + 1}`}
                    value={item.title}
                    onChange={(e) => handleCheckitemChange(index, e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  {checklist.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCheckitem(index)}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2.5 rounded-xl text-white font-semibold text-sm transition-colors shadow-lg disabled:opacity-50 ${
                taskToEdit ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20'
              }`}
            >
              {loading ? 'Processing...' : (taskToEdit ? 'Save Changes' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
