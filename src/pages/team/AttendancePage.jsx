import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { attendanceAPI, usersAPI } from '../../api';
import {
  CalendarCheck, Clock, CheckCircle2, AlertTriangle, Users, Calendar,
  Download, Filter, ArrowUpDown, ChevronLeft, ChevronRight, UserCheck, ShieldAlert,
  Search, Briefcase, Code, Megaphone, UserSquare2, X, ArrowLeft, BarChart3,
  Mail, Eye, Crown, CheckCircle, Coffee, RotateCcw, Trash2, Plus, Sparkles, Zap
} from 'lucide-react';
import Swal from 'sweetalert2';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const AVAILABLE_YEARS = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];

const DEPARTMENTS = [
  { id: 'all', label: 'All Staff', Icon: Users },
  { id: 'development', label: 'Development', Icon: Code },
  { id: 'sales', label: 'Sales', Icon: Briefcase },
  { id: 'digital_marketing', label: 'Marketing', Icon: Megaphone },
  { id: 'management', label: 'Management', Icon: UserCheck },
  { id: 'hr', label: 'HR', Icon: UserSquare2 },
];

/**
 * Formats any Date or ISO string as YYYY-MM-DD in India Standard Time (Asia/Kolkata).
 * Guarantees zero timezone offset drift.
 */
export const getISTDateStr = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
};

export default function AttendancePage() {
  const { user } = useAuth();
  const userRole = (user?.role || '').toLowerCase().trim();
  const isManagementOrHR = ['admin', 'management', 'hr', 'super_admin', 'superadmin'].includes(userRole);

  const [viewMode, setViewMode] = useState(() => sessionStorage.getItem('attendance_viewMode') || 'daily'); // 'daily' | 'monthly' | 'employee_detail'
  const [selectedDate, setSelectedDate] = useState(() => getISTDateStr(new Date()));
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState(() => sessionStorage.getItem('attendance_deptFilter') || 'all');
  const [search, setSearch] = useState(() => sessionStorage.getItem('attendance_search') || '');

  // Company Holidays State
  const [holidays, setHolidays] = useState([]);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [holidayForm, setHolidayForm] = useState({
    title: '',
    startDate: getISTDateStr(new Date()),
    endDate: getISTDateStr(new Date()),
    scope: 'all',
    employeeId: '',
    notes: '',
  });
  const [holidaySaving, setHolidaySaving] = useState(false);

  const calendarScrollRef = useRef(null);

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(prev => prev - 1);
    } else {
      setSelectedMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(prev => prev + 1);
    } else {
      setSelectedMonth(prev => prev + 1);
    }
  };

  const handleCurrentMonth = () => {
    const now = new Date();
    setSelectedMonth(now.getMonth() + 1);
    setSelectedYear(now.getFullYear());
  };

  // Selected Employee for Full Month Detailed Drilldown
  const [selectedEmployee, setSelectedEmployee] = useState(null); // User object or null
  const [employeeMonthLogs, setEmployeeMonthLogs] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const [attendances, setAttendances] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [todaySummary, setTodaySummary] = useState({ total: 0, present: 0, late: 0, halfDay: 0 });
  const [loading, setLoading] = useState(true);
  const [calendarSubView, setCalendarSubView] = useState('calendar'); // 'calendar' | 'table'

  useEffect(() => {
    if (calendarScrollRef.current) {
      calendarScrollRef.current.scrollTop = 0;
    }
  }, [selectedMonth, selectedYear, calendarSubView]);

  // Pagination State (7 items per page)
  const ITEMS_PER_PAGE = 7;
  const [dailyPage, setDailyPage] = useState(() => {
    const saved = sessionStorage.getItem('attendance_dailyPage');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [empMonthPage, setEmpMonthPage] = useState(1);
  const [monthlyReportPage, setMonthlyReportPage] = useState(() => {
    const saved = sessionStorage.getItem('attendance_monthlyReportPage');
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    sessionStorage.setItem('attendance_viewMode', viewMode);
    sessionStorage.setItem('attendance_deptFilter', deptFilter);
    sessionStorage.setItem('attendance_search', search);
    sessionStorage.setItem('attendance_dailyPage', dailyPage.toString());
    sessionStorage.setItem('attendance_monthlyReportPage', monthlyReportPage.toString());
  }, [viewMode, deptFilter, search, dailyPage, monthlyReportPage]);

  // My personal attendance for quick checkin status
  const [myTodayAttendance, setMyTodayAttendance] = useState(null);
  const [liveWorkingSeconds, setLiveWorkingSeconds] = useState(0);

  useEffect(() => {
    let interval = null;
    if (myTodayAttendance?.checkIn && !myTodayAttendance?.checkOut) {
      const start = new Date(myTodayAttendance.checkIn).getTime();
      const updateLive = () => {
        const now = Date.now();
        const grossSecs = Math.max(0, Math.floor((now - start) / 1000));
        const breakSecs = (myTodayAttendance.totalBreakMinutes || 0) * 60;
        setLiveWorkingSeconds(Math.max(0, grossSecs - breakSecs));
      };
      updateLive();
      interval = setInterval(updateLive, 1000);
    } else {
      setLiveWorkingSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [myTodayAttendance?.checkIn, myTodayAttendance?.checkOut, myTodayAttendance?.totalBreakMinutes]);

  const formatLiveHours = (totalSecs) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hours > 0) return `${hours}h ${mins}m ${secs}s (Live)`;
    return `${mins}m ${secs}s (Live)`;
  };

  useEffect(() => {
    fetchUsersList();
    fetchHolidays();
  }, []);

  useEffect(() => {
    fetchHolidays();
    if (selectedEmployee) {
      fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
    } else if (viewMode === 'daily') {
      fetchDailyAttendance();
    } else if (viewMode === 'monthly') {
      fetchMonthlyReport();
    }
  }, [user, viewMode, selectedDate, selectedMonth, selectedYear, statusFilter, selectedEmployee, deptFilter]);

  const fetchUsersList = async () => {
    try {
      const { data } = await usersAPI.getAll({ limit: 100 });
      setAllUsers(data.data.users || []);
    } catch {}
  };

  const fetchDailyAttendance = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedDate) params.date = selectedDate;
      if (statusFilter !== 'all') params.status = statusFilter;

      const promises = [
        attendanceAPI.getAll(params),
        attendanceAPI.getMy(),
      ];
      if (isManagementOrHR) {
        promises.push(attendanceAPI.getTodaySummary());
      }

      const results = await Promise.all(promises);
      setAttendances(results[0].data.data?.attendances || results[0].data.data || []);
      setMyTodayAttendance(results[1]?.data?.data || null);

      if (isManagementOrHR && results[2]) {
        setTodaySummary(results[2].data.data || { total: 0, present: 0, late: 0, halfDay: 0 });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMonthlyReport = async () => {
    setLoading(true);
    try {
      if (isManagementOrHR) {
        const { data } = await attendanceAPI.getMonthlyReport({ year: selectedYear, month: selectedMonth });
        setMonthlyReport(data.data || []);
      } else {
        const pad = (n) => String(n).padStart(2, '0');
        const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
        const startOfMonth = `${selectedYear}-${pad(selectedMonth)}-01`;
        const endOfMonth = `${selectedYear}-${pad(selectedMonth)}-${pad(lastDay)}`;
        const { data } = await attendanceAPI.getAll({ startDate: startOfMonth, endDate: endOfMonth, limit: 100 });
        setAttendances(data.data.attendances || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeMonthLogs = async (empId) => {
    setLoading(true);
    try {
      const pad = (n) => String(n).padStart(2, '0');
      const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
      const startOfMonth = `${selectedYear}-${pad(selectedMonth)}-01`;
      const endOfMonth = `${selectedYear}-${pad(selectedMonth)}-${pad(lastDay)}`;
      const { data } = await attendanceAPI.getAll({
        employee: empId,
        startDate: startOfMonth,
        endDate: endOfMonth,
        limit: 100,
      });
      setEmployeeMonthLogs(data.data.attendances || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHolidays = async () => {
    try {
      const { data } = await attendanceAPI.getHolidays({ year: selectedYear, month: selectedMonth });
      setHolidays(data.data || []);
    } catch (err) {
      console.error('Error fetching holidays:', err);
    }
  };

  const handleCreateHoliday = async (e) => {
    if (e) e.preventDefault();
    if (!holidayForm.title.trim()) {
      Swal.fire('Required', 'Please enter holiday name (e.g. Diwali Holiday)', 'warning');
      return;
    }
    if (!holidayForm.startDate) {
      Swal.fire('Required', 'Please select start date', 'warning');
      return;
    }

    setHolidaySaving(true);
    try {
      await attendanceAPI.createHoliday({
        title: holidayForm.title.trim(),
        startDate: holidayForm.startDate,
        endDate: holidayForm.endDate || holidayForm.startDate,
        scope: holidayForm.scope,
        employeeId: holidayForm.scope === 'individual' ? holidayForm.employeeId : undefined,
        notes: holidayForm.notes,
      });

      Swal.fire({
        icon: 'success',
        title: 'Holiday Marked Successfully!',
        text: `"${holidayForm.title}" has been saved.`,
        timer: 1600,
        showConfirmButton: false,
      });

      setHolidayForm({
        title: '',
        startDate: getISTDateStr(new Date()),
        endDate: getISTDateStr(new Date()),
        scope: 'all',
        employeeId: '',
        notes: '',
      });

      fetchHolidays();
      refreshAllData();
    } catch (err) {
      console.error('Error creating holiday:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to create holiday';
      Swal.fire('Error', msg, 'error');
    } finally {
      setHolidaySaving(false);
    }
  };

  const handleDeleteHoliday = async (h) => {
    const confirm = await Swal.fire({
      title: 'Remove Holiday?',
      text: `Remove "${h.title}" on ${h.dateStr}? This day will return to normal schedule.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Remove',
      confirmButtonColor: '#DC2626',
    });

    if (confirm.isConfirmed) {
      try {
        await attendanceAPI.deleteHoliday(h._id);
        Swal.fire({
          icon: 'success',
          title: 'Holiday Removed',
          timer: 1200,
          showConfirmButton: false,
        });
        fetchHolidays();
        refreshAllData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || err.message, 'error');
      }
    }
  };

  const refreshAllData = () => {
    fetchDailyAttendance();
    fetchHolidays();
    if (viewMode === 'monthly') fetchMonthlyReport();
    if (selectedEmployee) fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
  };

  const handleSelectEmployeeDrilldown = (emp) => {
    setSelectedEmployee(emp);
  };

  const getStatusCount = (statusName) => {
    if (!todaySummary) return 0;
    if (typeof todaySummary === 'object' && !Array.isArray(todaySummary)) {
      if (statusName === 'present') return todaySummary.present || 0;
      if (statusName === 'late') return todaySummary.late || 0;
      if (statusName === 'half_day') return todaySummary.halfDay || 0;
      if (statusName === 'total') return todaySummary.total || 0;
      return todaySummary[statusName] || 0;
    }
    if (Array.isArray(todaySummary)) {
      const found = todaySummary.find(s => s._id === statusName || s.status === statusName);
      return found ? (found.count || found.total || 0) : 0;
    }
    return 0;
  };

  const calcPunctuality = (a) => {
    if (a?.status === 'absent') {
      return { isLate: false, label: 'No Check-In', status: 'ABSENT', badgeClass: 'badge-lost', color: '#DC2626' };
    }
    if (a?.status === 'pending' || (!a?.checkIn && a?.status !== 'absent')) {
      return { isLate: false, label: 'Not Checked In', status: 'CHECK-IN PENDING', badgeClass: 'badge-contacted', color: '#D97706' };
    }

    // Manual Admin/HR overrides should respect saved status cleanly
    const isManualOverride = !!(
      a?.notes?.includes('Adjusted by HR/Admin') ||
      a?.notes?.includes('Manually created by HR/Admin')
    );

    // Manual half_day override — respect it regardless of checkIn time
    if (a?.status === 'half_day') {
      return { isLate: false, isHalfDay: true, label: 'Half Day', status: 'HALF DAY', badgeClass: 'badge-quotation', color: '#D97706' };
    }

    if (isManualOverride && a?.status === 'present') {
      return { isLate: false, label: 'On Time', status: 'PRESENT', badgeClass: 'badge-won', color: '#3452FF' };
    }

    const checkInDate = new Date(a.checkIn);
    const hours = checkInDate.getHours();
    const minutes = checkInDate.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const shiftStartMinutes = 9 * 60 + 30; // 09:30 AM (570 mins)

    const isLateCalc = totalMinutes > shiftStartMinutes || a.status === 'late';

    if (isLateCalc) {
      const diff = totalMinutes > shiftStartMinutes ? totalMinutes - shiftStartMinutes : 0;
      const diffH = Math.floor(diff / 60);
      const diffM = diff % 60;
      const duration = diff > 0 ? (diffH > 0 ? `${diffH}h ${diffM}m late` : `${diffM}m late`) : (a.lateDuration || 'Late');
      // If checkIn >= 1 PM and not manually set as late, auto-mark as half day
      if (totalMinutes >= 13 * 60 && !(isManualOverride && a?.status === 'late')) {
        return { isLate: false, isHalfDay: true, label: 'Half Day (Late)', status: 'HALF DAY', badgeClass: 'badge-quotation', color: '#D97706' };
      }
      return {
        isLate: true,
        label: a.lateDuration && a.lateDuration !== 'On Time' ? a.lateDuration : duration,
        status: 'PRESENT (LATE)',
        badgeClass: 'badge-quotation',
        color: '#D97706',
      };
    }

    return {
      isLate: false,
      label: 'On Time',
      status: 'PRESENT',
      badgeClass: 'badge-won',
      color: '#3452FF',
    };
  };

  const formatWorkingHours = (hoursDecimal) => {
    if (!hoursDecimal || Number(hoursDecimal) <= 0) return '0 hrs';
    const totalMinutes = Math.round(Number(hoursDecimal) * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    if (h === 0) return `${m} mins`;
    if (m === 0) return `${h} hrs`;
    return `${h}h ${m}m (${Number(hoursDecimal).toFixed(2)} hrs)`;
  };

  const generateFullMonthCalendar = (logs = []) => {
    const totalDays = new Date(selectedYear, selectedMonth, 0).getDate();
    const todayStr = getISTDateStr(new Date());

    const days = [];
    let presentCount = 0;
    let lateCount = 0;
    let absentCount = 0;
    let offCount = 0;
    let holidayCount = 0;
    let totalWorkingHours = 0;

    const currentEmpId = (selectedEmployee?._id || selectedEmployee?.id || user?._id || user?.id)?.toString();

    for (let d = 1; d <= totalDays; d++) {
      const pad = (n) => String(n).padStart(2, '0');
      const dateStr = `${selectedYear}-${pad(selectedMonth)}-${pad(d)}`;
      const dateObj = new Date(selectedYear, selectedMonth - 1, d);
      const dayOfWeek = dateObj.getDay();
      const isSunday = dayOfWeek === 0;
      const isPast = dateStr < todayStr;
      const isToday = dateStr === todayStr;
      const isFuture = dateStr > todayStr;

      // Check if this date has a declared holiday (company-wide or for this employee)
      const dayHoliday = holidays.find(h => {
        if (h.dateStr !== dateStr) return false;
        if (h.scope === 'all') return true;
        if (h.scope === 'individual' && (h.employee?._id?.toString() === currentEmpId || h.employee?.toString() === currentEmpId)) return true;
        return false;
      });

      // Find attendance log strictly matching THIS date in IST (Asia/Kolkata)
      // Check checkIn time first (source of truth), then date field
      let att = logs.find((l) => {
        if (!l) return false;
        if (l.checkIn && getISTDateStr(l.checkIn) === dateStr) return true;
        if (l.date && getISTDateStr(l.date) === dateStr) return true;
        return false;
      });

      let status = 'UPCOMING';
      let statusLabel = 'Upcoming';
      let checkInStr = '-';
      let checkOutStr = '-';
      let hours = 0;

      if (isSunday) {
        // Sunday always = Weekly Off
        status = 'WEEKLY_OFF';
        statusLabel = 'Weekly Off';
        offCount++;
      } else if (dayHoliday) {
        // Company / Staff Holiday — never mark absent!
        status = 'HOLIDAY';
        statusLabel = dayHoliday.title || 'Company Holiday';
        holidayCount++;
      } else if (att && (att.checkIn || ['present', 'half_day', 'late'].includes(att.status))) {
        hours = att.workingHours || 0;
        totalWorkingHours += hours;
        checkInStr = att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:30 AM';
        checkOutStr = att.checkOut
          ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : (isToday ? 'In Progress' : (att.checkIn ? '-' : '06:30 PM'));

        const punct = calcPunctuality(att);
        // half_day check FIRST — admin/HR manually set kiya ho to override na ho
        if (att.status === 'half_day') {
          status = 'HALF_DAY';
          statusLabel = 'Half Day';
          presentCount++;
        } else if (punct.isLate || att.status === 'late') {
          status = 'LATE';
          statusLabel = att.lateDuration || punct.label || 'Late';
          lateCount++;
        } else {
          status = 'PRESENT';
          statusLabel = 'Present (On Time)';
          presentCount++;
        }
      } else if (isPast) {
        status = 'ABSENT';
        statusLabel = 'Absent / Not Marked';
        absentCount++;
      } else if (isToday) {
        status = 'NOT_CHECKED_IN';
        statusLabel = 'Not Marked Today';
      } else {
        status = 'UPCOMING';
        statusLabel = 'Upcoming';
      }

      days.push({
        dayNumber: d,
        dateObj,
        dateStr,
        dayName: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
        dayOfWeek,
        status,
        statusLabel,
        checkInStr,
        checkOutStr,
        hours: Math.round(hours * 100) / 100,
        att,
        dayHoliday,
        isHoliday: !!dayHoliday,
        isSunday,
        isToday,
        isPast,
        isFuture,
      });
    }

    const firstDayIndex = new Date(selectedYear, selectedMonth - 1, 1).getDay();
    const emptySlots = Array.from({ length: firstDayIndex });

    return {
      days,
      emptySlots,
      totalDays,
      presentCount,
      lateCount,
      absentCount,
      offCount,
      holidayCount,
      totalWorkingHours: Math.round(totalWorkingHours * 10) / 10,
    };
  };

  const handleEditOvertime = async (att) => {
    const empName = att.employee?.name || user?.name || 'Staff';
    const { value: extraText } = await Swal.fire({
      title: 'Overtime',
      text: `Enter overtime worked after 06:30 PM cutoff for ${empName}:`,
      input: 'text',
      inputValue: att.overtime || '',
      inputPlaceholder: 'e.g. 30 mins, 50 mins, 2 hours, 7:45 PM',
      showCancelButton: true,
      confirmButtonText: 'Save Overtime',
      confirmButtonColor: '#3452FF',
      cancelButtonColor: '#64748b',
    });

    if (extraText !== undefined) {
      try {
        await attendanceAPI.updateOvertime(att._id, { overtime: extraText.trim() });
        Swal.fire({
          icon: 'success',
          title: 'Overtime Saved',
          text: extraText.trim() ? `Overtime set to "${extraText.trim()}".` : 'Overtime cleared.',
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
        refreshAllData();
        if (selectedEmployee) {
          fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
        }
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to update overtime', 'error');
      }
    }
  };

  const isSuperAdminOnly = ['admin', 'super_admin', 'superadmin'].includes((user?.role || '').toLowerCase().trim());

  // Detailed month list for selected employee (shows every single day including missing/absent days)
  const detailedMonthList = useMemo(() => {
    if (!selectedEmployee) return [];
    const pad = (n) => String(n).padStart(2, '0');
    const totalDaysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const todayIST = getISTDateStr(new Date());

    const empId = (selectedEmployee._id || selectedEmployee.id)?.toString();
    const rows = [];

    // Reverse order: newest days at top (from today or totalDays down to 1)
    for (let d = totalDaysInMonth; d >= 1; d--) {
      const dateStr = `${selectedYear}-${pad(selectedMonth)}-${pad(d)}`;
      const dateObj = new Date(selectedYear, selectedMonth - 1, d);
      const isSunday = dateObj.getDay() === 0;
      const isPast = dateStr < todayIST;
      const isToday = dateStr === todayIST;
      const isFuture = dateStr > todayIST;

      // Don't show future days in current month
      if (isFuture) continue;

      // Find real attendance log matching this date
      const realAtt = (employeeMonthLogs || []).find((l) => {
        if (!l) return false;
        if (l.checkIn && getISTDateStr(l.checkIn) === dateStr) return true;
        if (l.date && getISTDateStr(l.date) === dateStr) return true;
        return false;
      });

      // Check if declared holiday
      const dayHoliday = (holidays || []).find((h) => {
        if (h.dateStr !== dateStr) return false;
        if (h.scope === 'all') return true;
        if (h.scope === 'individual' && (h.employee?._id?.toString() === empId || h.employee?.toString() === empId)) return true;
        return false;
      });

      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });

      if (realAtt) {
        rows.push({
          ...realAtt,
          _dateStr: dateStr,
          _dayName: dayName,
          date: realAtt.date || dateStr,
        });
      } else {
        let virtualStatus = 'absent';
        let virtualNotes = 'No Check-In (Absent)';
        if (isSunday) {
          virtualStatus = 'weekly_off';
          virtualNotes = 'Weekly Off';
        } else if (dayHoliday) {
          virtualStatus = 'holiday';
          virtualNotes = dayHoliday.title || 'Company Holiday';
        } else if (isToday) {
          virtualStatus = 'pending';
          virtualNotes = 'Not Checked In Today';
        }

        rows.push({
          _id: `virtual_${virtualStatus}_${empId}_${dateObj.getTime()}`,
          _dateStr: dateStr,
          _dayName: dayName,
          date: dateStr,
          employee: selectedEmployee,
          checkIn: null,
          checkOut: null,
          workingHours: 0,
          status: virtualStatus,
          notes: virtualNotes,
          totalBreakMinutes: 0,
          breaks: [],
          isVirtual: true,
        });
      }
    }

    return rows;
  }, [selectedEmployee, employeeMonthLogs, holidays, selectedYear, selectedMonth]);

  const handleResetOrEditAttendance = async (att) => {
    const empName = att.employee?.name || user?.name || 'Employee';
    const dateFormatted = new Date(att.date).toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' });
    const checkInStr = att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:30 AM';
    const checkOutStr = att.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '06:30 PM';
    const currentPunctuality = calcPunctuality(att).status;
    // Pre-select current status in dropdown
    const curStatus = att.status || 'auto';
    const selAuto = curStatus === 'auto' ? 'selected' : '';
    const selPresent = curStatus === 'present' ? 'selected' : '';
    const selLate = curStatus === 'late' ? 'selected' : '';
    const selHalf = curStatus === 'half_day' ? 'selected' : '';
    const currentBreakMins = Number(att.totalBreakMinutes) || 0;
    const activeBreakHtml = att.activeBreak?.startTime
      ? `
        <div style="margin-bottom: 12px; padding: 10px 12px; border-radius: 8px; background: #FFFBEB; border: 1px solid #FDE68A; display: flex; align-items: center; gap: 8px;">
          <input type="checkbox" id="swal-clear-active-break" checked style="width: 16px; height: 16px; accent-color: #3452FF; cursor: pointer;">
          <label for="swal-clear-active-break" style="font-size: 12px; color: #92400E; font-weight: 600; cursor: pointer; margin: 0;">
            Active Break Still Running (${att.activeBreak.type || 'Lunch Break'}) — Close it cleanly on Save
          </label>
        </div>
      `
      : '';

    const result = await Swal.fire({
      title: `Attendance Override: ${empName}`,
      html: `
        <div style="text-align: left; font-size: 13px; font-family: system-ui, -apple-system, sans-serif;">
          <div style="background: #F8FAFC; padding: 10px 14px; border-radius: 8px; border: 1px solid #E2E8F0; margin-bottom: 14px; line-height: 1.6;">
            <div><strong>Date:</strong> ${dateFormatted}</div>
            <div><strong>Current Logged Check-In:</strong> ${att.checkIn ? checkInStr : 'Not Checked In'} (${currentPunctuality})</div>
            ${att.checkOut ? `<div><strong>Current Check-Out:</strong> ${checkOutStr}</div>` : ''}
            <div><strong>Current Total Break / Lunch:</strong> ${currentBreakMins} mins</div>
          </div>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Correct Check-In Time (Manual Input):</label>
            <input id="swal-checkin" class="swal2-input" value="${checkInStr}" placeholder="e.g. 09:30 AM, 09:25 AM, 10:10 AM" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 8px 12px; height: 38px;">
            <span style="font-size: 11px; color: #64748B;">Enter 09:30 AM or earlier to mark as On Time.</span>
          </div>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Check-Out Time (Optional Manual Input):</label>
            <input id="swal-checkout" class="swal2-input" value="${checkOutStr}" placeholder="e.g. 06:30 PM (Leave blank if shift in progress)" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 8px 12px; height: 38px;">
          </div>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Fix Lunch / Break Duration (Minutes) — Admin Only:</label>
            <input id="swal-break-mins" type="number" min="0" step="1" class="swal2-input" value="${currentBreakMins}" placeholder="e.g. 30, 45, 0" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 8px 12px; height: 38px;">
            <div style="display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap;">
              <button type="button" onclick="document.getElementById('swal-break-mins').value='0'" style="padding: 3px 9px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #CBD5E1; background: #F8FAFC; cursor: pointer;">0m (Clear)</button>
              <button type="button" onclick="document.getElementById('swal-break-mins').value='30'" style="padding: 3px 9px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #C7D2FE; background: #EEF2FF; color: #2440EB; cursor: pointer;">30m Lunch</button>
              <button type="button" onclick="document.getElementById('swal-break-mins').value='45'" style="padding: 3px 9px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #C7D2FE; background: #EEF2FF; color: #2440EB; cursor: pointer;">45m Lunch</button>
              <button type="button" onclick="document.getElementById('swal-break-mins').value='60'" style="padding: 3px 9px; font-size: 11px; font-weight: 700; border-radius: 6px; border: 1px solid #CBD5E1; background: #F8FAFC; cursor: pointer;">60m Max</button>
            </div>
            <span style="font-size: 11px; color: #64748B; display: block; margin-top: 3px;">Fixes forgot-to-end Lunch/Break (recalculates Total Working Hours automatically).</span>
          </div>

          ${activeBreakHtml}

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Punctuality Status Override:</label>
            <select id="swal-status" class="swal2-input" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
              <option value="auto" ${selAuto}>Auto-Calculate (On Time if <= 09:30 AM)</option>
              <option value="present" ${selPresent}>PRESENT (On Time)</option>
              <option value="late" ${selLate}>PRESENT (LATE)</option>
              <option value="half_day" ${selHalf}>HALF DAY</option>
            </select>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      showDenyButton: true,
      confirmButtonText: 'Save & Recalculate',
      denyButtonText: 'Reset & Delete Log',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#3452FF',
      denyButtonColor: '#DC2626',
      preConfirm: () => {
        const rawBreak = document.getElementById('swal-break-mins')?.value;
        const breakNum = rawBreak === '' || rawBreak === undefined ? 0 : Number(rawBreak);
        if (Number.isNaN(breakNum) || breakNum < 0) {
          Swal.showValidationMessage('Break / Lunch duration must be 0 or higher');
          return false;
        }
        return {
          checkInTime: document.getElementById('swal-checkin')?.value || '',
          checkOutTime: document.getElementById('swal-checkout')?.value || '',
          totalBreakMinutes: Math.round(breakNum),
          clearActiveBreak: Boolean(document.getElementById('swal-clear-active-break')?.checked),
          status: document.getElementById('swal-status')?.value || 'auto',
        };
      }
    });

    if (result.isConfirmed && result.value) {
      // Save & Recalculate
      const { checkInTime, checkOutTime, totalBreakMinutes, clearActiveBreak, status } = result.value;
      try {
        const empId = att.employee?._id || att.employee?.id || (typeof att.employee === 'string' ? att.employee : null);
        const dateToSend = getISTDateStr(att.date) || (typeof att.date === 'string' ? att.date : '');
        await attendanceAPI.editTime(att._id, {
          checkInTime,
          checkOutTime,
          totalBreakMinutes,
          clearActiveBreak,
          status,
          employeeId: empId,
          date: dateToSend,
        });
        Swal.fire({
          icon: 'success',
          title: 'Attendance Saved & Recalculated!',
          text: `Check-in: ${checkInTime}, Break: ${totalBreakMinutes}m. Working hours & status recalculated.`,
          timer: 1800,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
        refreshAllData();
        if (selectedEmployee) fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
      } catch (err) {
        console.error('Error saving attendance override:', err);
        const errorMsg = err.response?.data?.message || err.message || 'Failed to save attendance';
        Swal.fire('Error', errorMsg, 'error');
      }
    } else if (result.isDenied) {
      // Reset & Delete Log
      const confirmReset = await Swal.fire({
        title: 'Reset Attendance Log?',
        text: `This will delete the check-in log for ${empName} on ${dateStr}. They will be able to check in freshly.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Reset & Clear Log',
        confirmButtonColor: '#DC2626',
      });

      if (confirmReset.isConfirmed) {
        try {
          const empId = att.employee?._id || att.employee?.id || (typeof att.employee === 'string' ? att.employee : null);
          await attendanceAPI.resetRecord(att._id, { employeeId: empId, date: att.date });
          Swal.fire({
            icon: 'success',
            title: 'Log Reset Successfully',
            text: `Attendance log for ${empName} has been cleared.`,
            timer: 1600,
            showConfirmButton: false,
          });
          refreshAllData();
          if (selectedEmployee) fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
        } catch (err) {
          console.error('Error resetting attendance log:', err);
          const errorMsg = err.response?.data?.message || err.message || 'Failed to reset attendance log';
          Swal.fire('Error', errorMsg, 'error');
        }
      }
    }
  };

  const handleOpenManualAttendanceModal = async () => {
    const todayStr = getISTDateStr(new Date());
    const defaultEmpId = selectedEmployee?._id || selectedEmployee?.id || allUsers[0]?._id;

    const userOptionsHtml = allUsers
      .filter((u) => !['admin', 'super_admin', 'superadmin'].includes((u.role || '').toLowerCase()))
      .map(
        (u) =>
          `<option value="${u._id}" ${u._id === defaultEmpId ? 'selected' : ''}>${u.name} (${u.department || u.role})</option>`,
      )
      .join('');

    const result = await Swal.fire({
      title: 'Mark / Adjust Attendance',
      html: `
        <div style="text-align: left; font-size: 13px; color: #334155;">
          <p style="margin-bottom: 14px; color: #64748B;">Manually mark Present or Half Day for any employee on any date.</p>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Select Employee:</label>
            <select id="swal-manual-emp" class="swal2-input" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
              ${userOptionsHtml}
            </select>
          </div>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Date (YYYY-MM-DD):</label>
            <input type="date" id="swal-manual-date" class="swal2-input" value="${todayStr}" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px;">
            <div>
              <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Check-In Time:</label>
              <input id="swal-manual-checkin" class="swal2-input" value="09:30 AM" placeholder="09:30 AM" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
            </div>
            <div>
              <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Check-Out Time:</label>
              <input id="swal-manual-checkout" class="swal2-input" value="06:30 PM" placeholder="06:30 PM" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
            </div>
          </div>

          <div style="margin-bottom: 12px;">
            <label style="display: block; font-weight: 700; margin-bottom: 4px; color: #1E293B;">Status Override:</label>
            <select id="swal-manual-status" class="swal2-input" style="margin: 0; width: 100%; box-sizing: border-box; font-size: 13px; padding: 6px 10px; height: 38px;">
              <option value="present" selected>PRESENT (On Time)</option>
              <option value="late">PRESENT (LATE)</option>
              <option value="half_day">HALF DAY</option>
            </select>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Save Attendance',
      confirmButtonColor: '#3452FF',
      cancelButtonText: 'Cancel',
      preConfirm: () => {
        const empId = document.getElementById('swal-manual-emp')?.value;
        const date = document.getElementById('swal-manual-date')?.value;
        const checkInTime = document.getElementById('swal-manual-checkin')?.value || '09:30 AM';
        const checkOutTime = document.getElementById('swal-manual-checkout')?.value || '06:30 PM';
        const status = document.getElementById('swal-manual-status')?.value || 'present';

        if (!empId) {
          Swal.showValidationMessage('Please select an employee');
          return false;
        }
        if (!date) {
          Swal.showValidationMessage('Please select date');
          return false;
        }
        return { empId, date, checkInTime, checkOutTime, status };
      },
    });

    if (result.isConfirmed && result.value) {
      const { empId, date, checkInTime, checkOutTime, status } = result.value;
      try {
        const dummyId = `virtual_absent_${empId}_${new Date(date).getTime()}`;
        await attendanceAPI.editTime(dummyId, {
          employeeId: empId,
          date,
          checkInTime,
          checkOutTime,
          status,
        });

        Swal.fire({
          icon: 'success',
          title: 'Attendance Saved!',
          text: `Marked as ${status.toUpperCase()} for ${date}`,
          timer: 1600,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });

        refreshAllData();
        if (selectedEmployee) fetchEmployeeMonthLogs(selectedEmployee._id || selectedEmployee.id);
      } catch (err) {
        console.error('Error saving manual attendance:', err);
        Swal.fire('Error', err.response?.data?.message || err.message || 'Failed to save attendance', 'error');
      }
    }
  };

  const renderPaginationControls = (currentPage, totalPages, totalItems, onPageChange) => {
    if (totalItems <= 7) return null;

    const startItem = (currentPage - 1) * 7 + 1;
    const endItem = Math.min(currentPage * 7, totalItems);

    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 18px',
          background: 'var(--surface-card, #FFFFFF)',
          borderTop: '1px solid var(--border, #E2E8F0)',
          borderRadius: '0 0 12px 12px',
          marginTop: -1,
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ fontSize: 13, color: 'var(--text-secondary, #64748B)', fontWeight: 600 }}>
          Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of <strong>{totalItems}</strong> entries
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              opacity: currentPage === 1 ? 0.5 : 1,
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            }}
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <ChevronLeft size={14} /> Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              type="button"
              className={`btn btn-sm ${p === currentPage ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 700,
                minWidth: 32,
                background: p === currentPage ? '#3452FF' : '#FFFFFF',
                color: p === currentPage ? '#FFFFFF' : 'var(--text-main, #1E293B)',
                border: p === currentPage ? '1px solid #3452FF' : '1px solid var(--border, #CBD5E1)',
              }}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              opacity: currentPage === totalPages ? 0.5 : 1,
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            }}
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  const renderDepartmentBadge = (role, department) => {
    const dept = (department || role || '').toLowerCase();
    const r = (role || '').toLowerCase();

    if (dept.includes('dev') || r === 'development') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: '#E0F2FE',
          color: '#0284C7',
          border: '1px solid #BAE6FD',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          <Code size={12} /> Development
        </span>
      );
    }
    if (dept.includes('sales') || r === 'sales') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: '#EEF2FF',
          color: '#3452FF',
          border: '1px solid #C7D2FE',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          <Briefcase size={12} /> Sales
        </span>
      );
    }
    if (dept.includes('market') || r === 'digital_marketing') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: '#F3E8FF',
          color: '#7E22CE',
          border: '1px solid #E9D5FF',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          <Megaphone size={12} /> Marketing
        </span>
      );
    }
    if (dept.includes('manage') || r === 'management') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: '#FEF3C7',
          color: '#D97706',
          border: '1px solid #FDE68A',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          <UserCheck size={12} /> Management
        </span>
      );
    }
    if (dept.includes('hr') || r === 'hr') {
      return (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: '#FFE4E6',
          color: '#E11D48',
          border: '1px solid #FECDD3',
          borderRadius: 6,
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase'
        }}>
          <UserSquare2 size={12} /> HR
        </span>
      );
    }
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 8px',
        background: '#EEF2FF',
        color: '#3452FF',
        border: '1px solid #C7D2FE',
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 700,
        textTransform: 'uppercase'
      }}>
        <Crown size={12} /> {department || role || 'Admin'}
      </span>
    );
  };

  // Export to CSV for HR / Payroll
  const exportToCSV = () => {
    if (selectedEmployee) {
      const headers = ['Date', 'Day', 'Employee Name', 'Department / Role', 'Check In', 'Late Duration', 'Check Out', 'Working Hours', 'Overtime', 'Status'];
      const rows = employeeMonthLogs.map(a => [
        new Date(a.date).toLocaleDateString(),
        new Date(a.date).toLocaleDateString('en-US', { weekday: 'short' }),
        selectedEmployee.name,
        selectedEmployee.department || selectedEmployee.role,
        a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
        a.lateDuration || 'On Time',
        a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'In Progress',
        a.workingHours ? `${a.workingHours} hrs` : '-',
        a.overtime || '-',
        a.status === 'late' ? 'PRESENT (LATE)' : (a.status?.toUpperCase() || 'PRESENT')
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(i => `"${i}"`).join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `${selectedEmployee.name.replace(/\s+/g, '_')}_Attendance_${MONTH_NAMES[selectedMonth - 1]}_${selectedYear}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (viewMode === 'daily') {
      const headers = ['Date', 'Employee Name', 'Department / Role', 'Email', 'Check In', 'Late Duration', 'Check Out', 'Working Hours', 'Overtime', 'Status'];
      const rows = attendances.map(a => [
        new Date(a.date).toLocaleDateString(),
        a.employee?.name || user?.name,
        a.employee?.department || a.employee?.role || user?.department || 'Staff',
        a.employee?.email || user?.email,
        a.checkIn ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
        a.lateDuration || 'On Time',
        a.checkOut ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'In Progress',
        a.workingHours ? `${a.workingHours} hrs` : '-',
        a.overtime || '-',
        a.status === 'late' ? 'PRESENT (LATE)' : (a.status?.toUpperCase() || 'PRESENT')
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(i => `"${i}"`).join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `HiveRift_Attendance_${selectedDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const headers = ['Employee Name', 'Department / Role', 'Email', 'Month', 'Total Days Present', 'Days On Time', 'Days Late', 'Total Working Hours', 'Avg Daily Hours'];
      const rows = monthlyReport.map(m => [
        m.name,
        m.department || m.role || 'Staff',
        m.email,
        `${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`,
        m.totalDays,
        m.presentDays,
        m.lateDays,
        `${m.totalWorkingHours} hrs`,
        `${m.avgWorkingHours} hrs`
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(i => `"${i}"`).join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `HiveRift_Monthly_Attendance_${MONTH_NAMES[selectedMonth - 1]}_${selectedYear}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const filteredAttendances = attendances.filter(a => {
    const roleOrDept = (a.employee?.department || a.employee?.role || '').toLowerCase();
    if (deptFilter !== 'all') {
      if (!roleOrDept.includes(deptFilter.toLowerCase())) return false;
    }
    if (search) {
      const s = search.toLowerCase();
      const nameMatch = a.employee?.name?.toLowerCase().includes(s);
      const emailMatch = a.employee?.email?.toLowerCase().includes(s);
      return nameMatch || emailMatch;
    }
    return true;
  });

  const filteredMonthlyReport = monthlyReport.filter(m => {
    const roleOrDept = (m.department || m.role || '').toLowerCase();
    if (deptFilter !== 'all') {
      if (!roleOrDept.includes(deptFilter.toLowerCase())) return false;
    }
    if (search) {
      const s = search.toLowerCase();
      const nameMatch = m.name?.toLowerCase().includes(s);
      const emailMatch = m.email?.toLowerCase().includes(s);
      return nameMatch || emailMatch;
    }
    return true;
  });

  // Calculate Single Employee Full Month Statistics
  const empTotalDays = employeeMonthLogs.length;
  const empOnTimeDays = employeeMonthLogs.filter(l => l.status === 'present').length;
  const empLateDays = employeeMonthLogs.filter(l => l.status === 'late').length;
  const empTotalHours = employeeMonthLogs.reduce((acc, l) => acc + (l.workingHours || 0), 0);
  const empAvgHours = empTotalDays > 0 ? (empTotalHours / empTotalDays).toFixed(1) : 0;
  const empPunctuality = empTotalDays > 0 ? Math.round((empOnTimeDays / empTotalDays) * 100) : 100;

  // Filter user list by selected department
  const filteredUsersForDropdown = allUsers.filter(u => {
    if (deptFilter === 'all') return true;
    const dept = (u.department || u.role || '').toLowerCase();
    return dept.includes(deptFilter.toLowerCase());
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', minHeight: '100%', minWidth: 0, boxSizing: 'border-box', paddingBottom: 40 }}>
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
              {isManagementOrHR
                ? selectedEmployee
                  ? `Monthly Timesheet: ${selectedEmployee.name}`
                  : 'Master Attendance Register'
                : 'My Attendance & Timings'}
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
              SHIFT 9:30 AM – 6:30 PM IST
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            {isManagementOrHR
              ? selectedEmployee
                ? `Detailed daily logs and full month calculation for ${selectedEmployee.name} (${MONTH_NAMES[selectedMonth - 1]} ${selectedYear})`
                : 'Company-wide shift attendance (09:30 AM - 06:30 PM), department filters, and monthly timesheets'
              : 'Track your daily check-in, check-out, office punctuality (09:30 AM shift), and working hours'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {selectedEmployee && (
            <button
              className="btn btn-sm"
              onClick={() => setSelectedEmployee(null)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 700,
                background: 'rgba(255,255,255,0.16)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 10,
                padding: '8px 14px',
              }}
            >
              <ArrowLeft size={14} /> Back to All Staff
            </button>
          )}
          {isManagementOrHR && (
            <>
              {isSuperAdminOnly && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={handleOpenManualAttendanceModal}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 700,
                    background: '#FFFFFF',
                    color: '#1D35C7',
                    border: 'none',
                    borderRadius: 10,
                    padding: '9px 15px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  }}
                  title="Manually Mark Attendance for Any Employee"
                >
                  <Plus size={14} /> Mark / Fix Attendance
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setShowHolidayModal(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  background: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.25)',
                  borderRadius: 10,
                  padding: '8px 14px',
                }}
                title="Manage Company & Staff Holidays"
              >
                <Sparkles size={14} /> Company Holidays
              </button>
              <button
                className="btn btn-sm"
                onClick={exportToCSV}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 600,
                  background: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(255,255,255,0.25)',
                  borderRadius: 10,
                  padding: '8px 14px',
                }}
              >
                <Download size={14} /> Export CSV Report
              </button>
            </>
          )}
        </div>
      </div>

      {/* Top KPI Cards for HR / Super Admin (When not drilled into single employee) */}
      {isManagementOrHR && !selectedEmployee && (
        <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, flexShrink: 0 }}>
          <div className="kpi-card" style={{ borderTop: '3px solid #3452FF', borderRadius: 12, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)' }}>
            <div className="kpi-icon" style={{ background: '#EEF2FF', color: '#3452FF' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="kpi-value" style={{ color: '#2440EB' }}>{getStatusCount('present')}</div>
              <div className="kpi-label">On Time Today</div>
              <div className="kpi-growth positive">Checked in before 09:30 AM</div>
            </div>
          </div>

          <div className="kpi-card" style={{ borderTop: '3px solid #F59E0B', borderRadius: 12, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)' }}>
            <div className="kpi-icon" style={{ background: '#FFFBEB', color: '#D97706' }}>
              <Clock size={20} />
            </div>
            <div>
              <div className="kpi-value" style={{ color: '#D97706' }}>{getStatusCount('late')}</div>
              <div className="kpi-label">Late Checked In</div>
              <div className="kpi-growth negative">After 09:30 AM Shift Cutoff</div>
            </div>
          </div>

          <div className="kpi-card" style={{ borderTop: `3px solid ${(todaySummary?.pending || 0) > 0 ? '#D97706' : '#EF4444'}`, borderRadius: 12, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)' }}>
            <div
              className="kpi-icon"
              style={
                (todaySummary?.pending || 0) > 0
                  ? { background: '#FFFBEB', color: '#D97706' }
                  : { background: '#FEF2F2', color: '#DC2626' }
              }
            >
              {(todaySummary?.pending || 0) > 0 ? <Clock size={20} /> : <ShieldAlert size={20} />}
            </div>
            <div>
              <div
                className="kpi-value"
                style={{ color: (todaySummary?.pending || 0) > 0 ? '#D97706' : '#B91C1C' }}
              >
                {(todaySummary?.pending || 0) > 0 ? getStatusCount('pending') : getStatusCount('absent')}
              </div>
              <div className="kpi-label">
                {(todaySummary?.pending || 0) > 0 ? 'Check-In Pending' : 'Absent Today'}
              </div>
              <div className="kpi-growth negative">
                {(todaySummary?.pending || 0) > 0 ? 'Shift ends at 06:30 PM IST' : 'No check-in by 06:30 PM IST'}
              </div>
            </div>
          </div>

          <div className="kpi-card" style={{ borderTop: '3px solid #2563EB', borderRadius: 12, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)' }}>
            <div className="kpi-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              <Users size={20} />
            </div>
            <div>
              <div className="kpi-value" style={{ color: '#1E40AF' }}>{getStatusCount('total')}</div>
              <div className="kpi-label">Total Active Staff</div>
              <div className="kpi-growth positive">Date: {new Date(selectedDate).toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      )}

      {/* Personal Status Card for Regular Staff */}
      {!isManagementOrHR && (
        <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #1D35C7 0%, #3452FF 100%)', color: '#ffffff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 13, opacity: 0.85, textTransform: 'uppercase', letterSpacing: 0.5 }}>Employee Profile:</span>
                {renderDepartmentBadge(user?.role, user?.department)}
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                {myTodayAttendance ? (
                  myTodayAttendance.status === 'present' ? 'Present (On Time)' : 'Late Checked In'
                ) : 'Not Checked In Today'}
              </div>
              <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                Office Shift: <strong>09:30 AM - 06:30 PM</strong>
                {myTodayAttendance?.checkIn && ` • Check In: ${new Date(myTodayAttendance.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                {myTodayAttendance?.lateDuration && myTodayAttendance.lateDuration !== 'On Time' && ` (${myTodayAttendance.lateDuration} late)`}
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '10px 18px', borderRadius: 10, textAlign: 'right' }}>
              <div style={{ fontSize: 12, opacity: 0.85 }}>Working Hours Today</div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>
                {myTodayAttendance?.workingHours
                  ? `${myTodayAttendance.workingHours} hrs`
                  : myTodayAttendance?.checkIn
                  ? formatLiveHours(liveWorkingSeconds)
                  : '0.0 hrs'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DEPARTMENT QUICK FILTER TABS (Interactive for HR & Super Admin) */}
      {isManagementOrHR && (
        <div style={{ marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
          <div className="status-tabs">
            {DEPARTMENTS.map(d => {
              const DeptIcon = d.Icon;
              return (
                <button
                  key={d.id}
                  className={`status-tab ${deptFilter === d.id ? 'active' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                  onClick={() => {
                    setDeptFilter(d.id);
                    if (selectedEmployee) {
                      // check if selected employee matches new department
                      const empDept = (selectedEmployee.department || selectedEmployee.role || '').toLowerCase();
                      if (d.id !== 'all' && !empDept.includes(d.id.toLowerCase())) {
                        setSelectedEmployee(null);
                      }
                    }
                  }}
                >
                  <DeptIcon size={14} />
                  <span>{d.label.toUpperCase()}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Employee Drilldown Detailed Summary Card (When an individual employee is selected) */}
      {selectedEmployee && (
        <div className="card" style={{ marginBottom: 24, border: '1px solid #3452FF', background: '#F9FCFA' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, borderBottom: '1px solid #E2E8F0', paddingBottom: 16, marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: 'var(--text-heading)' }}>
                  {selectedEmployee.name}
                </h2>
                {renderDepartmentBadge(selectedEmployee.role, selectedEmployee.department)}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Mail size={13} /> {selectedEmployee.email} • Shift: <strong>09:30 AM - 06:30 PM</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>Month:</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handlePrevMonth}
                title="Previous Month"
                style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
              >
                <ChevronLeft size={14} />
              </button>
              <select
                className="form-select"
                style={{ padding: '5px 10px', fontSize: 13, width: 'auto', fontWeight: 700 }}
                value={selectedMonth}
                onChange={e => setSelectedMonth(Number(e.target.value))}
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={idx + 1} value={idx + 1}>{m}</option>
                ))}
              </select>
              <select
                className="form-select"
                style={{ padding: '5px 10px', fontSize: 13, width: 'auto', fontWeight: 700 }}
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
              >
                {AVAILABLE_YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleNextMonth}
                title="Next Month"
                style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
              >
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleCurrentMonth}
                title="Jump to Current Month"
                style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}
              >
                This Month
              </button>
            </div>
          </div>

          {/* Employee Monthly Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Present</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#3452FF', marginTop: 4 }}>{empTotalDays} Days</div>
            </div>

            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>On Time</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#3452FF', marginTop: 4 }}>{empOnTimeDays} Days</div>
            </div>

            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Late Days</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: empLateDays > 0 ? '#DC2626' : '#64748b', marginTop: 4 }}>
                {empLateDays} Days
              </div>
            </div>

            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Total Hours</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#1E40AF', marginTop: 4 }}>{empTotalHours.toFixed(1)} hrs</div>
            </div>

            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Avg Daily</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#D97706', marginTop: 4 }}>{empAvgHours} hrs/day</div>
            </div>

            <div style={{ background: '#ffffff', padding: '12px 14px', borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>Punctuality</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: empPunctuality >= 80 ? '#3452FF' : '#F59E0B', marginTop: 4 }}>
                {empPunctuality}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Control Bar: View Switcher, Employee Selector, Date/Month Picker, Search */}
      {!selectedEmployee && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          {/* Daily vs Monthly Mode Buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn btn-sm ${viewMode === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => setViewMode('daily')}
            >
              <Calendar size={14} /> Day-wise Register (Daily)
            </button>
            <button
              className={`btn btn-sm ${viewMode === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => setViewMode('monthly')}
            >
              <BarChart3 size={14} /> Month-wise Summary (Monthly)
            </button>
          </div>

          {/* Filter Controls Bar */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Employee Selector for Direct Monthly Drilldown */}
            {isManagementOrHR && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Employee:</span>
                <select
                  className="form-select"
                  style={{ padding: '5px 10px', fontSize: 13, width: 'auto', fontWeight: 600 }}
                  value={selectedEmployee ? (selectedEmployee._id || selectedEmployee.id) : ''}
                  onChange={e => {
                    const found = allUsers.find(u => (u._id || u.id) === e.target.value);
                    if (found) handleSelectEmployeeDrilldown(found);
                  }}
                >
                  <option value="">-- View Specific Staff Month --</option>
                  {filteredUsersForDropdown.map(u => (
                    <option key={u._id || u.id} value={u._id || u.id}>
                      {u.name} ({u.department || u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {viewMode === 'daily' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Select Date:</span>
                <input
                  type="date"
                  className="form-input"
                  style={{ padding: '5px 10px', fontSize: 13, width: 'auto' }}
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedDate(getISTDateStr(new Date()))}
                >
                  Today
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Select Month:</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handlePrevMonth}
                  title="Previous Month"
                  style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
                >
                  <ChevronLeft size={14} />
                </button>
                <select
                  className="form-select"
                  style={{ padding: '5px 10px', fontSize: 13, width: 'auto', fontWeight: 600 }}
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(Number(e.target.value))}
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={idx + 1} value={idx + 1}>{m}</option>
                  ))}
                </select>
                <select
                  className="form-select"
                  style={{ padding: '5px 10px', fontSize: 13, width: 'auto', fontWeight: 600 }}
                  value={selectedYear}
                  onChange={e => setSelectedYear(Number(e.target.value))}
                >
                  {AVAILABLE_YEARS.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleNextMonth}
                  title="Next Month"
                  style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCurrentMonth}
                  title="Jump to Current Month"
                  style={{ padding: '4px 10px', fontSize: 12, fontWeight: 700 }}
                >
                  This Month
                </button>
              </div>
            )}

            {isManagementOrHR && (
              <div className="search-box" style={{ width: 160 }}>
                <Search size={14} />
                <input
                  className="search-input"
                  placeholder="Search staff..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Table Wrapper */}
      <div className="table-wrapper" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'visible', border: '1px solid var(--border)', borderRadius: 12, background: '#FFFFFF' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div className="loading-spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : selectedEmployee ? (
          /* ================= SINGLE EMPLOYEE DETAILED MONTH TABLE ================= */
          detailedMonthList.length === 0 ? (
            <div className="empty-state">
              <CalendarCheck />
              <h3>No Attendance Logs for {selectedEmployee.name} in {MONTH_NAMES[selectedMonth - 1]} {selectedYear}</h3>
              <p>No check-in activity recorded during this selected month.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
                <table className="table">
                  <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                    <tr>
                      <th>Date & Day</th>
                      <th>Shift Timing</th>
                      <th>Check In Time</th>
                      <th>Punctuality Calculation</th>
                      <th>Breaks Taken</th>
                      <th>Check Out Time</th>
                      <th>Total Working Hours</th>
                      <th>Overtime</th>
                      <th>Status</th>
                      {isSuperAdminOnly && <th>Reset / Fix</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {detailedMonthList
                      .slice((empMonthPage - 1) * ITEMS_PER_PAGE, empMonthPage * ITEMS_PER_PAGE)
                      .map((a) => {
                      const checkInFormatted = a.checkIn
                        ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '-';
                      const checkOutFormatted = a.checkOut
                        ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : (a.checkIn ? 'In Progress' : '-');

                      const dayName = a._dayName || (a.date ? new Date(a.date).toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' }) : '');
                      const punctuality = calcPunctuality(a);

                      return (
                        <tr key={a._id}>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                              {a._dateStr || (a.date ? new Date(a.date).toLocaleDateString('en-US', { timeZone: 'Asia/Kolkata' }) : '')}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 600 }}>
                              {dayName}
                            </div>
                          </td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>09:30 AM - 06:30 PM</td>
                          <td style={{ fontWeight: 700, color: punctuality.color }}>
                            {checkInFormatted}
                          </td>
                          <td>
                            {a.status === 'weekly_off' ? (
                              <span style={{ color: '#0284C7', fontWeight: 700, fontSize: 12 }}>Weekly Off</span>
                            ) : a.status === 'holiday' ? (
                              <span style={{ color: '#7E22CE', fontWeight: 700, fontSize: 12 }}>{a.notes || 'Company Holiday'}</span>
                            ) : a.checkIn ? (
                              punctuality.isLate ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#FFF7ED',
                                  color: '#C2410C',
                                  border: '1px solid #FFEDD5',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  <Clock size={11} /> {punctuality.label}
                                </span>
                              ) : punctuality.isHalfDay ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#FFF7ED',
                                  color: '#C2410C',
                                  border: '1px solid #FFEDD5',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  {punctuality.label}
                                </span>
                              ) : (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#EEF2FF',
                                  color: '#3452FF',
                                  border: '1px solid #C7D2FE',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  On Time
                                </span>
                              )
                            ) : a.status === 'absent' ? (
                              <span style={{ color: '#DC2626', fontWeight: 700, fontSize: 12 }}>No Check-In (Absent)</span>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-</span>
                            )}
                          </td>
                          <td>
                            {a.activeBreak ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, background: '#FFFBEB', color: '#B45309', border: '1px solid #FCD34D', fontWeight: 700, fontSize: 11 }}>
                                <Coffee size={11} /> {a.activeBreak.type} (Live)
                              </span>
                            ) : a.totalBreakMinutes > 0 ? (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '3px 8px',
                                borderRadius: 6,
                                background: a.totalBreakMinutes > 60 ? '#FEF2F2' : '#F8FAFC',
                                color: a.totalBreakMinutes > 60 ? '#DC2626' : 'var(--text-secondary)',
                                border: `1px solid ${a.totalBreakMinutes > 60 ? '#FCA5A5' : 'var(--border)'}`,
                                fontWeight: 700,
                                fontSize: 11
                              }}>
                                <Coffee size={11} /> {a.totalBreakMinutes}m {a.totalBreakMinutes > 60 && <AlertTriangle size={11} color="#DC2626" />}
                              </span>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>0m</span>
                            )}
                          </td>
                          <td style={{ fontWeight: 600 }}>{checkOutFormatted}</td>
                          <td>
                            <span style={{ fontWeight: 700, color: a.workingHours >= 8 ? '#3452FF' : 'var(--text-heading)' }}>
                              {a.checkOut ? formatWorkingHours(a.workingHours) : (a.workingHours ? formatWorkingHours(a.workingHours) : (a.currentLiveHours ? `${formatWorkingHours(a.currentLiveHours)} (Live)` : 'In Progress'))}
                            </span>
                          </td>
                          <td>
                            {(() => {
                              const isSuperAdmin = user?.role === 'admin';

                              if (a.overtime) {
                                return (
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      padding: '3px 8px',
                                      background: '#EFF6FF',
                                      color: '#1D4ED8',
                                      border: '1px solid #BFDBFE',
                                      borderRadius: 6,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                    }}
                                    title="Click to edit overtime"
                                    onClick={() => handleEditOvertime(a)}
                                  >
                                    <Zap size={11} /> {a.overtime}
                                  </span>
                                );
                              }

                              if (isManagementOrHR || (a.employee?._id || a.employee) === user?._id) {
                                return (
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: '2px 6px', fontSize: 10, fontWeight: 600, borderStyle: 'dashed' }}
                                    onClick={() => handleEditOvertime(a)}
                                    title="Add overtime worked after 6:30 PM"
                                  >
                                    + Add Overtime
                                  </button>
                                );
                              }

                              return <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-</span>;
                            })()}
                          </td>
                          <td>
                            {a.status === 'weekly_off' ? (
                              <span className="badge" style={{ background: '#E0F2FE', color: '#0284C7', border: '1px solid #BAE6FD', fontWeight: 700 }}>WEEKLY OFF</span>
                            ) : a.status === 'holiday' ? (
                              <span className="badge" style={{ background: '#FAF5FF', color: '#7E22CE', border: '1px solid #E9D5FF', fontWeight: 700 }}>COMPANY HOLIDAY</span>
                            ) : a.status === 'absent' ? (
                              <span className="badge badge-absent" style={{ background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECDD3', fontWeight: 700 }}>ABSENT</span>
                            ) : (
                              <span className={`badge ${punctuality.badgeClass}`}>
                                {punctuality.status}
                              </span>
                            )}
                          </td>
                          {isSuperAdminOnly && (
                            <td>
                              <button
                                className="btn btn-warning btn-sm"
                                style={{ padding: '2px 6px', fontSize: 10, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5' }}
                                onClick={() => handleResetOrEditAttendance(a)}
                                title="Reset attendance log or fix check-in time"
                              >
                                <RotateCcw size={10} /> Reset / Fix
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {renderPaginationControls(empMonthPage, Math.ceil(detailedMonthList.length / ITEMS_PER_PAGE) || 1, detailedMonthList.length, setEmpMonthPage)}
            </>
          )
        ) : viewMode === 'daily' ? (
          /* ================= COMPANY DAY-WISE TABLE ================= */
          filteredAttendances.length === 0 ? (
            <div className="empty-state">
              <CalendarCheck />
              <h3>No Attendance Records for {new Date(selectedDate).toLocaleDateString()}</h3>
              <p>No check-in logs found for the selected department filter.</p>
            </div>
          ) : (
            <>
              <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
                <table className="table">
                  <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                    <tr>
                      <th>Date</th>
                      {isManagementOrHR && <th>Employee Details</th>}
                      <th>Department / Role</th>
                      <th>Shift Timing</th>
                      <th>Check In Time</th>
                      <th>Late Duration</th>
                      <th>Breaks Taken</th>
                      <th>Check Out Time</th>
                      <th>Total Working Hours</th>
                      <th>Overtime</th>
                      <th>Punctuality Status</th>
                      {isManagementOrHR && <th>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttendances
                      .slice((dailyPage - 1) * ITEMS_PER_PAGE, dailyPage * ITEMS_PER_PAGE)
                      .map(a => {
                      const checkInFormatted = a.checkIn
                        ? new Date(a.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : '-';
                      const checkOutFormatted = a.checkOut
                        ? new Date(a.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : (a.checkIn ? 'In Progress' : '-');

                      const empRole = a.employee?.role || user?.role;
                      const empDept = a.employee?.department || user?.department;
                      const punctuality = calcPunctuality(a);

                      return (
                        <tr key={a._id}>
                          <td style={{ fontWeight: 600 }}>{new Date(a.date).toLocaleDateString()}</td>
                          {isManagementOrHR && (
                            <td>
                              <div
                                style={{ fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
                                title="Click to view full month timesheet"
                                onClick={() => a.employee && handleSelectEmployeeDrilldown(a.employee)}
                              >
                                {a.employee?.name || 'N/A'}
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                {a.employee?.email}
                              </div>
                            </td>
                          )}
                          <td>
                            {renderDepartmentBadge(empRole, empDept)}
                          </td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>09:30 AM - 06:30 PM</td>
                          <td style={{ fontWeight: 700, color: punctuality.color }}>
                            {checkInFormatted}
                          </td>
                          <td>
                            {a.checkIn ? (
                              punctuality.isLate ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#FFF7ED',
                                  color: '#C2410C',
                                  border: '1px solid #FFEDD5',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  <Clock size={11} /> {punctuality.label}
                                </span>
                              ) : punctuality.isHalfDay ? (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#FFF7ED',
                                  color: '#C2410C',
                                  border: '1px solid #FFEDD5',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  {punctuality.label}
                                </span>
                              ) : (
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '3px 8px',
                                  background: '#EEF2FF',
                                  color: '#3452FF',
                                  border: '1px solid #C7D2FE',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                }}>
                                  On Time
                                </span>
                              )
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-</span>
                            )}
                          </td>
                          <td>
                            {a.activeBreak ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, background: '#FFFBEB', color: '#B45309', border: '1px solid #FCD34D', fontWeight: 700, fontSize: 11 }}>
                                <Coffee size={11} /> {a.activeBreak.type} (Live)
                              </span>
                            ) : a.totalBreakMinutes > 0 ? (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '3px 8px',
                                borderRadius: 6,
                                background: a.totalBreakMinutes > 60 ? '#FEF2F2' : '#F8FAFC',
                                color: a.totalBreakMinutes > 60 ? '#DC2626' : 'var(--text-secondary)',
                                border: `1px solid ${a.totalBreakMinutes > 60 ? '#FCA5A5' : 'var(--border)'}`,
                                fontWeight: 700,
                                fontSize: 11
                              }}>
                                <Coffee size={11} /> {a.totalBreakMinutes}m {a.totalBreakMinutes > 60 && <AlertTriangle size={11} color="#DC2626" />}
                              </span>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>0m</span>
                            )}
                          </td>
                          <td style={{ fontWeight: 600 }}>{checkOutFormatted}</td>
                          <td>
                            <span style={{ fontWeight: 700, color: a.workingHours >= 8 ? '#3452FF' : 'var(--text-heading)' }}>
                              {a.checkOut ? formatWorkingHours(a.workingHours) : (a.workingHours ? formatWorkingHours(a.workingHours) : (a.checkIn ? (a.currentLiveHours ? `${formatWorkingHours(a.currentLiveHours)} (Live)` : 'In Progress') : '0 hrs'))}
                            </span>
                          </td>
                          <td>
                            {(() => {
                              const isSuperAdmin = user?.role === 'admin';

                              if (a.overtime) {
                                return (
                                  <span
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      padding: '3px 8px',
                                      background: '#EFF6FF',
                                      color: '#1D4ED8',
                                      border: '1px solid #BFDBFE',
                                      borderRadius: 6,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                    }}
                                    title="Click to edit overtime"
                                    onClick={() => handleEditOvertime(a)}
                                  >
                                    <Zap size={11} /> {a.overtime}
                                  </span>
                                );
                              }

                              if (!isSuperAdmin) {
                                return (
                                  <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    style={{ padding: '2px 6px', fontSize: 10, fontWeight: 600, borderStyle: 'dashed' }}
                                    onClick={() => handleEditOvertime(a)}
                                    title="Add overtime worked after 6:30 PM"
                                  >
                                    + Add Overtime
                                  </button>
                                );
                              }

                              return <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>-</span>;
                            })()}
                          </td>
                          <td>
                            <span className={`badge ${punctuality.badgeClass}`}>
                              {punctuality.status}
                            </span>
                          </td>
                          {isManagementOrHR && (
                            <td>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                {isSuperAdminOnly && (
                                  <button
                                    className="btn btn-warning btn-sm"
                                    style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5' }}
                                    onClick={() => handleResetOrEditAttendance(a)}
                                    title="Reset attendance log or fix check-in time"
                                  >
                                    <RotateCcw size={11} /> Reset / Fix
                                  </button>
                                )}
                                <button
                                  className="btn btn-secondary btn-sm"
                                  style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                  onClick={() => a.employee && handleSelectEmployeeDrilldown(a.employee)}
                                >
                                  <Calendar size={11} /> Month Log
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {renderPaginationControls(dailyPage, Math.ceil(filteredAttendances.length / ITEMS_PER_PAGE) || 1, filteredAttendances.length, setDailyPage)}
            </>
          )
        ) : (
          /* ================= COMPANY MONTH-WISE SUMMARY TABLE ================= */
          isManagementOrHR ? (
            filteredMonthlyReport.length === 0 ? (
              <div className="empty-state">
                <CalendarCheck />
                <h3>No Monthly Attendance Data for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}</h3>
                <p>No employee activity recorded during this billing month.</p>
              </div>
            ) : (
              <>
                <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
                  <table className="table">
                    <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                      <tr>
                        <th>Employee Name</th>
                        <th>Department / Role</th>
                        <th>Month</th>
                        <th>Total Days Present</th>
                        <th>On-Time Days</th>
                        <th>Late Days</th>
                        <th>Absent Days</th>
                        <th>Total Hours Logged</th>
                        <th>Avg Daily Hours</th>
                        <th>Punctuality Rate</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMonthlyReport
                        .slice((monthlyReportPage - 1) * ITEMS_PER_PAGE, monthlyReportPage * ITEMS_PER_PAGE)
                        .map((m) => {
                        const punctualityPercent = m.totalDays > 0 ? Math.round((m.presentDays / m.totalDays) * 100) : 100;

                        return (
                          <tr key={m.employeeId}>
                            <td>
                              <div
                                style={{ fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
                                title="Click to view full month timesheet"
                                onClick={() => handleSelectEmployeeDrilldown({ _id: m.employeeId, name: m.name, email: m.email, department: m.department, role: m.role })}
                              >
                                {m.name}
                              </div>
                              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.email}</div>
                            </td>
                            <td>
                              {renderDepartmentBadge(m.role, m.department)}
                            </td>
                            <td style={{ fontWeight: 600 }}>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</td>
                            <td style={{ fontWeight: 700, fontSize: 14, color: 'var(--primary)' }}>
                              {m.totalDays} Days
                            </td>
                            <td style={{ color: '#3452FF', fontWeight: 700 }}>{m.presentDays} Days</td>
                            <td style={{ color: m.lateDays > 0 ? '#EF4444' : 'var(--text-muted)', fontWeight: 700 }}>
                              {m.lateDays} Days
                            </td>
                            <td style={{ color: m.absentDays > 0 ? '#DC2626' : 'var(--text-muted)', fontWeight: 700 }}>
                              {m.absentDays || 0} Days
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{m.totalWorkingHours} hrs</td>
                            <td style={{ fontWeight: 600 }}>{m.avgWorkingHours} hrs/day</td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <div className="progress-bar-wrap" style={{ width: 60, height: 6 }}>
                                  <div
                                    className="progress-bar-fill"
                                    style={{
                                      width: `${punctualityPercent}%`,
                                      background: punctualityPercent >= 80 ? '#3452FF' : '#F59E0B'
                                    }}
                                  />
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 700 }}>{punctualityPercent}%</span>
                              </div>
                            </td>
                            <td>
                              <button
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                onClick={() => handleSelectEmployeeDrilldown({ _id: m.employeeId, name: m.name, email: m.email, department: m.department, role: m.role })}
                              >
                                <Eye size={11} /> View Details
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {renderPaginationControls(monthlyReportPage, Math.ceil(filteredMonthlyReport.length / ITEMS_PER_PAGE) || 1, filteredMonthlyReport.length, setMonthlyReportPage)}
              </>
            )
          ) : (
            /* ================= REGULAR STAFF FULL-MONTH CALENDAR & REGISTER ================= */
            (() => {
              const monthData = generateFullMonthCalendar(attendances);
              const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 20px', background: '#FFFFFF', width: '100%', boxSizing: 'border-box' }}>
                  {/* Top Stats Overview Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Days</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>{monthData.totalDays} Days</div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</div>
                    </div>

                    <div style={{ background: '#F5F7FF', border: '1px solid #C7D2FE', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#1D35C7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Present Days</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#2440EB', marginTop: 2 }}>{monthData.presentCount} Days</div>
                      <div style={{ fontSize: 11, color: '#3452FF' }}>Total {monthData.totalWorkingHours} hrs</div>
                    </div>

                    <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Late Days</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#B45309', marginTop: 2 }}>{monthData.lateCount} Days</div>
                      <div style={{ fontSize: 11, color: '#D97706' }}>After 09:30 AM</div>
                    </div>

                    <div style={{ background: '#FFF1F2', border: '1px solid #FECDD3', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#9F1239', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Absent / Not Marked</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#BE123C', marginTop: 2 }}>{monthData.absentCount} Days</div>
                      <div style={{ fontSize: 11, color: '#E11D48' }}>Missed Check-In</div>
                    </div>

                    <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#075985', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Weekly Offs</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#0284C7', marginTop: 2 }}>{monthData.offCount} Days</div>
                      <div style={{ fontSize: 11, color: '#0284C7' }}>Sunday Holidays</div>
                    </div>

                    <div style={{ background: '#FAF5FF', border: '1px solid #E9D5FF', borderRadius: 10, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#7E22CE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Company Holidays</div>
                      <div style={{ fontSize: 20, fontWeight: 800, color: '#6B21A8', marginTop: 2 }}>{monthData.holidayCount || 0} Days</div>
                      <div style={{ fontSize: 11, color: '#9333EA' }}>Festival / Declared</div>
                    </div>
                  </div>

                  {/* View Mode Toggle Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: 10, flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handlePrevMonth}
                        title="Previous Month"
                        style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-heading)' }}>
                        {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleNextMonth}
                        title="Next Month"
                        style={{ padding: '4px 8px', display: 'inline-flex', alignItems: 'center' }}
                      >
                        <ChevronRight size={16} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleCurrentMonth}
                        style={{ padding: '3px 8px', fontSize: 11, fontWeight: 700 }}
                      >
                        Today / Current
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: 6, background: '#F1F5F9', padding: '3px', borderRadius: 8 }}>
                      <button
                        type="button"
                        onClick={() => setCalendarSubView('calendar')}
                        style={{
                          border: 'none',
                          padding: '5px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          background: calendarSubView === 'calendar' ? '#3452FF' : 'transparent',
                          color: calendarSubView === 'calendar' ? '#FFFFFF' : '#475569',
                          boxShadow: calendarSubView === 'calendar' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Calendar size={13} /> Calendar View
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalendarSubView('table')}
                        style={{
                          border: 'none',
                          padding: '5px 12px',
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          background: calendarSubView === 'table' ? '#3452FF' : 'transparent',
                          color: calendarSubView === 'table' ? '#FFFFFF' : '#475569',
                          boxShadow: calendarSubView === 'table' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <CheckCircle2 size={13} /> Full Date Register (Table)
                      </button>
                    </div>
                  </div>

                  {/* CALENDAR VIEW GRID */}
                  {calendarSubView === 'calendar' ? (
                    <div
                      ref={calendarScrollRef}
                      className="custom-calendar-scroller"
                      style={{
                        border: '1px solid #CBD5E1',
                        borderRadius: 12,
                        maxHeight: '620px',
                        overflowY: 'auto',
                        overflowX: 'auto',
                        background: '#FFFFFF',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#3452FF #F1F5F9',
                      }}
                    >
                      {/* Day of Week Headers - Sticky */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(7, minmax(115px, 1fr))',
                          minWidth: '805px',
                          background: '#F1F5F9',
                          borderBottom: '2px solid #CBD5E1',
                          position: 'sticky',
                          top: 0,
                          zIndex: 20,
                        }}
                      >
                        {weekDays.map((wd, i) => (
                          <div
                            key={wd}
                            style={{
                              padding: '12px 6px',
                              textAlign: 'center',
                              fontWeight: 800,
                              fontSize: 12,
                              color: i === 0 ? '#DC2626' : '#334155',
                              letterSpacing: '0.06em',
                              background: '#F1F5F9',
                            }}
                          >
                            {wd}
                          </div>
                        ))}
                      </div>

                      {/* Day Cells Grid */}
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(7, minmax(115px, 1fr))',
                          background: '#E2E8F0',
                          gap: '1px',
                          minWidth: '805px',
                        }}
                      >
                        {/* Empty preceding slots */}
                        {monthData.emptySlots.map((_, i) => (
                          <div key={`empty-${i}`} style={{ background: '#F8FAFC', minHeight: 110, opacity: 0.5 }} />
                        ))}

                        {/* Month Days */}
                        {monthData.days.map((item) => {
                          const isPresent = item.status === 'PRESENT';
                          const isLate = item.status === 'LATE';
                          const isHalfDay = item.status === 'HALF_DAY';
                          const isHoliday = item.status === 'HOLIDAY';
                          const isAbsent = item.status === 'ABSENT';
                          const isOff = item.status === 'WEEKLY_OFF';
                          const isTodayNotMarked = item.status === 'NOT_CHECKED_IN';
                          const isUpcoming = item.status === 'UPCOMING';

                          let cellBg = '#FFFFFF';
                          let badgeBg = '#F1F5F9';
                          let badgeColor = '#475569';
                          let badgeBorder = '#E2E8F0';
                          let statusText = item.statusLabel;

                          if (isPresent) {
                            cellBg = '#F5F7FF';
                            badgeBg = '#EEF2FF';
                            badgeColor = '#2440EB';
                            badgeBorder = '#93C5FD';
                            statusText = 'Present';
                          } else if (isLate) {
                            cellBg = '#FFFBEB';
                            badgeBg = '#FEF3C7';
                            badgeColor = '#B45309';
                            badgeBorder = '#FCD34D';
                            statusText = 'Late';
                          } else if (isHalfDay) {
                            cellBg = '#FFF7ED';
                            badgeBg = '#FFEDD5';
                            badgeColor = '#C2410C';
                            badgeBorder = '#FDBA74';
                            statusText = 'Half Day';
                          } else if (isHoliday) {
                            cellBg = '#FAF5FF';
                            badgeBg = '#F3E8FF';
                            badgeColor = '#7E22CE';
                            badgeBorder = '#D8B4FE';
                            statusText = item.statusLabel || 'Company Holiday';
                          } else if (isAbsent) {
                            cellBg = '#FFF1F2';
                            badgeBg = '#FFE4E6';
                            badgeColor = '#BE123C';
                            badgeBorder = '#FDA4AF';
                            statusText = 'Absent';
                          } else if (isOff) {
                            cellBg = '#F8FAFC';
                            badgeBg = '#F1F5F9';
                            badgeColor = '#64748B';
                            badgeBorder = '#E2E8F0';
                            statusText = 'Weekly Off';
                          } else if (isTodayNotMarked) {
                            cellBg = '#FEFCE8';
                            badgeBg = '#FEF9C3';
                            badgeColor = '#A16207';
                            badgeBorder = '#FDE047';
                            statusText = 'Not Marked';
                          } else if (isUpcoming) {
                            cellBg = '#FFFFFF';
                            badgeBg = '#F8FAFC';
                            badgeColor = '#94A3B8';
                            badgeBorder = '#F1F5F9';
                            statusText = '-';
                          }

                          return (
                            <div
                              key={item.dayNumber}
                              style={{
                                background: cellBg,
                                minHeight: 110,
                                padding: '10px 10px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                position: 'relative',
                                border: item.isToday ? '2px solid #3452FF' : 'none',
                                transition: 'all 0.15s ease',
                              }}
                            >
                              {/* Date Number Header */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span
                                  style={{
                                    fontSize: 13,
                                    fontWeight: item.isToday ? 900 : 700,
                                    color: item.isToday ? '#3452FF' : item.dayOfWeek === 0 ? '#DC2626' : '#1E293B',
                                    borderRadius: item.isToday ? '50%' : 'none',
                                    display: 'inline-block',
                                  }}
                                >
                                  {item.dayNumber}
                                  {item.isToday && <span style={{ fontSize: 9, marginLeft: 4, color: '#3452FF', fontWeight: 800 }}>(Today)</span>}
                                </span>
                                <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>{item.dayName}</span>
                              </div>

                              {/* Center Status Badge */}
                              <div style={{ margin: '4px 0' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '2px 6px',
                                    borderRadius: 6,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    background: badgeBg,
                                    color: badgeColor,
                                    border: `1px solid ${badgeBorder}`,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {isHoliday && <Sparkles size={10} />}
                                  {isPresent && <CheckCircle2 size={10} />}
                                  {isLate && <Clock size={10} />}
                                  {isHalfDay && <Clock size={10} />}
                                  {isAbsent && <X size={10} />}
                                  {isOff && <Coffee size={10} />}
                                  {isTodayNotMarked && <Clock size={10} />}
                                  {statusText}
                                </span>
                              </div>

                              {/* Bottom Details (Times / Hours) */}
                              <div style={{ fontSize: 10, lineHeight: 1.3, color: '#64748B' }}>
                                {(isPresent || isLate || isHalfDay) ? (
                                  <>
                                    <div style={{ fontWeight: 600, color: '#1E293B' }}>In: {item.checkInStr}</div>
                                    <div style={{ fontSize: 9, color: '#3452FF', fontWeight: 700 }}>
                                      {item.hours > 0 ? `${item.hours} hrs` : item.checkOutStr}
                                    </div>
                                  </>
                                ) : isHoliday ? (
                                  <div style={{ color: '#7E22CE', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Sparkles size={10} /> Holiday / Closed
                                  </div>
                                ) : isAbsent ? (
                                  <>
                                    <div style={{ color: '#BE123C', fontSize: 9, fontWeight: 700 }}>No Check-in</div>
                                    {/* Admin Fix Button on Absent Cell */}
                                    {isSuperAdminOnly && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const targetEmp = selectedEmployee || user;
                                          handleResetOrEditAttendance(item.att || {
                                            _id: `virtual_absent_${targetEmp?._id || targetEmp?.id}_${item.dateObj.getTime()}`,
                                            date: item.dateStr,
                                            employee: targetEmp,
                                            checkIn: null,
                                            checkOut: null,
                                            status: 'absent',
                                          });
                                        }}
                                        style={{
                                          marginTop: 4,
                                          padding: '2px 6px',
                                          fontSize: 9,
                                          fontWeight: 700,
                                          background: '#FFF1F2',
                                          color: '#BE123C',
                                          border: '1px solid #FDA4AF',
                                          borderRadius: 4,
                                          cursor: 'pointer',
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: 3,
                                          width: '100%',
                                        }}
                                      >
                                        <RotateCcw size={9} /> Fix
                                      </button>
                                    )}
                                  </>
                                ) : isOff ? (
                                  <div style={{ color: '#94A3B8', fontSize: 9 }}>Weekend</div>
                                ) : (
                                  <div style={{ color: '#CBD5E1', fontSize: 9 }}>-</div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* FULL DATE REGISTER TABLE VIEW */
                    <div className="table-responsive" style={{ border: '1px solid #E2E8F0', borderRadius: 10 }}>
                      <table className="table" style={{ margin: 0 }}>
                        <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#F8FAFC' }}>
                          <tr>
                            <th>Date & Day</th>
                            <th>Department</th>
                            <th>Shift Timing</th>
                            <th>Check In</th>
                            <th>Punctuality / Remark</th>
                            <th>Check Out</th>
                            <th>Working Hours</th>
                            <th>Status</th>
                            {isSuperAdminOnly && <th>Fix</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {monthData.days.map((item) => {
                            const isPresent = item.status === 'PRESENT';
                            const isLate = item.status === 'LATE';
                            const isHalfDay = item.status === 'HALF_DAY';
                            const isHoliday = item.status === 'HOLIDAY';
                            const isAbsent = item.status === 'ABSENT';
                            const isOff = item.status === 'WEEKLY_OFF';
                            const isTodayNotMarked = item.status === 'NOT_CHECKED_IN';

                            return (
                              <tr
                                key={item.dayNumber}
                                style={{
                                  background: item.isToday ? 'rgba(52, 82, 255, 0.04)' : isHoliday ? '#FAF5FF' : isAbsent ? '#FFF1F2' : isOff ? '#F8FAFC' : 'transparent',
                                }}
                              >
                                <td>
                                  <div style={{ fontWeight: 700, color: item.isToday ? '#3452FF' : 'var(--text-heading)' }}>
                                    {item.dateObj.toLocaleDateString()}
                                    {item.isToday && <span style={{ marginLeft: 6, fontSize: 10, color: '#3452FF', fontWeight: 800 }}>(Today)</span>}
                                  </div>
                                  <div style={{ fontSize: 11, color: item.dayOfWeek === 0 ? '#DC2626' : 'var(--text-secondary)', fontWeight: 600 }}>
                                    {item.dayName}
                                  </div>
                                </td>
                                <td>{renderDepartmentBadge(user?.role, user?.department)}</td>
                                <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>09:30 AM - 06:30 PM</td>
                                <td style={{ fontWeight: 700, color: isLate ? '#D97706' : isPresent ? '#3452FF' : 'inherit' }}>
                                  {item.checkInStr}
                                </td>
                                <td>
                                  {isLate ? (
                                    <span style={{ color: '#C2410C', fontWeight: 700, fontSize: 11 }}>
                                      {item.statusLabel}
                                    </span>
                                  ) : isHalfDay ? (
                                    <span style={{ color: '#D97706', fontWeight: 700, fontSize: 11 }}>Half Day</span>
                                  ) : isHoliday ? (
                                    <span style={{ color: '#7E22CE', fontWeight: 700, fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}><Sparkles size={11} /> {item.statusLabel}</span>
                                  ) : isPresent ? (
                                    <span style={{ color: '#3452FF', fontWeight: 700, fontSize: 11 }}>On Time</span>
                                  ) : isAbsent ? (
                                    <span style={{ color: '#BE123C', fontWeight: 700, fontSize: 11 }}>Missed / No Log</span>
                                  ) : isOff ? (
                                    <span style={{ color: '#64748B', fontWeight: 600, fontSize: 11 }}>Weekly Off</span>
                                  ) : (
                                    <span style={{ color: '#94A3B8', fontSize: 11 }}>-</span>
                                  )}
                                </td>
                                <td>{item.checkOutStr}</td>
                                <td style={{ fontWeight: 700 }}>
                                  {item.hours > 0 ? `${item.hours} hrs` : (isPresent && item.checkOutStr === 'In Progress' ? 'In Progress' : '-')}
                                </td>
                                <td>
                                  <span
                                    className={`badge ${
                                      isPresent ? 'badge-won' : isLate ? 'badge-quotation' : isHalfDay ? 'badge-quotation' : isHoliday ? 'badge-quotation' : isAbsent ? 'badge-lost' : isOff ? 'badge-contacted' : 'badge-neutral'
                                    }`}
                                    style={{
                                      background: isPresent ? '#EEF2FF' : isLate ? '#FEF3C7' : isHalfDay ? '#FFF7ED' : isHoliday ? '#F3E8FF' : isAbsent ? '#FFE4E6' : isOff ? '#F1F5F9' : '#F1F5F9',
                                      color: isPresent ? '#2440EB' : isLate ? '#B45309' : isHalfDay ? '#D97706' : isHoliday ? '#7E22CE' : isAbsent ? '#BE123C' : isOff ? '#475569' : '#94A3B8',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {isPresent ? 'PRESENT' : isLate ? 'PRESENT (LATE)' : isHalfDay ? 'HALF DAY' : isHoliday ? 'COMPANY HOLIDAY' : isAbsent ? 'ABSENT' : isOff ? 'WEEKLY OFF' : isTodayNotMarked ? 'NOT MARKED' : 'UPCOMING'}
                                  </span>
                                </td>
                                {/* Admin Fix button for Absent/LATE/HALF_DAY rows in Full Date Register */}
                                {isSuperAdminOnly && (
                                  <td>
                                    {(isAbsent || isLate || isHalfDay || isPresent || isHoliday) && (
                                      <button
                                        type="button"
                                        className="btn btn-warning btn-sm"
                                        style={{ padding: '2px 6px', fontSize: 10, fontWeight: 700, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5' }}
                                        onClick={() => {
                                          const targetEmp = selectedEmployee || user;
                                          handleResetOrEditAttendance(item.att || {
                                            _id: `virtual_absent_${targetEmp?._id || targetEmp?.id}_${item.dateObj.getTime()}`,
                                            date: item.dateStr,
                                            employee: targetEmp,
                                            checkIn: null,
                                            checkOut: null,
                                            status: 'absent',
                                          });
                                        }}
                                        title="Fix this attendance record"
                                      >
                                        <RotateCcw size={9} style={{ verticalAlign: 'middle', marginRight: 3 }} /> Fix
                                      </button>
                                    )}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()
          )
        )}
      </div>

      {/* ================= COMPANY HOLIDAY MODAL ================= */}
      {showHolidayModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: 16,
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 14,
              width: '100%',
              maxWidth: 640,
              maxHeight: '92vh',
              overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#FAF5FF',
                borderTopLeftRadius: 14,
                borderTopRightRadius: 14,
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#6B21A8', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={18} /> Company & Staff Holiday Manager
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: '#7E22CE' }}>
                  Declare holidays so days show as "Company Holiday" instead of Absent.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHolidayModal(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: '#6B21A8',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: 6,
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Add Holiday Form */}
              <form onSubmit={handleCreateHoliday} style={{ display: 'flex', flexDirection: 'column', gap: 14, background: '#F8FAFC', padding: 16, borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Plus size={15} style={{ color: '#3452FF' }} /> Mark New Holiday
                </div>

                {/* Title */}
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                    Holiday Name / Occasion <span style={{ color: '#DC2626' }}>*</span>:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Diwali Holiday, Eid al-Fitr, Christmas, Annual Day"
                    value={holidayForm.title}
                    onChange={(e) => setHolidayForm({ ...holidayForm, title: e.target.value })}
                    style={{ width: '100%', boxSizing: 'border-box', fontSize: 13, padding: '8px 12px' }}
                    required
                  />
                </div>

                {/* Dates: From and To */}
                <div className="crm-grid-2-responsive" style={{ gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                      Start Date <span style={{ color: '#DC2626' }}>*</span>:
                    </label>
                    <input
                      type="date"
                      className="form-input"
                      value={holidayForm.startDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHolidayForm({
                          ...holidayForm,
                          startDate: val,
                          endDate: holidayForm.endDate && holidayForm.endDate < val ? val : (holidayForm.endDate || val),
                        });
                      }}
                      style={{ width: '100%', boxSizing: 'border-box', fontSize: 13, padding: '7px 10px' }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                      End Date (for multi-day):
                    </label>
                    <input
                      type="date"
                      className="form-input"
                      value={holidayForm.endDate}
                      min={holidayForm.startDate}
                      onChange={(e) => setHolidayForm({ ...holidayForm, endDate: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', fontSize: 13, padding: '7px 10px' }}
                    />
                  </div>
                </div>

                {/* Scope: All Staff vs Individual */}
                <div className={holidayForm.scope === 'individual' ? 'crm-grid-2-responsive' : ''} style={{ display: 'grid', gridTemplateColumns: holidayForm.scope === 'individual' ? undefined : '1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                      Applies To:
                    </label>
                    <select
                      className="form-input"
                      value={holidayForm.scope}
                      onChange={(e) => setHolidayForm({ ...holidayForm, scope: e.target.value })}
                      style={{ width: '100%', boxSizing: 'border-box', fontSize: 13, padding: '7px 10px' }}
                    >
                      <option value="all">All Staff (Company-wide Holiday)</option>
                      <option value="individual">Specific Employee (Individual Holiday)</option>
                    </select>
                  </div>

                  {holidayForm.scope === 'individual' && (
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                        Select Employee <span style={{ color: '#DC2626' }}>*</span>:
                      </label>
                      <select
                        className="form-input"
                        value={holidayForm.employeeId}
                        onChange={(e) => setHolidayForm({ ...holidayForm, employeeId: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', fontSize: 13, padding: '7px 10px' }}
                        required={holidayForm.scope === 'individual'}
                      >
                        <option value="">-- Choose Employee --</option>
                        {allUsers.map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name} ({u.role || u.department || 'Staff'})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                  <button
                    type="submit"
                    disabled={holidaySaving}
                    className="btn btn-primary btn-sm"
                    style={{ padding: '8px 16px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, background: '#3452FF' }}
                  >
                    <Plus size={14} /> {holidaySaving ? 'Saving...' : 'Mark Holiday'}
                  </button>
                </div>
              </form>

              {/* Declared Holidays List */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1E293B' }}>
                    Declared Holidays for {MONTH_NAMES[selectedMonth - 1]} {selectedYear} ({holidays.length})
                  </div>
                </div>

                {holidays.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', background: '#F8FAFC', borderRadius: 8, border: '1px dashed #CBD5E1', color: '#64748B', fontSize: 12 }}>
                    No holidays declared for this month yet. Use the form above to add one (e.g. Diwali Holiday).
                  </div>
                ) : (
                  <div className="table-responsive" style={{ border: '1px solid #E2E8F0', borderRadius: 8, maxHeight: 220, overflowY: 'auto' }}>
                    <table className="table" style={{ margin: 0, fontSize: 12 }}>
                      <thead style={{ position: 'sticky', top: 0, background: '#F1F5F9', zIndex: 5 }}>
                        <tr>
                          <th>Date</th>
                          <th>Holiday Name</th>
                          <th>Scope / Who</th>
                          <th style={{ textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {holidays.map((h) => (
                          <tr key={h._id}>
                            <td style={{ fontWeight: 700, color: '#1E293B' }}>{h.dateStr}</td>
                            <td>
                              <span style={{ fontWeight: 700, color: '#7E22CE', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                <Sparkles size={13} style={{ color: '#9333EA' }} /> {h.title}
                              </span>
                            </td>
                            <td>
                              {h.scope === 'all' ? (
                                <span style={{ padding: '2px 8px', background: '#FAF5FF', color: '#7E22CE', border: '1px solid #E9D5FF', borderRadius: 6, fontWeight: 700, fontSize: 10 }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Users size={11} /> All Staff</span>
                                </span>
                              ) : (
                                <span style={{ padding: '2px 8px', background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', borderRadius: 6, fontWeight: 700, fontSize: 10 }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><UserSquare2 size={11} /> {h.employee?.name || 'Specific Staff'}</span>
                                </span>
                              )}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteHoliday(h)}
                                style={{ padding: '3px 8px', fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECDD3' }}
                                title="Delete this holiday"
                              >
                                <Trash2 size={11} /> Delete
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

            {/* Modal Footer */}
            <div style={{ padding: '12px 20px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'flex-end', borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowHolidayModal(false)}
                style={{ fontWeight: 700 }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
