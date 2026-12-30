import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Briefcase,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Layers,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Plus,
  Building,
  UserCheck,
  ShieldAlert,
  ArrowUpRight,
  Calculator,
  RefreshCw,
  Sparkles,
  Award,
  Zap,
  Info,
  ChevronDown,
  X,
  User,
  GanttChartSquare,
  ListTodo,
} from 'lucide-react';
import { capacityAPI, projectsAPI, clientsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import CheckProjectCapacityModal from './components/CheckProjectCapacityModal';
import TaskDetailModal from '../tasks/components/TaskDetailModal';
import Swal from 'sweetalert2';

export default function CalendarCapacityPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [calendarData, setCalendarData] = useState(null);

  // Filters & State
  const [timeframe, setTimeframe] = useState('this_month');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'roster' | 'departments' | 'forecast'
  const [calendarView, setCalendarView] = useState('month'); // 'day' | 'week' | 'month' | 'timeline'
  const [currentDate, setCurrentDate] = useState(new Date());

  // Search & Modals
  const [searchTerm, setSearchTerm] = useState('');
  const [isCheckProjectOpen, setIsCheckProjectOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  useEffect(() => {
    fetchOverview();
    fetchCalendarEvents();
  }, [timeframe, departmentFilter, calendarView]);

  // Real-time synchronization when employees or tasks are added, updated, or deleted
  useEffect(() => {
    const handleSync = () => {
      fetchOverview();
      fetchCalendarEvents();
    };

    // 1. Same-window custom event from EmployeesPage or Task modals
    window.addEventListener('employee-capacity-sync', handleSync);

    // 2. Cross-tab storage sync
    const handleStorage = (e) => {
      if (e.key === 'employee_capacity_updated_at') {
        handleSync();
      }
    };
    window.addEventListener('storage', handleStorage);

    // 3. Window focus sync (when switching tabs)
    window.addEventListener('focus', handleSync);

    // 4. Periodic refresh every 60 seconds
    const interval = setInterval(handleSync, 60000);

    return () => {
      window.removeEventListener('employee-capacity-sync', handleSync);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleSync);
      clearInterval(interval);
    };
  }, [timeframe, departmentFilter, calendarView]);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await capacityAPI.getOverview({
        timeframe,
        department: departmentFilter || undefined,
      });
      setData(res.data?.data);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to load team capacity data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendarEvents = async () => {
    try {
      const res = await capacityAPI.getCalendar({
        view: calendarView,
        department: departmentFilter || undefined,
      });
      setCalendarData(res.data?.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenTask = (taskId) => {
    if (!taskId) return;
    const cleanId = String(taskId).replace(/^task_/, '');
    setSelectedTaskId(cleanId);
    setIsDetailModalOpen(true);
  };

  const summary = data?.summary || {};
  const isAdminOrMgmt = ['admin', 'management', 'super_admin', 'superadmin', 'hr'].includes(
    (user?.role || '').toLowerCase().trim(),
  );
  const employeeRoster = data?.employeeRoster || [];
  const departmentBreakdown = data?.departmentBreakdown || [];
  const smartAlerts = (data?.smartAlerts || []).filter((_, i) => !dismissedAlerts.includes(i));
  const hiringForecast = data?.hiringForecast || [];
  const events = calendarData?.events || [];

  // Filtered Roster
  const filteredRoster = employeeRoster.filter((emp) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      emp.name?.toLowerCase().includes(term) ||
      emp.department?.toLowerCase().includes(term) ||
      emp.designation?.toLowerCase().includes(term) ||
      (emp.skills || []).some((s) => s.toLowerCase().includes(term))
    );
  });

  // Calendar Date Navigation Helpers
  const handlePrevDate = () => {
    const next = new Date(currentDate);
    if (calendarView === 'day') next.setDate(next.getDate() - 1);
    else if (calendarView === 'week') next.setDate(next.getDate() - 7);
    else next.setMonth(next.getMonth() - 1);
    setCurrentDate(next);
  };

  const handleNextDate = () => {
    const next = new Date(currentDate);
    if (calendarView === 'day') next.setDate(next.getDate() + 1);
    else if (calendarView === 'week') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const handleTodayDate = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      
      {/* Top Header Banner */}
      <div
        className="dashboard-hero-banner"
        style={{ display: 'block', padding: '24px 28px' }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="hero-badge-pill">
              <span className="hero-live-dot" />
              <span>EXECUTIVE RESOURCE & WORKLOAD INTELLIGENCE</span>
            </div>
            <h1 className="hero-title" style={{ marginTop: 6 }}>
              {isAdminOrMgmt ? 'Admin Calendar & Team Capacity Planner' : 'Calendar & Team Capacity Planner'}
            </h1>
            <p className="hero-subtitle">
              Real-time company-wide capacity forecasting, workload tracking, new project intake feasibility & hiring predictions.
            </p>
          </div>

          {/* Action Buttons & Timeframe Selector */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timeframe Presets */}
            <div
              className="p-1 rounded-xl flex items-center text-xs font-semibold"
              style={{
                background: 'rgba(11, 16, 32, 0.65)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              {[
                { id: 'today', label: 'Today' },
                { id: 'this_week', label: 'This Week' },
                { id: 'this_month', label: 'This Month' },
                { id: 'next_30_days', label: 'Next 30 Days' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTimeframe(t.id)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    timeframe === t.id
                      ? 'bg-indigo-500 text-white shadow-xs font-bold'
                      : 'text-indigo-100/80 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Department Filter */}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl text-indigo-50 outline-none transition-colors cursor-pointer"
              style={{
                background: 'rgba(11, 16, 32, 0.72)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              <option value="" style={{ background: '#1D35C7', color: '#FFFFFF' }}>All Departments</option>
              <option value="development" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Development</option>
              <option value="design" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Design & Frontend</option>
              <option value="backend" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Backend</option>
              <option value="digital_marketing" style={{ background: '#1D35C7', color: '#FFFFFF' }}>SEO & Marketing</option>
              <option value="sales" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Sales & BD</option>
              <option value="hr" style={{ background: '#1D35C7', color: '#FFFFFF' }}>HR & Administration</option>
              <option value="support" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Customer Support</option>
              <option value="product" style={{ background: '#1D35C7', color: '#FFFFFF' }}>Product & QA</option>
            </select>

            {/* Check New Project Capacity Button */}
            <button
              onClick={() => setIsCheckProjectOpen(true)}
              className="px-4 py-2 bg-white hover:bg-indigo-50 text-indigo-900 font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Calculator size={15} className="text-indigo-700" />
              <span>Check New Project Capacity</span>
            </button>

            {/* Refresh */}
            <button
              onClick={() => {
                fetchOverview();
                fetchCalendarEvents();
              }}
              title="Refresh Capacity Metrics"
              className="p-2 text-indigo-100 hover:text-white rounded-xl transition-colors cursor-pointer"
              style={{
                background: 'rgba(11, 16, 32, 0.72)',
                border: '1px solid rgba(99, 130, 255, 0.28)',
              }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin text-indigo-300' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* 8 Summary Cards (Section 2) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3.5">
        {/* Card 1: Active Projects */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Projects</span>
            <Briefcase size={16} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{summary.activeProjects ?? 0}</div>
          <div className="text-[10px] text-slate-500 font-medium">Ongoing client delivery</div>
        </div>

        {/* Card 2: Active Tasks */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Tasks</span>
            <ListTodo size={16} className="text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{summary.activeTasks ?? 0}</div>
          <div className="text-[10px] text-slate-500 font-medium">
            {summary.unassignedTasks ? `${summary.unassignedTasks} unassigned` : 'All assigned'}
          </div>
        </div>

        {/* Card 3: Team Capacity */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Team Capacity</span>
            <Clock size={16} className="text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{summary.teamCapacityHours ?? 0}h</div>
          <div className="text-[10px] text-slate-500 font-medium">Net working hours</div>
        </div>

        {/* Card 4: Hours Committed */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Committed</span>
            <Layers size={16} className="text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-950">{summary.hoursCommitted ?? 0}h</div>
          <div className="text-[10px] text-amber-700 font-semibold">{summary.utilizationPercent ?? 0}% utilization</div>
        </div>

        {/* Card 5: Available Hours */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Available Hours</span>
            <Zap size={16} className="text-blue-600" />
          </div>
          <div className="text-2xl font-black text-indigo-700">{summary.availableHours ?? 0}h</div>
          <div className="text-[10px] text-indigo-700 font-semibold">Free for new work</div>
        </div>

        {/* Card 6: Overloaded Staff */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Overloaded Staff</span>
            <AlertTriangle size={16} className={summary.overloadedEmployeesCount > 0 ? 'text-red-600 animate-bounce' : 'text-slate-400'} />
          </div>
          <div className={`text-2xl font-black ${summary.overloadedEmployeesCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            {summary.overloadedEmployeesCount ?? 0}
          </div>
          <div className="text-[10px] text-slate-500 font-medium">
            {summary.overloadedEmployeesCount > 0 ? 'Exceeding 100% cap' : 'Workload balanced'}
          </div>
        </div>

        {/* Card 7: Upcoming Deadlines */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Upcoming Due</span>
            <CalendarIcon size={16} className="text-rose-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{summary.upcomingDeadlinesCount ?? 0}</div>
          <div className="text-[10px] text-slate-500 font-medium">Due in next 7 days</div>
        </div>

        {/* Card 8: New Project Readiness */}
        <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs space-y-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">Project Readiness</span>
            <Award size={16} className="text-indigo-600" />
          </div>
          <div className="text-sm font-black text-indigo-800 uppercase mt-1">
            {summary.projectReadiness?.status || 'EXCELLENT'}
          </div>
          <div className="text-[10px] text-slate-500 truncate" title={summary.projectReadiness?.text}>
            {summary.projectReadiness?.status === 'EXCELLENT' ? 'Ready for intake' : 'Selective intake'}
          </div>
        </div>
      </div>

      {/* Smart Alerts Banner (Section 8) */}
      {smartAlerts.length > 0 && (
        <div className="space-y-2">
          {smartAlerts.map((alert, idx) => {
            const isCrit = alert.severity === 'critical';
            const isWarn = alert.severity === 'warning';
            return (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 shadow-xs transition-all ${
                  isCrit
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : isWarn
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isCrit ? (
                    <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                  ) : (
                    <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-extrabold text-xs">{alert.title}</div>
                    <div className="text-[11px] opacity-90 mt-0.5 leading-relaxed">{alert.message}</div>
                    {alert.action && (
                      <div className="text-[10px] font-bold mt-1 inline-block opacity-80 underline">
                        Recommended: {alert.action}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setDismissedAlerts([...dismissedAlerts, idx])}
                  className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                  title="Dismiss alert"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Navigation Tabs (Calendar, Roster, Departments, Forecast) */}
      <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 pt-4 border-b border-gray-100 flex-wrap gap-4">
          <div className="flex items-center gap-1 sm:gap-2">
            {[
              { id: 'calendar', label: 'Calendar Views', icon: CalendarIcon },
              { id: 'roster', label: 'Team Capacity Roster', icon: Users, badge: employeeRoster.length },
              { id: 'departments', label: 'Department Capacity Matrix', icon: Layers, badge: departmentBreakdown.length },
              { id: 'forecast', label: 'Hiring & Resource Forecast', icon: TrendingUp, badge: hiringForecast.length },
            ].map((tab) => {
              const IconComp = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-xs font-extrabold border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
                    isActive
                      ? 'border-indigo-600 text-indigo-800 bg-indigo-50/50 rounded-t-xl'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <IconComp size={15} />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-indigo-200 text-indigo-900' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub-controls depending on active tab */}
          {activeTab === 'calendar' ? (
            <div className="flex items-center gap-2 pb-3">
              {/* Day / Week / Month / Timeline view toggle */}
              <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-bold text-slate-600">
                {[
                  { id: 'day', label: 'Day' },
                  { id: 'week', label: 'Week' },
                  { id: 'month', label: 'Month' },
                  { id: 'timeline', label: 'Timeline / Gantt' },
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setCalendarView(v.id);
                    }}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      calendarView === v.id
                        ? 'bg-white text-slate-900 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              {/* Prev / Next Month Navigator */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={handlePrevDate}
                  className="p-1 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={handleTodayDate}
                  className="px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-white rounded-md cursor-pointer"
                >
                  Today
                </button>
                <button
                  onClick={handleNextDate}
                  className="p-1 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="pb-3 w-64">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by name, skills or role..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Tab Body Contents */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-500 font-semibold">Calculating team workload & calendar schedules...</p>
            </div>
          ) : activeTab === 'calendar' ? (
            /* ==================== 1. CALENDAR VIEWS ==================== */
            <div className="space-y-4">
              {/* Date Header Title */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  {currentDate.toLocaleDateString('en-IN', {
                    month: 'long',
                    year: 'numeric',
                    ...(calendarView === 'day' ? { day: 'numeric', weekday: 'long' } : {}),
                  })}
                </h3>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Task Deadlines</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Project Milestones</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Approved Leaves</span>
                </div>
              </div>

              {/* View 1: Month View */}
              {calendarView === 'month' && (
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                  <div className="overflow-x-auto">
                  <div className="min-w-[700px]">
                  <div className="grid grid-cols-7 bg-slate-50 border-b border-gray-200 text-center text-xs font-bold text-slate-600 py-2.5">
                    <div>Mon</div>
                    <div>Tue</div>
                    <div>Wed</div>
                    <div>Thu</div>
                    <div>Fri</div>
                    <div className="text-slate-400">Sat</div>
                    <div className="text-slate-400">Sun</div>
                  </div>

                  {/* Month Grid Generator */}
                  {(() => {
                    const year = currentDate.getFullYear();
                    const month = currentDate.getMonth();
                    const firstDay = new Date(year, month, 1);
                    const lastDay = new Date(year, month + 1, 0);

                    // Day of week offset (Mon = 0)
                    const startOffset = (firstDay.getDay() + 6) % 7;
                    const totalDays = lastDay.getDate();
                    const calendarCells = [];

                    // Blank days before start
                    for (let i = 0; i < startOffset; i++) {
                      calendarCells.push(null);
                    }
                    for (let d = 1; d <= totalDays; d++) {
                      calendarCells.push(new Date(year, month, d));
                    }

                    return (
                      <div className="grid grid-cols-7 divide-x divide-y divide-gray-100">
                        {calendarCells.map((dateObj, idx) => {
                          if (!dateObj) {
                            return <div key={`empty_${idx}`} className="h-28 bg-slate-50/40 p-2" />;
                          }

                          const dateStr = dateObj.toISOString().split('T')[0];
                          const isToday = new Date().toISOString().split('T')[0] === dateStr;
                          const dayEvents = events.filter((ev) => {
                            if (ev.start && ev.start.slice(0, 10) === dateStr) return true;
                            if (ev.end && ev.end.slice(0, 10) === dateStr) return true;
                            return false;
                          });

                          return (
                            <div
                              key={dateStr}
                              className={`h-28 p-1.5 overflow-hidden flex flex-col justify-between hover:bg-slate-50/80 transition-colors ${
                                isToday ? 'bg-indigo-50/30' : ''
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`text-xs font-black px-1.5 py-0.5 rounded-md ${
                                    isToday ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-700'
                                  }`}
                                >
                                  {dateObj.getDate()}
                                </span>
                                {dayEvents.length > 2 && (
                                  <span className="text-[9px] font-bold text-slate-400">
                                    +{dayEvents.length - 2} more
                                  </span>
                                )}
                              </div>

                              <div className="space-y-1 overflow-y-auto flex-1 mt-1 pr-0.5">
                                {dayEvents.slice(0, 2).map((ev) => (
                                  <div
                                    key={ev.id}
                                    onClick={() => handleOpenTask(ev.rawId)}
                                    title={`${ev.title} (${ev.priority || ev.type})`}
                                    className={`text-[10px] font-bold p-1 rounded-md truncate cursor-pointer transition-transform hover:scale-[1.02] shadow-2xs ${
                                      ev.type === 'PROJECT'
                                        ? 'bg-indigo-100 text-indigo-900 border border-indigo-300'
                                        : ev.type === 'LEAVE'
                                        ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                        : 'bg-blue-100 text-blue-900 border border-blue-300'
                                    }`}
                                  >
                                    <div className="truncate">{ev.title}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                  </div>
                  </div>
                </div>
              )}

              {/* View 2: Week View */}
              {calendarView === 'week' && (
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                  <div className="overflow-x-auto">
                  <div className="min-w-[700px]">
                  <div className="grid grid-cols-7 bg-slate-50 border-b border-gray-200 text-center text-xs font-bold text-slate-600 py-3">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                      <div key={day}>{day}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 divide-x divide-gray-100 min-h-[400px]">
                    {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
                      const curr = new Date(currentDate);
                      const dayOfWeek = curr.getDay();
                      const distanceToMon = (dayOfWeek + 6) % 7;
                      curr.setDate(curr.getDate() - distanceToMon + offset);
                      const dateStr = curr.toISOString().split('T')[0];
                      const isToday = new Date().toISOString().split('T')[0] === dateStr;

                      const dayEvents = events.filter((ev) => {
                        if (ev.start && ev.start.slice(0, 10) === dateStr) return true;
                        if (ev.end && ev.end.slice(0, 10) === dateStr) return true;
                        return false;
                      });

                      return (
                        <div key={offset} className={`p-2 space-y-2 ${isToday ? 'bg-indigo-50/40' : ''}`}>
                          <div className="text-center pb-2 border-b border-gray-100">
                            <span className="text-xs font-bold text-slate-500 block uppercase text-[10px]">
                              {curr.toLocaleDateString('en-IN', { month: 'short' })}
                            </span>
                            <span className={`text-base font-black ${isToday ? 'text-indigo-700' : 'text-slate-800'}`}>
                              {curr.getDate()}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {dayEvents.map((ev) => (
                              <div
                                key={ev.id}
                                onClick={() => handleOpenTask(ev.rawId)}
                                className="p-2 rounded-xl text-xs font-bold border cursor-pointer hover:shadow-sm transition-all"
                                style={{
                                  backgroundColor: ev.type === 'LEAVE' ? '#f5f3ff' : ev.type === 'PROJECT' ? '#EEF2FF' : '#eff6ff',
                                  borderColor: ev.type === 'LEAVE' ? '#ddd6fe' : ev.type === 'PROJECT' ? '#C7D2FE' : '#bfdbfe',
                                  color: ev.type === 'LEAVE' ? '#5b21b6' : ev.type === 'PROJECT' ? '#1D35C7' : '#1e40af',
                                }}
                              >
                                <div className="truncate font-extrabold">{ev.title}</div>
                                <div className="text-[10px] opacity-80 mt-1 flex items-center justify-between">
                                  <span>{ev.assignee?.name || ev.employee?.name || 'Team'}</span>
                                  <span>{ev.remainingHours ? `${ev.remainingHours}h` : ''}</span>
                                </div>
                              </div>
                            ))}
                            {dayEvents.length === 0 && (
                              <div className="text-center py-8 text-[11px] text-slate-300 italic">No tasks due</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                  </div>
                </div>
              )}

              {/* View 3: Day View */}
              {calendarView === 'day' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Column 1: Today's Tasks */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                      <h4 className="text-xs font-extrabold text-blue-900 uppercase flex items-center gap-1.5">
                        <ListTodo size={14} className="text-blue-600" /> Tasks Due Today
                      </h4>
                      <div className="space-y-2">
                        {events.filter((e) => e.type === 'TASK').slice(0, 10).map((t) => (
                          <div
                            key={t.id}
                            onClick={() => handleOpenTask(t.rawId)}
                            className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs hover:border-blue-400 cursor-pointer transition-all"
                          >
                            <div className="font-bold text-xs text-slate-900">{t.title}</div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2">
                              <span>Assignee: {t.assignee?.name || 'Unassigned'}</span>
                              <span className="font-bold text-blue-700">{t.remainingHours}h remaining</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 2: Active Projects */}
                    <div className="bg-indigo-50/40 p-4 rounded-2xl border border-indigo-200 space-y-3">
                      <h4 className="text-xs font-extrabold text-indigo-900 uppercase flex items-center gap-1.5">
                        <Briefcase size={14} className="text-indigo-600" /> Active Project Milestones
                      </h4>
                      <div className="space-y-2">
                        {events.filter((e) => e.type === 'PROJECT').map((p) => (
                          <div
                            key={p.id}
                            className="bg-white p-3 rounded-xl border border-indigo-200 shadow-2xs space-y-1.5"
                          >
                            <div className="font-bold text-xs text-slate-900">{p.title}</div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500">
                              <span>Client: {p.clientName || 'Direct'}</span>
                              <span className="font-bold text-indigo-700">{p.progress}% Done</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 3: Leaves & Unavailable Team */}
                    <div className="bg-purple-50/40 p-4 rounded-2xl border border-purple-200 space-y-3">
                      <h4 className="text-xs font-extrabold text-purple-900 uppercase flex items-center gap-1.5">
                        <Users size={14} className="text-purple-600" /> Employee Availability & Leaves
                      </h4>
                      <div className="space-y-2">
                        {events.filter((e) => e.type === 'LEAVE').map((l) => (
                          <div
                            key={l.id}
                            className="bg-white p-3 rounded-xl border border-purple-200 shadow-2xs space-y-1"
                          >
                            <div className="font-bold text-xs text-purple-950">{l.title}</div>
                            <div className="text-[10px] text-slate-500">{l.reason || 'Approved time off'}</div>
                          </div>
                        ))}
                        {events.filter((e) => e.type === 'LEAVE').length === 0 && (
                          <div className="text-center py-8 text-xs text-slate-400 italic">
                            All employees available today
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* View 4: Timeline / Gantt View (Section 3) */}
              {calendarView === 'timeline' && (
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white p-4 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
                      <GanttChartSquare size={16} className="text-indigo-600" />
                      Active Projects & Deliverable Schedules
                    </span>
                    <span className="text-[11px] text-slate-400">Horizontal commitment timeline</span>
                  </div>

                  <div className="space-y-3">
                    {events.filter((e) => e.type === 'PROJECT').map((prj) => (
                      <div key={prj.id} className="p-3.5 bg-slate-50 rounded-xl border border-gray-200 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <div className="font-extrabold text-slate-900 flex items-center gap-2">
                            <span>{prj.title}</span>
                            <span className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full uppercase">
                              {prj.status}
                            </span>
                          </div>
                          <div className="text-[11px] font-bold text-indigo-800">
                            Deadline: {new Date(prj.end).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </div>
                        </div>

                        {/* Visual Progress Timeline Bar */}
                        <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden relative">
                          <div
                            className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(5, prj.progress || 10)}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 font-medium">
                          <span>Start: {new Date(prj.start).toLocaleDateString()}</span>
                          <span>Progress: {prj.progress || 0}% Complete</span>
                          <span>Client: {prj.clientName || 'Direct'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'roster' ? (
            /* ==================== 2. TEAM CAPACITY ROSTER (Section 4) ==================== */
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Employee Capacity & Real-Time Workload Roster
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculated using: Available Capacity = Net Working Hours − Remaining Planned Workload
                  </p>
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Showing <span className="text-indigo-700 font-extrabold">{filteredRoster.length}</span> active team members
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 border-b border-slate-800 text-slate-200 font-bold uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3.5">Employee & Role</th>
                      <th className="p-3.5">Department</th>
                      <th className="p-3.5">Net Hours</th>
                      <th className="p-3.5">Committed Work</th>
                      <th className="p-3.5">Actual Logged</th>
                      <th className="p-3.5">Free Capacity</th>
                      <th className="p-3.5 w-44">Utilization %</th>
                      <th className="p-3.5">Tasks</th>
                      <th className="p-3.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredRoster.map((emp) => {
                      const util = emp.utilizationPercent;
                      const isOver = util > 100;
                      const isStrained = util >= 85 && !isOver;

                      return (
                        <tr key={emp._id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                {emp.name?.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-extrabold text-slate-900">{emp.name}</div>
                                <div className="text-[10px] text-slate-500 font-medium">{emp.designation}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 font-semibold capitalize text-slate-700">
                            {emp.department}
                          </td>
                          <td className="p-3.5 font-mono text-slate-800 font-bold">
                            {emp.netWorkingHours}h
                            {emp.leaveHours > 0 && (
                              <span className="text-[9px] text-purple-600 block font-normal">
                                -{emp.leaveHours}h leave
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-amber-900">
                            {emp.plannedWorkloadHours}h
                          </td>
                          <td className="p-3.5 font-mono text-slate-600">
                            {emp.actualLoggedHours}h
                          </td>
                          <td className="p-3.5 font-mono font-black text-indigo-700 text-sm">
                            {emp.availableCapacity}h
                          </td>
                          <td className="p-3.5">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-bold">
                                <span className={isOver ? 'text-red-600' : isStrained ? 'text-amber-600' : 'text-slate-700'}>
                                  {util}%
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isOver
                                      ? 'bg-red-600'
                                      : isStrained
                                      ? 'bg-amber-500'
                                      : util < 40
                                      ? 'bg-blue-400'
                                      : 'bg-indigo-500'
                                  }`}
                                  style={{ width: `${Math.min(100, util)}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 font-bold">
                            <span>{emp.activeTasksCount} active</span>
                            {emp.overdueTasksCount > 0 && (
                              <span className="text-[9px] text-red-600 block">
                                {emp.overdueTasksCount} overdue
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 text-right">
                            <span
                              className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border shadow-2xs ${
                                isOver
                                  ? 'bg-red-50 text-red-800 border-red-300'
                                  : isStrained
                                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                                  : 'bg-indigo-50 text-indigo-800 border-indigo-300'
                              }`}
                            >
                              {emp.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'departments' ? (
            /* ==================== 3. DEPARTMENT CAPACITY MATRIX (Section 7) ==================== */
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Department-Wise Capacity Comparison
                </h3>
                <p className="text-xs text-slate-500">
                  Cross-department planned workload, capacity buffers, and bottleneck tracking.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {departmentBreakdown.map((dept) => {
                  const isHigh = dept.utilizationPercent >= 85;
                  const isOver = dept.utilizationPercent > 100;

                  return (
                    <div
                      key={dept.id}
                      className="bg-white p-5 rounded-2xl border border-gray-200/90 shadow-xs space-y-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">{dept.name}</h4>
                          <span className="text-[11px] text-slate-500">{dept.employeeCount} team member(s)</span>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-full border uppercase ${
                            isOver
                              ? 'bg-red-50 text-red-800 border-red-300'
                              : isHigh
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : 'bg-indigo-50 text-indigo-800 border-indigo-300'
                          }`}
                        >
                          {dept.status}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                          <span>Capacity Utilization</span>
                          <span className={isOver ? 'text-red-600' : 'text-slate-900'}>{dept.utilizationPercent}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isOver ? 'bg-red-600' : isHigh ? 'bg-amber-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${Math.min(100, dept.utilizationPercent)}%` }}
                          />
                        </div>
                      </div>

                      {/* Hourly Metrics Grid */}
                      <div className="grid grid-cols-3 gap-2 text-center text-[10px] pt-1">
                        <div className="bg-slate-50 p-2 rounded-xl">
                          <span className="text-slate-500 block">Net Capacity</span>
                          <span className="font-black text-slate-900 text-xs">{dept.netCapacityHours}h</span>
                        </div>
                        <div className="bg-amber-50 p-2 rounded-xl">
                          <span className="text-amber-800 block">Committed</span>
                          <span className="font-black text-amber-950 text-xs">{dept.plannedWorkloadHours}h</span>
                        </div>
                        <div className="bg-indigo-50 p-2 rounded-xl">
                          <span className="text-indigo-800 block">Available</span>
                          <span className="font-black text-indigo-950 text-xs">{dept.availableCapacityHours}h</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ==================== 4. HIRING & RESOURCE FORECAST (Section 6) ==================== */
            <div className="space-y-6">
              <div
                className="text-white rounded-2xl p-5 shadow-sm space-y-1"
                style={{
                  background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
                }}
              >
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <TrendingUp size={18} className="text-blue-300" />
                  Hiring & Resource Forecast Engine
                </h3>
                <p className="text-xs text-indigo-100/90">
                  Data-driven projections identifying capacity shortfalls, required headcount, and recommended hiring timeframes.
                </p>
              </div>

              {hiringForecast.length === 0 ? (
                <div className="text-center py-12 bg-indigo-50/50 rounded-2xl border border-indigo-200 p-8 space-y-2">
                  <CheckCircle2 size={32} className="text-indigo-600 mx-auto" />
                  <h4 className="text-sm font-extrabold text-indigo-900">All Departments Operating Within Safe Capacity</h4>
                  <p className="text-xs text-indigo-700 max-w-md mx-auto">
                    No immediate hiring is required. Existing team capacity is sufficient to satisfy active and upcoming delivery deadlines.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {hiringForecast.map((hf) => (
                    <div
                      key={hf.departmentId}
                      className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-extrabold text-sm text-slate-900">{hf.departmentName}</span>
                          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-300">
                            Urgency: {hf.urgency}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium">{hf.recommendedAction}</p>
                      </div>

                      <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center shrink-0">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Shortfall</span>
                          <span className="text-sm font-black text-rose-600">{hf.shortfallHours}h</span>
                        </div>
                        <div className="w-px h-8 bg-slate-200" />
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Headcount Needed</span>
                          <span className="text-sm font-black text-indigo-800">+{hf.suggestedHeadcount} Staff</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Check New Project Capacity Modal */}
      <CheckProjectCapacityModal
        isOpen={isCheckProjectOpen}
        onClose={() => setIsCheckProjectOpen(false)}
        onProjectScheduled={() => {
          fetchOverview();
          fetchCalendarEvents();
        }}
      />

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          isOpen={isDetailModalOpen}
          taskId={selectedTaskId}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedTaskId(null);
          }}
          onRefresh={() => {
            fetchOverview();
            fetchCalendarEvents();
          }}
        />
      )}
    </div>
  );
}
