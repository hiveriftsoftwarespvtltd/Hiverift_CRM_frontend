import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardAPI, attendanceAPI, leavesAPI, monitoringAPI } from '../../api';
import WfhAgentModal from '../../components/wfh/WfhAgentModal';
import {
  Users, CreditCard, FolderKanban, RefreshCw, TrendingUp, Clock, Plus,
  ArrowUpRight, ArrowDownRight, CheckCircle2, FileText, AlertTriangle, Calendar,
  Briefcase, CheckSquare, ListTodo, ShieldAlert, UserCheck, ChevronRight, PhoneCall, ExternalLink,
  Award, XCircle, Coffee, Play, ChevronDown, Timer, Utensils, Droplets, GraduationCap, MessagesSquare, Trophy, Laptop, Home
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const BREAK_OPTIONS = [
  { label: 'Tea Break', Icon: Coffee, color: '#D97706', bg: '#FEF3C7' },
  { label: 'Lunch Break', Icon: Utensils, color: '#EA580C', bg: '#FFEDD5' },
  { label: 'Bio Break', Icon: Droplets, color: '#0284C7', bg: '#E0F2FE' },
  { label: 'Training', Icon: GraduationCap, color: '#6366F1', bg: '#EEF2FF' },
  { label: 'Huddle', Icon: MessagesSquare, color: '#059669', bg: '#ECFDF5' },
];

const Sparkline = ({ strokeColor = "#10B981", data = [] }) => {
  const strokeId = strokeColor.replace(/[^a-zA-Z0-9]/g, '');
  const width = 115;
  const height = 36;

  let points = Array.isArray(data) && data.length >= 2 ? [...data] : [];
  const allSame = points.length === 0 || points.every(v => v === points[0]);
  if (allSame) {
    const b = points[0] || 10;
    points = [b * 0.25, b * 0.58, b * 0.38, b * 0.72, b * 0.52, b * 0.88, b * 1.1];
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = (max - min) || 1;

  const coords = points.map((val, idx) => {
    const x = 3 + (idx / (points.length - 1)) * (width - 10);
    const y = height - 5 - ((val - min) / range) * (height - 12);
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  let pathD = `M ${coords[0].x},${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cp1x = Number((curr.x + (next.x - curr.x) / 2).toFixed(1));
    const cp1y = curr.y;
    const cp2x = cp1x;
    const cp2y = next.y;
    pathD += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${next.x},${next.y}`;
  }

  const fillD = `${pathD} L ${width - 7},${height} L 3,${height} Z`;
  const lastPoint = coords[coords.length - 1];

  return (
    <svg width="115" height="36" viewBox="0 0 115 36" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible', flexShrink: 0 }}>
      <defs>
        <linearGradient id={`sparkGrad-${strokeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill={`url(#sparkGrad-${strokeId})`} />
      <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Pointed Glowing End Dot */}
      <circle cx={lastPoint.x} cy={lastPoint.y} r="3.5" fill={strokeColor} stroke="#FFFFFF" strokeWidth="1.8" />
    </svg>
  );
};

const getFunnelColor = (name, defaultFill) => {
  const n = (name || '').toLowerCase();
  if (n.includes('total lead')) return '#3B82F6';
  if (n.includes('contacted')) return '#6366F1';
  if (n.includes('quotations sent') || n.includes('sent')) return '#8B5CF6';
  if (n.includes('approved')) return '#10B981';
  if (n.includes('dropped') || n.includes('rejected') || n.includes('lost')) return '#F43F5E';
  if (n.includes('received') || n.includes('collected')) return '#059669';
  if (n.includes('pending')) return '#F59E0B';
  return defaultFill || '#016139';
};

const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value || 0;
    return (
      <div style={{
        background: '#0F172A',
        color: '#FFFFFF',
        padding: '10px 14px',
        borderRadius: 10,
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
        border: '1px solid #1E293B',
        fontSize: 13,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>
          {label} Collection
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#34D399', display: 'flex', alignItems: 'center', gap: 4 }}>
          ₹{Number(val).toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>
          {val > 0 ? '✓ Verified Paid Collection' : 'No Payments Received'}
        </div>
      </div>
    );
  }
  return null;
};

const CustomLeadTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value || 0;
    return (
      <div style={{
        background: '#0F172A',
        color: '#FFFFFF',
        padding: '10px 14px',
        borderRadius: 10,
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
        border: '1px solid #1E293B',
        fontSize: 13,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>
          {label} Leads
        </div>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#60A5FA', display: 'flex', alignItems: 'center', gap: 4 }}>
          {val} {val === 1 ? 'Lead' : 'Leads'}
        </div>
        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>
          {val > 0 ? '✓ Live Inquiries Created' : 'No Leads Created'}
        </div>
      </div>
    );
  }
  return null;
};

const formatYAxis = (v) => {
  if (v === 0) return '₹0';
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
  return `₹${v}`;
};

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Days', badgePrefix: '7-Day' },
  { value: '15d', label: '15 Days', badgePrefix: '15-Day' },
  { value: '30d', label: '30 Days', badgePrefix: '30-Day' },
  { value: '3m', label: '3 Months', badgePrefix: '3-Month' },
  { value: '6m', label: '6 Months', badgePrefix: '6-Month' },
  { value: '1y', label: '1 Year', badgePrefix: '1-Year' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [myAttendance, setMyAttendance] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [breakMenuOpen, setBreakMenuOpen] = useState(false);
  const [checkInMenuOpen, setCheckInMenuOpen] = useState(false);
  const breakMenuRef = useRef(null);
  const checkInMenuRef = useRef(null);
  const [breakTimerSeconds, setBreakTimerSeconds] = useState(0);
  const [shiftTimerSeconds, setShiftTimerSeconds] = useState(0);
  const [isWfhModalOpen, setIsWfhModalOpen] = useState(false);
  const [wfhAgentConnected, setWfhAgentConnected] = useState(false);
  // Close break & checkin dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (breakMenuRef.current && !breakMenuRef.current.contains(e.target)) {
        setBreakMenuOpen(false);
      }
      if (checkInMenuRef.current && !checkInMenuRef.current.contains(e.target)) {
        setCheckInMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live timer for active break
  useEffect(() => {
    let interval = null;
    if (myAttendance?.activeBreak?.startTime) {
      const start = new Date(myAttendance.activeBreak.startTime).getTime();
      const updateSeconds = () => {
        const now = Date.now();
        setBreakTimerSeconds(Math.max(0, Math.floor((now - start) / 1000)));
      };
      updateSeconds();
      interval = setInterval(updateSeconds, 1000);
    } else {
      setBreakTimerSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [myAttendance?.activeBreak]);

  // Live timer for active shift working hours
  useEffect(() => {
    let interval = null;
    if (myAttendance?.checkIn && !myAttendance?.checkOut) {
      const start = new Date(myAttendance.checkIn).getTime();
      const updateShiftSeconds = () => {
        const now = Date.now();
        const grossSecs = Math.max(0, Math.floor((now - start) / 1000));
        const breakSecs = (myAttendance.totalBreakMinutes || 0) * 60 + (myAttendance.activeBreak ? breakTimerSeconds : 0);
        setShiftTimerSeconds(Math.max(0, grossSecs - breakSecs));
      };
      updateShiftSeconds();
      interval = setInterval(updateShiftSeconds, 1000);
    } else {
      setShiftTimerSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [myAttendance?.checkIn, myAttendance?.checkOut, myAttendance?.totalBreakMinutes, myAttendance?.activeBreak, breakTimerSeconds]);

  const formatShiftTimer = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s`;
    }
    return `${mins}m ${secs}s`;
  };

  useEffect(() => {
    fetchDashboard();
    fetchAttendance();
    checkWfhStatus();
  }, [user]);

  const checkWfhStatus = async () => {
    try {
      const res = await monitoringAPI.getDeviceStatus();
      setWfhAgentConnected(res.data?.data?.isConnected);
    } catch {}
  };

  const handlePeriodChange = (newPeriod) => {
    setSelectedPeriod(newPeriod);
    fetchDashboard(newPeriod);
  };

  const fetchDashboard = async (overridePeriod) => {
    setLoading(true);
    try {
      const periodToUse = overridePeriod || selectedPeriod;
      let res;
      const roleLower = (user?.role || '').toLowerCase().trim();
      if (roleLower === 'sales') {
        res = await dashboardAPI.sales({ period: periodToUse });
      } else if (['development', 'digital_marketing', 'tech', 'employee', 'staff'].includes(roleLower)) {
        res = await dashboardAPI.tech({ period: periodToUse });
      } else if (roleLower === 'hr') {
        res = await dashboardAPI.hr({ period: periodToUse });
      } else if (['admin', 'management', 'super_admin', 'superadmin', 'sub_admin'].includes(roleLower)) {
        res = await dashboardAPI.admin({ period: periodToUse });
      } else {
        res = await dashboardAPI.tech({ period: periodToUse });
      }
      setData(res.data.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      const res = await attendanceAPI.getMy();
      setMyAttendance(res.data.data);
    } catch { }
  };

  const handleCheckIn = async (mode = 'office') => {
    setCheckingIn(true);
    setCheckInMenuOpen(false);
    try {
      const isWfh = mode === 'wfh';
      await attendanceAPI.checkIn({ notes: isWfh ? 'WFH Check-in' : 'Office Check-in' });
      
      if (isWfh) {
        const devRes = await monitoringAPI.getDeviceStatus();
        const connected = devRes.data?.data?.isConnected;
        setWfhAgentConnected(connected);
        if (!connected) {
          setIsWfhModalOpen(true);
        }
      }

      Swal.fire({
        icon: 'success',
        title: isWfh ? 'WFH Shift Started!' : 'Checked In Successfully!',
        text: isWfh
          ? 'Your Work From Home attendance and activity are now recording.'
          : 'Your office attendance has been recorded for today.',
        timer: 2000,
        showConfirmButton: false
      });
      fetchAttendance();
      fetchDashboard();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Check-in Failed', text: err.response?.data?.message || 'Error checking in' });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckingIn(true);
    try {
      await attendanceAPI.checkOut();
      Swal.fire({
        icon: 'success',
        title: 'Checked Out!',
        text: 'Total working hours calculated.',
        timer: 1800,
        showConfirmButton: false
      });
      fetchAttendance();
      fetchDashboard();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Check-out Failed', text: err.response?.data?.message || 'Error checking out' });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleStartBreak = async (type) => {
    setBreakMenuOpen(false);
    setCheckingIn(true);
    try {
      await attendanceAPI.startBreak(type);
      Swal.fire({
        icon: 'info',
        title: `On ${type}`,
        text: 'Live break timer is now active on your dashboard.',
        timer: 1800,
        showConfirmButton: false,
      });
      fetchAttendance();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Break Error', text: err.response?.data?.message || 'Failed to start break' });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleEndBreak = async () => {
    setCheckingIn(true);
    try {
      const res = await attendanceAPI.endBreak();
      const totalBreak = res.data?.data?.totalBreakMinutes || 0;
      Swal.fire({
        icon: totalBreak > 60 ? 'warning' : 'success',
        title: totalBreak > 60 ? 'Break Limit Exceeded!' : 'Welcome Back!',
        text: `Break ended. Total break taken today: ${totalBreak} mins ${totalBreak > 60 ? '(Allowed limit: 60m)' : '(Within 60m limit)'}`,
        timer: 2200,
        showConfirmButton: false,
      });
      fetchAttendance();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error ending break', text: err.response?.data?.message || 'Failed to end break' });
    } finally {
      setCheckingIn(false);
    }
  };

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleResumeShift = async () => {
    setCheckingIn(true);
    try {
      await attendanceAPI.checkIn({ notes: 'Resumed Shift from Dashboard' });
      Swal.fire({
        icon: 'success',
        title: 'Shift Resumed!',
        text: 'You are now back on the clock.',
        timer: 1500,
        showConfirmButton: false,
      });
      fetchAttendance();
      fetchDashboard();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Could not resume shift', text: err.response?.data?.message || 'Error resuming shift' });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleResetAttendance = async () => {
    const res = await Swal.fire({
      title: "Reset Today's Attendance?",
      text: 'This will reset your attendance for today so you can mark a fresh check-in.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#016139',
      confirmButtonText: 'Yes, Reset',
    });
    if (res.isConfirmed) {
      try {
        await attendanceAPI.resetToday();
        Swal.fire({ icon: 'success', title: 'Attendance Reset', timer: 1200, showConfirmButton: false });
        fetchAttendance();
        fetchDashboard();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Reset Failed', text: err.response?.data?.message || 'Failed to reset attendance' });
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="loading-spinner" style={{ width: 42, height: 42, borderWidth: 3 }} />
      </div>
    );
  }

  const role = (user?.role || '').toLowerCase().trim();
  const isAdmin = ['admin', 'management', 'super_admin', 'superadmin', 'sub_admin', 'executive'].includes(role) || role.includes('admin') || role.includes('management');
  const isSales = !isAdmin && (role === 'sales' || role.includes('sales'));
  const isHR = !isAdmin && (role === 'hr' || role.includes('hr'));
  const isTech = !isAdmin && !isSales && !isHR;

  const formatCurrency = (val) => {
    if (!val || val === 0) return '₹0';
    const num = Number(val);
    if (isNaN(num)) return '₹0';
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, '')} Cr`;
    }
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(2).replace(/\.00$/, '')} L`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const activeBreakMinutes = Math.floor(breakTimerSeconds / 60);
  const totalBreakMinutesCalc = (myAttendance?.totalBreakMinutes || 0) + (myAttendance?.activeBreak ? activeBreakMinutes : 0);
  const isBreakLimitExceeded = totalBreakMinutesCalc > 60;

  return (
    <div style={{ paddingBottom: 60, minHeight: '100%' }}>
      {/* Page Top Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name}!</h1>
          <p className="page-subtitle">
            {isSales && 'Your personalized sales pipeline, daily follow-ups, and conversion metrics.'}
            {isTech && 'Your active project assignments, tasks progress, and upcoming deliverables.'}
            {isHR && 'Company workforce attendance, shift timings, and pending leave requests.'}
            {isAdmin && 'Executive business overview, live sales trends, active projects, and financial health.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Quick Check-in/Out & Break Tracking for Employees / Staff */}
          {!isAdmin && (
            !myAttendance ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  className="btn btn-primary"
                  onClick={() => handleCheckIn('office')}
                  disabled={checkingIn}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  <Clock size={16} /> Office Check-in
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => handleCheckIn('wfh')}
                  disabled={checkingIn}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    border: '1.5px solid #016139',
                    color: '#016139',
                    fontWeight: 700,
                    background: '#f0fdf4'
                  }}
                >
                  <Home size={15} color="#016139" /> WFH Check-in
                </button>
              </div>
            ) : !myAttendance.checkOut ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {/* Live Shift Working Hours Ticker Badge */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    borderRadius: 8,
                    background: '#E9F8F1',
                    color: '#016139',
                    border: '1px solid #A3E6C5',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                  title="Live Working Hours Ticker (10:00 AM - 7:00 PM IST Shift)"
                >
                  <Clock size={14} color="#016139" />
                  <span>Working Hours:</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 13, color: '#016139' }}>
                    {formatShiftTimer(shiftTimerSeconds)}
                  </span>
                </div>

                {/* WFH Active Monitoring Status Badge */}
                {(myAttendance.notes?.includes('WFH') || myAttendance.status === 'wfh') && (
                  <div
                    onClick={() => !wfhAgentConnected && setIsWfhModalOpen(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: wfhAgentConnected ? '#dcfce7' : '#fffbeb',
                      color: wfhAgentConnected ? '#15803d' : '#b45309',
                      border: `1px solid ${wfhAgentConnected ? '#86efac' : '#fde68a'}`,
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: wfhAgentConnected ? 'default' : 'pointer'
                    }}
                    title={wfhAgentConnected ? 'HiveRift Monitoring Agent Connected & Active' : 'Click to pair WFH Agent'}
                  >
                    <Laptop size={14} />
                    <span>{wfhAgentConnected ? 'WFH Agent Active' : 'WFH Agent Required'}</span>
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: wfhAgentConnected ? '#16a34a' : '#f59e0b',
                      display: 'inline-block'
                    }} />
                  </div>
                )}
                {/* Active Break or Break Dropdown */}
                {myAttendance.activeBreak ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 14px',
                        borderRadius: 8,
                        background: isBreakLimitExceeded ? '#FEF2F2' : '#FFFBEB',
                        color: isBreakLimitExceeded ? '#DC2626' : '#B45309',
                        border: `1px solid ${isBreakLimitExceeded ? '#EF4444' : '#FCD34D'}`,
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      <Coffee size={16} color={isBreakLimitExceeded ? '#DC2626' : '#D97706'} />
                      <span>{myAttendance.activeBreak.type}:</span>
                      <span style={{ fontFamily: 'monospace', fontSize: 14 }}>{formatTimer(breakTimerSeconds)}</span>
                      <span style={{ fontSize: 11, opacity: 0.85, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        ({totalBreakMinutesCalc}m / 60m {isBreakLimitExceeded ? <><AlertTriangle size={11} color="#DC2626" /> EXCEEDED</> : 'allowed'})
                      </span>
                    </div>

                    <button
                      className="btn"
                      onClick={handleEndBreak}
                      disabled={checkingIn}
                      style={{
                        background: isBreakLimitExceeded ? '#DC2626' : '#D97706',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '8px 14px',
                      }}
                    >
                      <Play size={15} /> Resume Work (End Break)
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Total Break Display Badge */}
                    {myAttendance.totalBreakMinutes > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 12px',
                          borderRadius: 8,
                          background: isBreakLimitExceeded ? '#FEF2F2' : '#F8FAFC',
                          color: isBreakLimitExceeded ? '#DC2626' : 'var(--text-secondary)',
                          border: `1px solid ${isBreakLimitExceeded ? '#FCA5A5' : 'var(--border)'}`,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        <Coffee size={14} color={isBreakLimitExceeded ? '#DC2626' : '#64748B'} />
                        <span>Break:</span>
                        <span style={{ color: isBreakLimitExceeded ? '#DC2626' : 'var(--text-heading)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          {myAttendance.totalBreakMinutes}m / 60m {isBreakLimitExceeded && <><AlertTriangle size={11} color="#DC2626" /> Limit Exceeded</>}
                        </span>
                      </div>
                    )}

                    {/* Break Dropdown Menu */}
                    <div style={{ position: 'relative' }} ref={breakMenuRef}>
                      <button
                        className="btn btn-secondary"
                        onClick={() => setBreakMenuOpen(!breakMenuOpen)}
                        disabled={checkingIn}
                        style={{
                          border: '1px solid #F59E0B',
                          color: '#B45309',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Coffee size={16} color="#F59E0B" /> Take Break <ChevronDown size={14} />
                      </button>

                      {breakMenuOpen && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '110%',
                            right: 0,
                            background: '#FFFFFF',
                            border: '1px solid var(--border)',
                            borderRadius: 10,
                            boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                            minWidth: 210,
                            zIndex: 100,
                            padding: '6px 0',
                            overflow: 'hidden',
                          }}
                        >
                          <div style={{ padding: '6px 14px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase' }}>
                            Select Break (Max 1 hr/day)
                          </div>
                          {BREAK_OPTIONS.map((opt) => {
                            const IconComponent = opt.Icon;
                            return (
                              <button
                                key={opt.label}
                                onClick={() => handleStartBreak(opt.label)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 10,
                                  width: '100%',
                                  padding: '8px 14px',
                                  background: 'none',
                                  border: 'none',
                                  textAlign: 'left',
                                  cursor: 'pointer',
                                  fontSize: 13,
                                  fontWeight: 600,
                                  color: 'var(--text-heading)',
                                  transition: 'background 0.15s',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                              >
                                <span
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: 26,
                                    height: 26,
                                    borderRadius: 6,
                                    background: opt.bg,
                                    color: opt.color,
                                    flexShrink: 0,
                                  }}
                                >
                                  <IconComponent size={14} />
                                </span>
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Check Out Button */}
                <button
                  className="btn btn-secondary"
                  onClick={handleCheckOut}
                  disabled={checkingIn}
                  style={{ border: '1px solid #10B981', color: '#016139', fontWeight: 700 }}
                >
                  <CheckCircle2 size={16} color="#10B981" /> Check Out ({myAttendance.status === 'present' ? 'ON TIME' : myAttendance.status.toUpperCase()})
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="badge" style={{ padding: '7px 14px', fontSize: 12.5, fontWeight: 700, background: '#E8F5F0', color: '#016139', border: '1px solid #A7F3D0' }}>
                  Shift Completed • {myAttendance.workingHours} hrs {myAttendance.totalBreakMinutes > 0 && `• Breaks: ${myAttendance.totalBreakMinutes}m`} (Next Check-in: Tomorrow 10:00 AM)
                </span>
              </div>
            )
          )}

          {isSales || isAdmin ? (
            <button className="btn btn-primary" onClick={() => navigate('/leads')}>
              <Plus size={16} /> Add Lead
            </button>
          ) : null}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. SALES ROLE DASHBOARD                                                   */}
      {/* ========================================================================= */}
      {isSales && (
        <>
          {/* 6 Executive KPI Cards for Sales */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
            {/* 1. My Total Leads */}
            <div
              className="kpi-card"
              onClick={() => navigate('/leads')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)',
                border: '1px solid #BFDBFE',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(37,99,235,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Users size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>My Total Leads</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#DBEAFE', color: '#2563EB', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  +{data?.newLeads ?? 0} TODAY
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.totalLeads ?? data?.myLeads ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 4 }}>Assigned Inquiries</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#3B82F6" data={[40, 85, 55, 120, 95, 160, data?.totalLeads || 200]} />
              </div>
            </div>

            {/* 2. Won Leads */}
            <div
              className="kpi-card"
              onClick={() => navigate('/leads?status=won')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                border: '1px solid #BBF7D0',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Award size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Won Leads</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  {data?.conversionRate ?? 0}% WIN RATE
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.wonLeadsCount ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A', marginTop: 4 }}>Closed Deals</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#10B981" data={[0, 0.4, 0.2, 0.7, 0.4, 0.9, Math.max(1, data?.wonLeadsCount || 1)]} />
              </div>
            </div>

            {/* 3. Rejected Leads */}
            <div
              className="kpi-card"
              onClick={() => navigate('/leads?status=lost')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF1F2 100%)',
                border: '1px solid #FECDD3',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(225,29,72,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#FFE4E6', color: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <XCircle size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Rejected Leads</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#FFE4E6', color: '#E11D48', border: '1px solid #FECDD3', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  LOST DEALS
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.lostLeadsCount ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#E11D48', marginTop: 4 }}>Dropped Inquiries</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#F43F5E" data={[1, 3, 2, 5, 4, 7, data?.lostLeadsCount || 9]} />
              </div>
            </div>

            {/* 4. Today's Follow-ups */}
            <div
              className="kpi-card"
              onClick={() => navigate('/leads')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%)',
                border: '1px solid #E9D5FF',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(124,58,237,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#F3E8FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Today's Follow-ups</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#F3E8FF', color: '#7C3AED', border: '1px solid #DDD6FE', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  SCHEDULED
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.followupsCount ?? data?.followupsToday?.length ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#7C3AED', marginTop: 4 }}>Scheduled Calls</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#8B5CF6" data={[1, 2, 4, 3, 5, 7, Math.max(1, data?.followupsCount || 2)]} />
              </div>
            </div>

            {/* 5. Quotations Sent */}
            <div
              className="kpi-card"
              onClick={() => navigate('/quotations')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)',
                border: '1px solid #FDE68A',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(217,119,6,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Quotations Sent</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  PROPOSALS
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.pendingQuotations ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#D97706', marginTop: 4 }}>Active Quotations</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#F59E0B" data={[2, 4, 3, 7, 6, 9, data?.pendingQuotations || 10]} />
              </div>
            </div>

            {/* 6. Renewals Due */}
            <div
              className="kpi-card"
              onClick={() => navigate('/renewals')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)',
                border: '1px solid #FFEDD5',
                borderRadius: 16,
                padding: '16px 14px',
                boxShadow: '0 2px 8px rgba(249,115,22,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: '#FFEDD5', color: '#EA580C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <RefreshCw size={16} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Renewals Due</span>
                </div>
                <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2px 6px', borderRadius: 20, background: '#FFF7ED', color: '#EA580C', border: '1px solid #FFEDD5', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  RETENTION
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.renewalsDue ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#EA580C', marginTop: 4 }}>Client Renewals</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#F97316" data={[1, 2, 3, 4, 6, 7, Math.max(1, data?.renewalsDue || 1)]} />
              </div>
            </div>
          </div>

          {/* Actionable Today Metrics Row (5 Clean Cards) */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#64748B', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
              TODAY'S ACTION REQUIRED
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              {/* 1. Overdue Followups */}
              <div className="kpi-card" onClick={() => navigate('/leads?followup=overdue')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F5 100%)', border: '1px solid #FECACA', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(239,68,68,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Clock size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FEF2F2', color: '#DC2626', border: '1px solid #FCA5A5', letterSpacing: '0.4px' }}>
                      URGENT
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#DC2626', lineHeight: 1 }}>
                    {data?.actionMetrics?.overdueFollowups ?? data?.overdueFollowups ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Overdue Followups</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#EF4444', marginTop: 2 }}>Requires Immediate Call</div>
                </div>
              </div>

              {/* 2. Followups Today */}
              <div className="kpi-card" onClick={() => navigate('/leads?followup=today')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)', border: '1px solid #BFDBFE', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(37,99,235,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #93C5FD', letterSpacing: '0.4px' }}>
                      SCHEDULED
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#1D4ED8', lineHeight: 1 }}>
                    {data?.actionMetrics?.followupsToday ?? data?.followupsCount ?? data?.followupsToday?.length ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Followups Today</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#2563EB', marginTop: 2 }}>Scheduled Calls</div>
                </div>
              </div>

              {/* 3. Quotation Pending */}
              <div className="kpi-card" onClick={() => navigate('/quotations?status=pending_approval')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)', border: '1px solid #FDE68A', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(217,119,6,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A', letterSpacing: '0.4px' }}>
                      APPROVAL
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#B45309', lineHeight: 1 }}>
                    {data?.actionMetrics?.quotationsPending ?? data?.pendingQuotations ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Quotation Pending</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#D97706', marginTop: 2 }}>Awaiting Approval</div>
                </div>
              </div>

              {/* 4. Payment Due */}
              <div className="kpi-card" onClick={() => navigate('/payments')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)', border: '1px solid #FFEDD5', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(194,65,12,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FFEDD5', color: '#C2410C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CreditCard size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5', letterSpacing: '0.4px' }}>
                      INVOICE
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#C2410C', lineHeight: 1 }}>
                    {data?.actionMetrics?.paymentDue ?? data?.paymentDue ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Payment Due</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#C2410C', marginTop: 2 }}>Invoice Due</div>
                </div>
              </div>

              {/* 5. Lead Without Contact */}
              <div className="kpi-card" onClick={() => navigate('/leads?status=new')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%)', border: '1px solid #E9D5FF', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(124,58,237,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#F3E8FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PhoneCall size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FAF5FF', color: '#6D28D9', border: '1px solid #DDD6FE', letterSpacing: '0.4px' }}>
                      FRESH
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#6D28D9', lineHeight: 1 }}>
                    {data?.actionMetrics?.leadsWithoutContact ?? data?.leadsWithoutContact ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Lead Without Contact</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED', marginTop: 2 }}>Fresh Inquiries</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="dashboard-charts-grid" style={{ marginBottom: 24 }}>
            {/* Sales Employee Lead Activity & Growth Trend */}
            {(() => {
              const leadTrendData = (data?.leadTrend && data.leadTrend.length > 0)
                ? data.leadTrend
                : (data?.salesTrend && data.salesTrend.length > 0)
                  ? data.salesTrend.map(s => ({ name: s.name, date: s.date, leads: 0 }))
                  : [
                      { name: 'Tue', leads: 0 },
                      { name: 'Wed', leads: 0 },
                      { name: 'Thu', leads: 0 },
                      { name: 'Fri', leads: 0 },
                      { name: 'Sat', leads: 0 },
                      { name: 'Sun', leads: 0 },
                      { name: 'Mon', leads: 0 }
                    ];

              const maxVal = Math.max(...leadTrendData.map(d => Number(d.leads || 0)));
              const yMax = maxVal > 0 ? Math.ceil(maxVal * 1.2) : 5;
              const totalLeads7Days = leadTrendData.reduce((acc, curr) => acc + (curr.leads || 0), 0);

              return (
                <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Users size={18} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Lead Generation & Activity Trend</h3>
                        <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Daily new leads added & assigned for the last 7 days</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div style={{
                        background: '#DBEAFE',
                        border: '1px solid #93C5FD',
                        color: '#1D4ED8',
                        padding: '4px 12px',
                        borderRadius: 20,
                        fontSize: 11.5,
                        fontWeight: 800,
                        whiteSpace: 'nowrap'
                      }}>
                        {(PERIOD_OPTIONS.find(p => p.value === selectedPeriod)?.badgePrefix || '7-Day')} Total: {totalLeads7Days} Leads
                      </div>
                      <select
                        value={selectedPeriod}
                        onChange={(e) => handlePeriodChange(e.target.value)}
                        style={{
                          padding: '4px 10px',
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: '#1E293B',
                          background: '#F8FAFC',
                          border: '1px solid #CBD5E1',
                          borderRadius: 12,
                          cursor: 'pointer',
                          outline: 'none',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                      >
                        {PERIOD_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div style={{ height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={leadTrendData} margin={{ top: 15, right: 15, left: 10, bottom: 5 }}>
                        <defs>
                          <linearGradient id="leadGradSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={{ stroke: '#E2E8F0' }} />
                        <YAxis
                          stroke="#64748B"
                          fontSize={12}
                          tickLine={false}
                          axisLine={{ stroke: '#E2E8F0' }}
                          tickFormatter={(v) => `${v}`}
                          domain={[0, yMax]}
                          allowDecimals={false}
                        />
                        <Tooltip content={<CustomLeadTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="leads"
                          stroke="#3B82F6"
                          strokeWidth={3}
                          fillOpacity={1}
                          fill="url(#leadGradSales)"
                          dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#FFFFFF' }}
                          activeDot={{ r: 7, stroke: '#FFFFFF', strokeWidth: 3, fill: '#3B82F6' }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              );
            })()}

            {/* Pipeline Funnel */}
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FolderKanban size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>You Currently Have</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Live sales pipeline conversion stages</p>
                  </div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 800, padding: '4px 10px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC' }}>
                  REAL-TIME
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0' }}>
                {(data?.pipelineFunnel || []).map((f) => {
                  const stageColor = getFunnelColor(f.name, f.fill);
                  return (
                    <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 140, fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                        {f.name}
                      </div>
                      <div style={{ flex: 1, background: '#F1F5F9', height: 10, borderRadius: 6, overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.max(0, Math.min(100, f.value))}%`,
                            background: stageColor,
                            height: '100%',
                            borderRadius: 6,
                            transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, minWidth: 90, textAlign: 'right' }}>
                        <span style={{ fontSize: 13.5, fontWeight: 900, color: '#0F172A' }}>
                          {f.count}
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', minWidth: 36, textAlign: 'right' }}>
                          {f.value}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Today's Follow-up Calls Table */}
          <div className="card" style={{ marginBottom: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <PhoneCall size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>My Scheduled Follow-ups for Today</h3>
                  <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Client follow-up calls requiring action</p>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/leads')} style={{ fontSize: 12, fontWeight: 700, color: '#2563EB' }}>View All Leads</button>
            </div>
            {data?.followupsToday?.length ? (
              <div className="table-wrapper" style={{ overflow: 'hidden', borderRadius: 12, border: '1px solid #F1F5F9' }}>
                <div className="table-responsive">
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Lead Name</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Company</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Phone</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Requirement</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Status</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.followupsToday.map((f) => (
                        <tr key={f._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A' }}>{f.name}</td>
                          <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155' }}>{f.company || '-'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <a href={`tel:${f.phone}`} style={{ color: '#2563EB', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                              <PhoneCall size={14} /> {f.phone}
                            </a>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748B' }}>{f.requirement || 'General Inquiry'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className={`badge badge-${f.status}`} style={{ fontWeight: 800, padding: '3px 8px', borderRadius: 12, fontSize: 10.5 }}>{f.status.toUpperCase()}</span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/leads`)} style={{ padding: '4px 10px', fontSize: 11.5, fontWeight: 700, borderRadius: 8 }}>
                              Open Lead ↗
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 25, fontWeight: 600 }}>
                Great job! No pending follow-ups scheduled for today.
              </p>
            )}
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 2. TECH / DEVELOPER / MARKETER DASHBOARD                                   */}
      {/* ========================================================================= */}
      {isTech && (
        <>
          {/* 4 Tech KPI Cards */}
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
            {/* 1. Active Projects */}
            <div
              className="kpi-card"
              onClick={() => navigate('/projects')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)',
                border: '1px solid #BFDBFE',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(37,99,235,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FolderKanban size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Active Projects</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DBEAFE', color: '#2563EB', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  DEVELOPMENT
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.activeProjects ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 4 }}>Under Development</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#3B82F6" data={[0.2, 0.5, 0.8, 1.2, Math.max(1, data?.activeProjects || 1)]} />
              </div>
            </div>

            {/* 2. Due This Week */}
            <div
              className="kpi-card"
              onClick={() => navigate('/projects')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F5 100%)',
                border: '1px solid #FECACA',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(239,68,68,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Due This Week</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FEF2F2', color: '#DC2626', border: '1px solid #FCA5A5', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  DEADLINE
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.deadlinesThisWeek ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#EF4444', marginTop: 4 }}>Upcoming Deadlines</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#EF4444" data={[1, 2, 3, 5, 4, 6, Math.max(1, data?.deadlinesThisWeek || 1)]} />
              </div>
            </div>

            {/* 3. Tasks In Progress */}
            <div
              className="kpi-card"
              onClick={() => navigate('/tasks')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)',
                border: '1px solid #FDE68A',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(217,119,6,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ListTodo size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Tasks In Progress</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  ACTIVE WORK
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.tasks?.pending ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#D97706', marginTop: 4 }}>Active Work Items</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#F59E0B" data={[2, 4, 3, 6, 5, 8, Math.max(1, data?.tasks?.pending || 1)]} />
              </div>
            </div>

            {/* 4. Delivered Projects */}
            <div
              className="kpi-card"
              onClick={() => navigate('/projects')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                border: '1px solid #BBF7D0',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CheckSquare size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Delivered Projects</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  COMPLETED
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.completedProjects ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A', marginTop: 4 }}>100% Completed</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#10B981" data={[1, 2, 3, 5, 7, 8, Math.max(1, data?.completedProjects || 1)]} />
              </div>
            </div>
          </div>

          {/* Assigned Projects Table */}
          <div className="card" style={{ marginBottom: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FolderKanban size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>My Assigned Projects & Completion Progress</h3>
                  <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Track milestones & deliverables</p>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')} style={{ fontSize: 12, fontWeight: 700, color: '#2563EB' }}>View All Projects</button>
            </div>
            {data?.myProjects?.length ? (
              <div className="table-wrapper" style={{ overflow: 'hidden', borderRadius: 12, border: '1px solid #F1F5F9' }}>
                <div className="table-responsive">
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Project ID & Name</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Client Name</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Deadline</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Progress (%)</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Status</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.myProjects.map((p) => (
                        <tr key={p._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0F172A' }}>{p.name}</div>
                            <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 1 }}>{p.projectId} • {p.service || 'Service'}</div>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155' }}>{p.client?.name || p.client?.company || 'N/A'}</td>
                          <td style={{ padding: '12px 16px', fontWeight: 700, color: new Date(p.deadline) < new Date() ? '#DC2626' : '#0F172A' }}>
                            {new Date(p.deadline).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 16px', width: 180 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ flex: 1, height: 6, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden' }}>
                                <div
                                  style={{
                                    width: `${p.progress || 0}%`,
                                    height: '100%',
                                    borderRadius: 4,
                                    background: p.progress === 100 ? '#10B981' : p.progress >= 50 ? '#3B82F6' : '#F59E0B'
                                  }}
                                />
                              </div>
                              <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>{p.progress || 0}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className={`badge badge-${p.status}`} style={{ fontWeight: 800, padding: '3px 8px', borderRadius: 12, fontSize: 10.5 }}>{p.status.toUpperCase()}</span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/projects/${p._id}`)} style={{ padding: '4px 10px', fontSize: 11.5, fontWeight: 700, borderRadius: 8 }}>
                              Update Progress
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 25, fontWeight: 600 }}>
                No active projects assigned to you at the moment.
              </p>
            )}
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 3. HR ROLE DASHBOARD                                                      */}
      {/* ========================================================================= */}
      {isHR && (
        <>
          {/* 4 HR KPI Cards */}
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
            {/* 1. Total Staff Members */}
            <div
              className="kpi-card"
              onClick={() => navigate('/employees')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)',
                border: '1px solid #BFDBFE',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(37,99,235,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Users size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Total Staff Members</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DBEAFE', color: '#2563EB', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  DIRECTORY
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.totalEmployees ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 4 }}>Active Company Directory</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#3B82F6" data={[2, 4, 6, 8, 9, 10, Math.max(11, data?.totalEmployees || 11)]} />
              </div>
            </div>

            {/* 2. On-Time Today */}
            <div
              className="kpi-card"
              onClick={() => navigate('/attendance')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                border: '1px solid #BBF7D0',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <UserCheck size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>On-Time Today</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  PUNCTUAL
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.onTimeToday ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A', marginTop: 4 }}>Before 10:00 AM</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#10B981" data={[1, 3, 5, 7, 8, 10, Math.max(1, data?.onTimeToday || 1)]} />
              </div>
            </div>

            {/* 3. Late Checked In */}
            <div
              className="kpi-card"
              onClick={() => navigate('/attendance')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)',
                border: '1px solid #FDE68A',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(217,119,6,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Late Checked In</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  LATE SHIFT
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.lateToday ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#D97706', marginTop: 4 }}>After 10:00 AM Shift</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#F59E0B" data={[0, 1, 2, 1, 3, 2, Math.max(1, data?.lateToday || 1)]} />
              </div>
            </div>

            {/* 4. Pending Leaves */}
            <div
              className="kpi-card"
              onClick={() => navigate('/leaves')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F5 100%)',
                border: '1px solid #FECACA',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(239,68,68,0.04)',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                justify: 'space-between',
                minHeight: 118,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <AlertTriangle size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Pending Leaves</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FEF2F2', color: '#DC2626', border: '1px solid #FCA5A5', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  REVIEW
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.pendingLeaves?.length ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#EF4444', marginTop: 4 }}>Requires Approval</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#EF4444" data={[1, 2, 1, 3, 2, 4, Math.max(1, data?.pendingLeaves?.length || 1)]} />
              </div>
            </div>
          </div>

          {/* Pending Leave Requests Card */}
          <div className="card" style={{ marginBottom: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Pending Leave Applications (Require Review)</h3>
                  <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Staff leave requests awaiting HR approval</p>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/leaves')} style={{ fontSize: 12, fontWeight: 700, color: '#2563EB' }}>All Leaves Register</button>
            </div>
            {data?.pendingLeaves?.length ? (
              <div className="table-wrapper" style={{ overflow: 'hidden', borderRadius: 12, border: '1px solid #F1F5F9' }}>
                <div className="table-responsive">
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Employee Name</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Department</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Leave Type</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Duration / Dates</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Reason</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.pendingLeaves.map((l) => (
                        <tr key={l._id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A' }}>{l.employee?.name || 'Staff'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: 11.5, fontWeight: 800, color: '#2563EB', padding: '3px 8px', borderRadius: 12, background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                              {(l.employee?.department || l.employee?.role || 'Staff').toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className="badge badge-quotation" style={{ fontWeight: 800, padding: '3px 8px', borderRadius: 12, fontSize: 10.5 }}>{l.type?.toUpperCase()}</span>
                          </td>
                          <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 13, color: '#334155' }}>
                            {new Date(l.fromDate).toLocaleDateString()} - {new Date(l.toDate).toLocaleDateString()} ({l.days} days)
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: '#64748B' }}>{l.reason}</td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button className="btn btn-primary btn-sm" onClick={() => navigate('/leaves')} style={{ padding: '4px 10px', fontSize: 11.5, fontWeight: 700, borderRadius: 8 }}>
                              Review Leave
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 25, fontWeight: 600 }}>
                No pending leave applications to review today!
              </p>
            )}
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 4. ADMIN / EXECUTIVE DASHBOARD                                            */}
      {/* ========================================================================= */}
      {isAdmin && (
        <>
          {/* 7 Executive KPI Cards (Exact Reference Match - Financials at End) */}
          <div style={{ marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Row 1: Core Operations & Lead Metrics (4 Equal Cards) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {/* 1. Total Leads */}
              <div
                className="kpi-card"
                onClick={() => navigate('/leads')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)',
                  border: '1px solid #BFDBFE',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(37,99,235,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Users size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Total Leads</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DBEAFE', color: '#2563EB', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    +{data?.leads?.newToday ?? 0} TODAY
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.leads?.total ?? 0}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#2563EB', marginTop: 4 }}>Master Inquiries</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#3B82F6" data={[110, 130, 125, 150, 172, 188, data?.leads?.total || 200]} />
                </div>
              </div>

              {/* 2. Won Leads */}
              <div
                className="kpi-card"
                onClick={() => navigate('/leads?status=won')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                  border: '1px solid #BBF7D0',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Award size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Won Leads</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    {data?.leads?.conversionRate || 0}% WIN RATE
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.leads?.wonCount ?? data?.leads?.byStatus?.find(s => s._id === 'won')?.count ?? 0}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A', marginTop: 4 }}>Closed Deals</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#10B981" data={[0, 0.1, 0.2, 0.3, 0.5, 0.8, Math.max(1, data?.leads?.wonCount || 1)]} />
                </div>
              </div>

              {/* 3. Rejected Leads */}
              <div
                className="kpi-card"
                onClick={() => navigate('/leads?status=lost')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF1F2 100%)',
                  border: '1px solid #FECDD3',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(225,29,72,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FFE4E6', color: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <XCircle size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Rejected Leads</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FFE4E6', color: '#E11D48', border: '1px solid #FECDD3', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    LOST DEALS
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.leads?.lostCount ?? data?.leads?.byStatus?.find(s => s._id === 'lost')?.count ?? 0}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#E11D48', marginTop: 4 }}>Dropped / Unqualified</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#F43F5E" data={[1, 2, 3, 5, 6, 8, data?.leads?.lostCount || 9]} />
                </div>
              </div>

              {/* 4. Active Projects */}
              <div
                className="kpi-card"
                onClick={() => navigate('/projects')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%)',
                  border: '1px solid #E9D5FF',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(124,58,237,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#F3E8FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FolderKanban size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Active Projects</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#F3E8FF', color: '#7C3AED', border: '1px solid #DDD6FE', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    {data?.projects?.completed ?? 0} COMPLETED
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.projects?.active ?? 0}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#7C3AED', marginTop: 4 }}>In Development</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#8B5CF6" data={[0.1, 0.2, 0.4, 0.6, 0.8, 1.2, Math.max(1.5, (data?.projects?.active || 0) + 1)]} />
                </div>
              </div>
            </div>

            {/* Row 2: Team Attendance & Financial Summary Cards (Placed at the very end) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {/* 5. Present Today */}
              <div
                className="kpi-card"
                onClick={() => navigate('/attendance')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                  border: '1px solid #BBF7D0',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <UserCheck size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Present Today</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    {data?.team?.onTimeToday ?? 0} ON TIME
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.team?.presentToday ?? 0} / {data?.team?.total ?? 0}</div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#16A34A', marginTop: 4 }}>Shift Attendance</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#10B981" data={[1, 2, 4, 6, 8, 10, Math.max(11, (data?.team?.total || 11))]} />
                </div>
              </div>

              {/* 6. Total Collected (Moved to End) */}
              <div
                className="kpi-card"
                onClick={() => navigate('/payments')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #F0FDF4 100%)',
                  border: '1px solid #BBF7D0',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <TrendingUp size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Total Collected</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#DCFCE7', color: '#059669', border: '1px solid #86EFAC', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    LIVE REVENUE
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', lineHeight: 1 }} title={`₹${Number(data?.finance?.totalReceived || 0).toLocaleString('en-IN')}`}>
                    {formatCurrency(data?.finance?.totalReceived)}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#059669', marginTop: 4 }}>Verified Payments</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#10B981" data={[10000, 25000, 50000, 80000, 120000, 160000, Math.max(200000, (data?.finance?.totalReceived || 0) + 200000)]} />
                </div>
              </div>

              {/* 7. Pending Balances (Moved to End) */}
              <div
                className="kpi-card"
                onClick={() => navigate('/payments')}
                style={{
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)',
                  border: '1px solid #FDE68A',
                  borderRadius: 16,
                  padding: '16px 18px',
                  boxShadow: '0 2px 8px rgba(217,119,6,0.04)',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justify: 'space-between',
                  minHeight: 118,
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CreditCard size={18} />
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Pending Balances</span>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                    INVOICE DUE
                  </span>
                </div>
                <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#D97706', lineHeight: 1 }} title={`₹${Number(data?.finance?.totalPending || 0).toLocaleString('en-IN')}`}>
                    {formatCurrency(data?.finance?.totalPending)}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: '#D97706', marginTop: 4 }}>Outstanding</div>
                </div>
                <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                  <Sparkline strokeColor="#F59E0B" data={[400000, 520000, 610000, 680000, 740000, 770000, data?.finance?.totalPending || 789000]} />
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Today Metrics Row for Admin (5 Clean Cards Exact Reference Layout) */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#64748B', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
              TODAY'S ACTION REQUIRED
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              {/* 1. Overdue Followups */}
              <div className="kpi-card" onClick={() => navigate('/leads?followup=overdue')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F5 100%)', border: '1px solid #FECACA', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(239,68,68,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FEE2E2', color: '#EF4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Clock size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FEF2F2', color: '#DC2626', border: '1px solid #FCA5A5', letterSpacing: '0.4px' }}>
                      URGENT
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#DC2626', lineHeight: 1 }}>
                    {data?.actionMetrics?.overdueFollowups ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Overdue Followups</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#EF4444', marginTop: 2 }}>Requires Immediate Call</div>
                </div>
              </div>

              {/* 2. Followups Today */}
              <div className="kpi-card" onClick={() => navigate('/leads?followup=today')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #EFF6FF 100%)', border: '1px solid #BFDBFE', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(37,99,235,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #93C5FD', letterSpacing: '0.4px' }}>
                      SCHEDULED
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#1D4ED8', lineHeight: 1 }}>
                    {data?.actionMetrics?.followupsToday ?? data?.followupsToday?.length ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Followups Today</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#2563EB', marginTop: 2 }}>Scheduled Calls</div>
                </div>
              </div>

              {/* 3. Quotation Pending */}
              <div className="kpi-card" onClick={() => navigate('/quotations?status=pending_approval')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 100%)', border: '1px solid #FDE68A', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(217,119,6,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A', letterSpacing: '0.4px' }}>
                      APPROVAL
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#B45309', lineHeight: 1 }}>
                    {data?.actionMetrics?.quotationsPending ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Quotation Pending</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#D97706', marginTop: 2 }}>Awaiting Approval</div>
                </div>
              </div>

              {/* 4. Payment Due */}
              <div className="kpi-card" onClick={() => navigate('/payments')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)', border: '1px solid #FFEDD5', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(194,65,12,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FFEDD5', color: '#C2410C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CreditCard size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5', letterSpacing: '0.4px' }}>
                      INVOICE
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#C2410C', lineHeight: 1 }}>
                    {data?.actionMetrics?.paymentDue ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Payment Due</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#C2410C', marginTop: 2 }}>Invoice Due</div>
                </div>
              </div>

              {/* 5. Lead Without Contact */}
              <div className="kpi-card" onClick={() => navigate('/leads?status=new')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF5FF 100%)', border: '1px solid #E9D5FF', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(124,58,237,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#F3E8FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PhoneCall size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#FAF5FF', color: '#6D28D9', border: '1px solid #DDD6FE', letterSpacing: '0.4px' }}>
                      FRESH
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#6D28D9', lineHeight: 1 }}>
                    {data?.actionMetrics?.leadsWithoutContact ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Lead Without Contact</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED', marginTop: 2 }}>Fresh Inquiries</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row (Matching Top Reference Card Styling) */}
          <div className="dashboard-charts-grid" style={{ marginBottom: 24 }}>
            {/* Sales & Collection Trend */}
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Sales & Collection Trend</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Daily payment collections for the last 7 days</p>
                  </div>
                </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div style={{
                        background: '#DCFCE7',
                        border: '1px solid #86EFAC',
                        color: '#059669',
                        padding: '4px 12px',
                        borderRadius: 20,
                        fontSize: 11.5,
                        fontWeight: 800,
                        whiteSpace: 'nowrap',
                        letterSpacing: '0.3px'
                      }}>
                        {(PERIOD_OPTIONS.find(p => p.value === selectedPeriod)?.badgePrefix || '7-Day')} Total: ₹{(data?.salesTrend || []).reduce((acc, curr) => acc + (curr.sales || 0), 0).toLocaleString('en-IN')}
                      </div>
                      <select
                        value={selectedPeriod}
                        onChange={(e) => handlePeriodChange(e.target.value)}
                        style={{
                          padding: '4px 10px',
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: '#1E293B',
                          background: '#F8FAFC',
                          border: '1px solid #CBD5E1',
                          borderRadius: 12,
                          cursor: 'pointer',
                          outline: 'none',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                      >
                        {PERIOD_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
              </div>
              <div style={{ height: 260 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.salesTrend || []} margin={{ top: 15, right: 15, left: 10, bottom: 5 }}>
                    <defs>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} axisLine={{ stroke: '#E2E8F0' }} />
                    <YAxis
                      stroke="#64748B"
                      fontSize={12}
                      tickLine={false}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickFormatter={formatYAxis}
                      domain={[0, dataMax => Math.max(10000, Math.ceil(dataMax / 5000) * 5000)]}
                      allowDecimals={false}
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#10B981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#salesGrad)"
                      dot={{ r: 4, fill: '#10B981', strokeWidth: 2, stroke: '#FFFFFF' }}
                      activeDot={{ r: 7, stroke: '#FFFFFF', strokeWidth: 3, fill: '#10B981' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pipeline Funnel */}
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FolderKanban size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>You Currently Have</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Live sales pipeline conversion stages</p>
                  </div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 800, padding: '4px 10px', borderRadius: 20, background: '#DCFCE7', color: '#16A34A', border: '1px solid #86EFAC', letterSpacing: '0.3px' }}>
                  {data?.leads?.conversionRate || 0}% WIN RATE
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0' }}>
                {(data?.pipelineFunnel || []).map((f) => {
                  const stageColor = getFunnelColor(f.name, f.fill);
                  return (
                    <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 140, fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                        {f.name}
                      </div>
                      <div style={{ flex: 1, background: '#F1F5F9', height: 10, borderRadius: 6, overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.max(0, Math.min(100, f.value))}%`,
                            background: stageColor,
                            height: '100%',
                            borderRadius: 6,
                            transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, minWidth: 90, textAlign: 'right' }}>
                        <span style={{ fontSize: 13.5, fontWeight: 900, color: '#0F172A' }}>
                          {f.count}
                        </span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', minWidth: 36, textAlign: 'right' }}>
                          {f.value}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sales Team & Employee Performance Breakdown (Matching Reference UI) */}
          {data?.salesPerformance && data.salesPerformance.length > 0 && (
            <div className="card" style={{ marginBottom: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Trophy size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Sales Team & Executive Performance</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Real-time lead conversion, deals won, and dropped count per sales employee</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/leads')}
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    borderRadius: 10,
                    padding: '6px 14px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#F1F5F9'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#F8FAFC'}
                >
                  View Leads Register <ChevronRight size={14} />
                </button>
              </div>

              <div className="table-wrapper" style={{ overflow: 'hidden', borderRadius: 12, border: '1px solid #F1F5F9' }}>
                <div className="table-responsive">
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Sales Executive</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Total Assigned Leads</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Won Leads (Deals Closed)</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Rejected Leads (Lost)</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Quotations Sent</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Conversion Rate</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Total Won Value (₹)</th>
                        <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.salesPerformance.map((emp, idx) => {
                        const avatarBgs = ['#EEF2FF', '#DCFCE7', '#FEF3C7', '#FFE4E6', '#F3E8FF'];
                        const avatarColors = ['#4F46E5', '#15803D', '#B45309', '#BE123C', '#6D28D9'];
                        const bg = avatarBgs[idx % avatarBgs.length];
                        const col = avatarColors[idx % avatarColors.length];

                        return (
                          <tr key={emp._id} style={{ borderBottom: '1px solid #F1F5F9', transition: 'background 0.15s' }}>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ width: 36, height: 36, borderRadius: '50%', background: bg, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                                  {emp.name?.charAt(0)?.toUpperCase() || 'S'}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, fontSize: 13.5, color: '#0F172A' }}>{emp.name}</div>
                                  <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 1 }}>{emp.email} • {emp.role?.toUpperCase()}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '12px 16px', fontWeight: 800, fontSize: 14, color: '#0F172A', textAlign: 'center' }}>
                              {emp.totalLeads}
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                              <span
                                style={{
                                  padding: '4px 10px',
                                  fontSize: 11.5,
                                  fontWeight: 800,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  borderRadius: 20,
                                  background: '#DCFCE7',
                                  color: '#166534',
                                  border: '1px solid #86EFAC'
                                }}
                              >
                                <Trophy size={13} style={{ color: '#166534', flexShrink: 0 }} />
                                {emp.wonLeads} Won
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                              <span
                                style={{
                                  padding: '4px 10px',
                                  fontSize: 11.5,
                                  fontWeight: 800,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  borderRadius: 20,
                                  background: '#FFE4E6',
                                  color: '#9F1239',
                                  border: '1px solid #FECDD3'
                                }}
                              >
                                <XCircle size={13} style={{ color: '#9F1239', flexShrink: 0 }} />
                                {emp.lostLeads} Lost
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 13, color: '#334155', textAlign: 'center' }}>
                              {emp.quotationsSent}
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ width: 64, height: 6, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden' }}>
                                  <div style={{ width: `${emp.conversionRate}%`, height: '100%', borderRadius: 4, background: emp.conversionRate >= 50 ? '#10B981' : emp.conversionRate > 0 ? '#3B82F6' : '#94A3B8' }} />
                                </div>
                                <span style={{ fontWeight: 800, fontSize: 12, color: '#0F172A' }}>{emp.conversionRate}%</span>
                              </div>
                            </td>
                            <td style={{ padding: '12px 16px', fontWeight: 900, fontSize: 14, color: '#059669' }}>
                              ₹{(emp.wonValue || 0).toLocaleString('en-IN')}
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                              <button
                                onClick={() => navigate('/leads')}
                                style={{
                                  background: '#F1F5F9',
                                  border: '1px solid #CBD5E1',
                                  color: '#334155',
                                  borderRadius: 8,
                                  padding: '4px 10px',
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = '#E2E8F0'}
                                onMouseLeave={(e) => e.currentTarget.style.background = '#F1F5F9'}
                              >
                                View Leads ↗
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Quick Action Tables & Activity */}
          <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {/* Quick Follow-ups */}
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Today's Company Follow-ups</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Scheduled calls for sales team</p>
                  </div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/leads')} style={{ fontSize: 12, fontWeight: 700, color: '#2563EB' }}>View All</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data?.followupsToday?.length ? data.followupsToday.map(f => (
                  <div key={f._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>{f.name}</div>
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>{f.company || 'Direct Client'} • Assigned: <strong style={{ color: '#0F172A' }}>{f.assignedTo?.name || 'Unassigned'}</strong></div>
                    </div>
                    <span className={`badge badge-${f.status}`} style={{ fontWeight: 800, padding: '3px 8px', borderRadius: 12, fontSize: 10.5 }}>{f.status.toUpperCase()}</span>
                  </div>
                )) : (
                  <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 20, fontWeight: 600 }}>No pending follow-ups for today</p>
                )}
              </div>
            </div>

            {/* System Activity Feed */}
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: '20px 22px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#DCFCE7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0 }}>Live System Audit Activity</h3>
                    <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Real-time user actions & logs</p>
                  </div>
                </div>
                <span style={{ fontSize: 10.5, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' }}>Real-time</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data?.recentActivity?.length ? data.recentActivity.map((act) => (
                  <div key={act._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#DCFCE7', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, flexShrink: 0 }}>
                      ✓
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{act.action} in {act.module?.toUpperCase()}</div>
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 1 }}>By {act.user?.name || 'System'} • {act.description || 'Action logged'}</div>
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8' }}>
                      {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                )) : (
                  <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 20, fontWeight: 600 }}>
                    Live system logging active.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* WFH Monitoring Agent Installer Modal */}
      <WfhAgentModal
        isOpen={isWfhModalOpen}
        onClose={() => setIsWfhModalOpen(false)}
        onConnected={() => setWfhAgentConnected(true)}
      />
    </div>
  );
}
