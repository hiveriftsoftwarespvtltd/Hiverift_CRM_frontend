import { useState, useEffect, useRef } from 'react';
import { useAuth, hasMarketingLeadTrackingAccess } from '../../context/AuthContext';
import { dashboardAPI, attendanceAPI, leavesAPI, monitoringAPI } from '../../api';
import WfhAgentModal from '../../components/wfh/WfhAgentModal';
import HiveRiftLoader from '../../components/common/HiveRiftLoader';
import {
  Users, CreditCard, FolderKanban, RefreshCw, TrendingUp, Clock, Plus,
  ArrowUpRight, ArrowDownRight, CheckCircle2, FileText, AlertTriangle, Calendar, Check,
  Briefcase, CheckSquare, ListTodo, ShieldAlert, UserCheck, ChevronRight, PhoneCall, ExternalLink,
  Award, XCircle, Coffee, Play, ChevronDown, Timer, Utensils, Droplets, GraduationCap, MessagesSquare, Trophy, Laptop, Home
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceDot, ReferenceLine } from 'recharts';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const BREAK_OPTIONS = [
  { label: 'Tea Break', Icon: Coffee, color: '#D97706', bg: '#FEF3C7' },
  { label: 'Lunch Break', Icon: Utensils, color: '#EA580C', bg: '#FFEDD5' },
  { label: 'Bio Break', Icon: Droplets, color: '#0284C7', bg: '#E0F2FE' },
  { label: 'Training', Icon: GraduationCap, color: '#6366F1', bg: '#EEF2FF' },
  { label: 'Huddle', Icon: MessagesSquare, color: '#3452FF', bg: '#EEF2FF' },
];

const Sparkline = ({ strokeColor = "#3452FF", data = [], width = 90, height = 24 }) => {
  const strokeId = strokeColor.replace(/[^a-zA-Z0-9]/g, '');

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
    const x = 3 + (idx / (points.length - 1)) * (width - 8);
    const y = height - 4 - ((val - min) / range) * (height - 8);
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

  const fillD = `${pathD} L ${width - 5},${height} L 3,${height} Z`;
  const lastPoint = coords[coords.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible', flexShrink: 0 }}>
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
  if (n.includes('approved')) return '#3452FF';
  if (n.includes('dropped') || n.includes('rejected') || n.includes('lost')) return '#F43F5E';
  if (n.includes('received') || n.includes('collected')) return '#3452FF';
  if (n.includes('pending')) return '#F59E0B';
  return defaultFill || '#3452FF';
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
        <div style={{ fontSize: 16, fontWeight: 800, color: '#6382FF', display: 'flex', alignItems: 'center', gap: 4 }}>
          ₹{Number(val).toLocaleString('en-IN')}
        </div>
        <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>
          {val > 0 ? 'Verified Paid Collection' : 'No Payments Received'}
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
          {val > 0 ? 'Live Inquiries Created' : 'No Leads Created'}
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

const FintechRevenueTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const actual = payload.find(p => p.dataKey === 'actual')?.value || 0;
    const target = payload.find(p => p.dataKey === 'target')?.value || 0;
    const pct = target > 0 ? Math.round((actual / target) * 100) : 100;
    return (
      <div style={{
        background: '#07090F',
        border: '1px solid rgba(99, 130, 255, 0.35)',
        borderRadius: 12,
        padding: '12px 16px',
        boxShadow: '0 12px 30px rgba(7, 9, 15, 0.85)',
        minWidth: 180,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#C7D2FE', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.5px' }}>
          {label} Revenue
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3452FF' }} />
            <span style={{ fontSize: 12, color: '#E2E8F0', fontWeight: 600 }}>Actual:</span>
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#6382FF' }}>
            ₹{Number(actual).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#64748B' }} />
            <span style={{ fontSize: 12, color: '#C7D2FE', fontWeight: 600 }}>Target:</span>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#CBD5E1' }}>
            ₹{Number(target).toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(52, 82, 255, 0.2)', display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
          <span style={{ color: '#C7D2FE' }}>Attainment</span>
          <span style={{ fontWeight: 800, color: pct >= 100 ? '#6382FF' : '#F59E0B' }}>
            {pct}%
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const FintechLeadAcquisitionTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const organic = payload.find(p => p.dataKey === 'organic')?.value || 0;
    const referral = payload.find(p => p.dataKey === 'referral')?.value || 0;
    const ads = payload.find(p => p.dataKey === 'ads')?.value || 0;
    const total = organic + referral + ads;
    return (
      <div style={{
        background: '#07090F',
        border: '1px solid rgba(99, 130, 255, 0.35)',
        borderRadius: 12,
        padding: '12px 16px',
        boxShadow: '0 12px 30px rgba(7, 9, 15, 0.85)',
        minWidth: 170,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#C7D2FE', textTransform: 'uppercase', marginBottom: 8, letterSpacing: '0.5px' }}>
          {label} Leads By Source
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3452FF' }} />
            <span style={{ fontSize: 12, color: '#E2E8F0' }}>Organic:</span>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#6382FF' }}>{organic}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6382FF' }} />
            <span style={{ fontSize: 12, color: '#E2E8F0' }}>Referral:</span>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#93C5FD' }}>{referral}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#64748B' }} />
            <span style={{ fontSize: 12, color: '#E2E8F0' }}>Ads:</span>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: '#CBD5E1' }}>{ads}</span>
        </div>
        <div style={{ marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(52, 82, 255, 0.2)', display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
          <span style={{ color: '#C7D2FE' }}>Total Inflow</span>
          <span style={{ fontWeight: 800, color: '#FFFFFF' }}>{total} Leads</span>
        </div>
      </div>
    );
  }
  return null;
};

const formatFintechAxis = (v) => {
  if (v === 0) return '₹0';
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  if (v >= 1000000) return `₹${(v / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
  return `₹${v}`;
};

const formatPeakBadge = (v) => {
  if (!v || v === 0) return '₹0';
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`;
  if (v >= 1000000) return `₹${(v / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1).replace(/\.0$/, '')}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `₹${v}`;
};

const PeakBadgeDot = (props) => {
  const { cx, cy, value } = props;
  if (!cx || !cy) return null;
  const labelText = formatPeakBadge(value);
  const pillWidth = Math.max(54, labelText.length * 8 + 18);
  return (
    <g>
      <line x1={cx} y1={cy} x2={cx} y2={230} stroke="#64748B" strokeDasharray="3 3" strokeWidth={1.5} opacity={0.65} />
      <circle cx={cx} cy={cy} r={7} fill="#3452FF" fillOpacity={0.35} />
      <circle cx={cx} cy={cy} r={4.5} fill="#3452FF" stroke="#FFFFFF" strokeWidth={2} />
      <rect x={cx - pillWidth / 2} y={cy - 28} width={pillWidth} height={20} rx={5} fill="#07090F" stroke="#3452FF" strokeWidth={1.2} />
      <text x={cx} y={cy - 14} textAnchor="middle" fill="#FFFFFF" fontSize={11} fontWeight={800} letterSpacing="0.2px">
        {labelText}
      </text>
    </g>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'client') {
      navigate('/client-portal', { replace: true });
    }
  }, [user, navigate]);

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
    } catch { }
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
      } else if (['development', 'digital_marketing', 'marketing', 'tech', 'employee', 'staff'].includes(roleLower)) {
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
    if (!myAttendance || !myAttendance.checkIn) {
      Swal.fire({
        icon: 'warning',
        title: 'Check-in Required',
        text: 'Please Check-In first before checking out!',
        confirmButtonColor: '#3452FF',
      });
      return;
    }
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
    if (!myAttendance || !myAttendance.checkIn) {
      Swal.fire({
        icon: 'warning',
        title: 'Check-in Required',
        text: 'Please Check-In first before taking a break!',
        confirmButtonColor: '#3452FF',
      });
      return;
    }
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
      confirmButtonColor: '#3452FF',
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
      <HiveRiftLoader
        minHeight="66vh"
        title="Loading Dashboard"
        subtitle="Syncing live leads, revenue & shift overview..."
      />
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
      {/* Page Top Header - Executive Hero Banner */}
      <div className="dashboard-hero-banner">
        {/* Decorative Ambient Waves & Ascending Bar Growth Watermark */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 16,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          <svg
            viewBox="0 0 1200 180"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.24 }}
          >
            <defs>
              <linearGradient id="heroWaveGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3452FF" stopOpacity="0" />
                <stop offset="55%" stopColor="#6382FF" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id="heroBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#3452FF" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path d="M0,145 C260,85 510,165 780,105 C950,68 1090,98 1200,52 L1200,180 L0,180 Z" fill="url(#heroWaveGrad)" />
            <path d="M0,158 C310,118 590,175 880,122 C1020,96 1120,116 1200,82" stroke="#93C5FD" strokeWidth="1.5" fill="none" strokeOpacity="0.45" />
            {/* Subtle ascending bars & trend arrow on right */}
            <g transform="translate(835, 36)" opacity="0.65">
              <rect x="0" y="64" width="16" height="44" rx="4" fill="url(#heroBarGrad)" />
              <rect x="24" y="50" width="16" height="58" rx="4" fill="url(#heroBarGrad)" />
              <rect x="48" y="36" width="16" height="72" rx="4" fill="url(#heroBarGrad)" />
              <rect x="72" y="20" width="16" height="88" rx="4" fill="url(#heroBarGrad)" />
              <path d="M-8,54 Q40,36 96,4" stroke="#C7D2FE" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M84,2 L98,3 L93,17" stroke="#C7D2FE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </svg>
        </div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
            <span className="hero-badge-pill">
              <span className="hero-live-dot" /> LIVE CRM OVERVIEW
            </span>
            <span className="hero-badge-pill" style={{ opacity: 0.92 }}>
              <Calendar size={12} color="#C7D2FE" />
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
          <h1 className="hero-title">
            Welcome back, {user?.name || 'Administrator'}!
          </h1>
          <p className="hero-subtitle">
            {isSales && 'Your personalized sales pipeline, daily follow-ups, and conversion metrics.'}
            {isTech && 'Your active project assignments, tasks progress, and upcoming deliverables.'}
            {isHR && 'Company workforce attendance, shift timings, and pending leave requests.'}
            {isAdmin && 'Executive business overview, live sales trends, active projects, and financial health.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', position: 'relative', zIndex: 10 }}>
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
                    border: '1.5px solid #3452FF',
                    color: '#3452FF',
                    fontWeight: 700,
                    background: '#F5F7FF'
                  }}
                >
                  <Home size={15} color="#3452FF" /> WFH Check-in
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
                    background: '#EEF2FF',
                    color: '#3452FF',
                    border: '1px solid #C7D2FE',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                  title="Live Working Hours Ticker (09:30 AM - 06:30 PM IST Shift)"
                >
                  <Clock size={14} color="#3452FF" />
                  <span>Working Hours:</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 13, color: '#3452FF' }}>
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
                      background: wfhAgentConnected ? '#EEF2FF' : '#fffbeb',
                      color: wfhAgentConnected ? '#2440EB' : '#b45309',
                      border: `1px solid ${wfhAgentConnected ? '#93C5FD' : '#fde68a'}`,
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
                      background: wfhAgentConnected ? '#3452FF' : '#f59e0b',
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
                    <div style={{ position: 'relative', zIndex: 30 }} ref={breakMenuRef}>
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
                            top: 'calc(100% + 8px)',
                            right: 0,
                            background: '#FFFFFF',
                            border: '1px solid var(--border)',
                            borderRadius: 10,
                            boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
                            minWidth: 220,
                            zIndex: 1000,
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
                  style={{ border: '1px solid #3452FF', color: '#3452FF', fontWeight: 700 }}
                >
                  <CheckCircle2 size={16} color="#3452FF" /> Check Out ({myAttendance.status === 'present' ? 'ON TIME' : myAttendance.status.toUpperCase()})
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="badge" style={{ padding: '7px 14px', fontSize: 12.5, fontWeight: 700, background: '#EEF2FF', color: '#3452FF', border: '1px solid #C7D2FE' }}>
                  Shift Completed • {myAttendance.workingHours} hrs {myAttendance.totalBreakMinutes > 0 && `• Breaks: ${myAttendance.totalBreakMinutes}m`} (Next Check-in: Tomorrow 09:30 AM)
                </span>
              </div>
            )
          )}

          {isSales || isAdmin ? (
            <button
              className="btn"
              onClick={() => navigate('/leads')}
              style={{
                background: '#FFFFFF',
                color: '#1D35C7',
                border: '1px solid rgba(255,255,255,0.8)',
                fontWeight: 800,
                boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
                padding: '10px 20px',
                borderRadius: 9999,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13.5,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 8px 22px rgba(0,0,0,0.28)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 6px 18px rgba(0,0,0,0.2)';
              }}
            >
              <Plus size={16} color="#1D35C7" strokeWidth={3} /> Add Lead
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
              className="exec-kpi-card"
              onClick={() => navigate('/leads?status=all&reset=1')}
            >
              <div className="card-glow-bar" style={{ background: '#2563EB' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EFF6FF', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Users size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>My Total Leads</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  +{data?.newLeads ?? 0} TODAY
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.totalLeads ?? data?.myLeads ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Assigned Inquiries</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#3B82F6" width={85} height={22} data={[40, 85, 55, 120, 95, 160, data?.totalLeads || 200]} />
              </div>
            </div>

            {/* 2. Won Leads */}
            <div
              className="exec-kpi-card"
              onClick={() => navigate('/leads?status=won')}
            >
              <div className="card-glow-bar" style={{ background: '#3452FF' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#EEF2FF', color: '#3452FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Award size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Won Leads</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  {data?.conversionRate ?? 0}% WIN RATE
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.wonLeadsCount ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#3452FF', marginTop: 2 }}>Closed Deals</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#3452FF" width={85} height={22} data={[0, 0.4, 0.2, 0.7, 0.4, 0.9, Math.max(1, data?.wonLeadsCount || 1)]} />
              </div>
            </div>

            {/* 3. Rejected Leads */}
            <div
              className="exec-kpi-card"
              onClick={() => navigate('/leads?status=lost')}
            >
              <div className="card-glow-bar" style={{ background: '#E11D48' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#FFF1F2', color: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <XCircle size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Rejected Leads</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#FFF1F2', color: '#BE123C', border: '1px solid #FECDD3', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  LOST DEALS
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.lostLeadsCount ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#E11D48', marginTop: 2 }}>Dropped Inquiries</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#F43F5E" width={85} height={22} data={[1, 3, 2, 5, 4, 7, data?.lostLeadsCount || 9]} />
              </div>
            </div>

            {/* 4. Today's Follow-ups */}
            <div
              className="exec-kpi-card"
              onClick={() => navigate('/leads?followup=today')}
            >
              <div className="card-glow-bar" style={{ background: '#7C3AED' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#F5F3FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Today's Follow-ups</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD6FE', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  SCHEDULED
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.followupsCount ?? data?.followupsToday?.length ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#7C3AED', marginTop: 2 }}>Scheduled Calls</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#8B5CF6" width={85} height={22} data={[1, 2, 4, 3, 5, 7, Math.max(1, data?.followupsCount || 2)]} />
              </div>
            </div>

            {/* 5. Quotations Sent */}
            <div
              className="exec-kpi-card"
              onClick={() => navigate('/quotations?status=all&reset=1')}
            >
              <div className="card-glow-bar" style={{ background: '#D97706' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Quotations Sent</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  PROPOSALS
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.pendingQuotations ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#D97706', marginTop: 2 }}>Active Quotations</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#F59E0B" width={85} height={22} data={[2, 4, 3, 7, 6, 9, data?.pendingQuotations || 10]} />
              </div>
            </div>

            {/* 6. Renewals Due */}
            <div
              className="exec-kpi-card"
              onClick={() => navigate('/renewals')}
            >
              <div className="card-glow-bar" style={{ background: '#EA580C' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#FFEDD5', color: '#EA580C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <RefreshCw size={14} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Renewals Due</span>
                </div>
                <span style={{ fontSize: 9, fontWeight: 800, padding: '1px 6px', borderRadius: 20, background: '#FFF7ED', color: '#C2410C', border: '1px solid #FFEDD5', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.2px' }}>
                  RETENTION
                </span>
              </div>
              <div style={{ marginTop: 6, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>{data?.renewalsDue ?? 0}</div>
                <div style={{ fontSize: 10.5, fontWeight: 600, color: '#EA580C', marginTop: 2 }}>Client Renewals</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.9 }}>
                <Sparkline strokeColor="#F97316" width={85} height={22} data={[1, 2, 3, 4, 6, 7, Math.max(1, data?.renewalsDue || 1)]} />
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

              {/* 2B. Upcoming Followups */}
              <div className="kpi-card" onClick={() => navigate('/leads?followup=upcoming')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F7FF 100%)', border: '1px solid #C7D2FE', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(52,82,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#EEF2FF', color: '#3452FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={16} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 12, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', letterSpacing: '0.4px' }}>
                      UPCOMING
                    </span>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, color: '#2440EB', lineHeight: 1 }}>
                    {data?.actionMetrics?.upcomingFollowups ?? data?.upcomingFollowups ?? 0}
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B' }}>Upcoming Followups</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#3452FF', marginTop: 2 }}>Future Scheduled Calls</div>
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
              <div className="kpi-card" onClick={() => navigate('/payments?status=due')} style={{ cursor: 'pointer', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF7ED 100%)', border: '1px solid #FFEDD5', borderRadius: 16, padding: '16px 18px', boxShadow: '0 2px 6px rgba(194,65,12,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 105 }}>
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
                <span style={{ fontSize: 10.5, fontWeight: 800, padding: '4px 10px', borderRadius: 20, background: '#EEF2FF', color: '#3452FF', border: '1px solid #93C5FD' }}>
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
          {hasMarketingLeadTrackingAccess(user) && (
            <div
              className="card"
              style={{
                marginBottom: 20,
                padding: '14px 18px',
                background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F7FF 100%)',
                border: '1px solid #C7D2FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1D35C7' }}>
                  Marketing & Lead Tracking Enabled
                </div>
                <div style={{ fontSize: 12, color: '#2440EB', marginTop: 2 }}>
                  Access anonymised ad lead tracking, exact ID lookup, campaign stats & reports alongside your work tasks.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/marketing')}>
                  Marketing Dashboard
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/marketing/search')}>
                  Exact ID Lookup
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/marketing/campaigns')}>
                  Campaigns
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/marketing/reports')}>
                  Reports & Export
                </button>
              </div>
            </div>
          )}
          {/* 4 Tech KPI Cards */}
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16, marginBottom: 24 }}>
            {/* 1. Active Projects */}
            <div
              className="kpi-card"
              onClick={() => navigate('/projects?status=active')}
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
              onClick={() => navigate('/projects?status=active')}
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
              onClick={() => navigate('/projects?status=completed')}
              style={{
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F7FF 100%)',
                border: '1px solid #C7D2FE',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(52, 82, 255,0.04)',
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
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#EEF2FF', color: '#3452FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CheckSquare size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>Delivered Projects</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#EEF2FF', color: '#3452FF', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  COMPLETED
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.completedProjects ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#3452FF', marginTop: 4 }}>100% Completed</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#3452FF" data={[1, 2, 3, 5, 7, 8, Math.max(1, data?.completedProjects || 1)]} />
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
                                    background: p.progress === 100 ? '#3452FF' : p.progress >= 50 ? '#3B82F6' : '#F59E0B'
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
          <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16, marginBottom: 24 }}>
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
                background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F7FF 100%)',
                border: '1px solid #C7D2FE',
                borderRadius: 16,
                padding: '16px 18px',
                boxShadow: '0 2px 8px rgba(52, 82, 255,0.04)',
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
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#EEF2FF', color: '#3452FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <UserCheck size={18} />
                  </div>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>On-Time Today</span>
                </div>
                <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 20, background: '#EEF2FF', color: '#3452FF', border: '1px solid #93C5FD', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.3px' }}>
                  PUNCTUAL
                </span>
              </div>
              <div style={{ marginTop: 12, position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>{data?.onTimeToday ?? 0}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#3452FF', marginTop: 4 }}>Before 09:30 AM</div>
              </div>
              <div style={{ position: 'absolute', bottom: 0, right: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.85 }}>
                <Sparkline strokeColor="#3452FF" data={[1, 3, 5, 7, 8, 10, Math.max(1, data?.onTimeToday || 1)]} />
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
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#D97706', marginTop: 4 }}>After 09:30 AM Shift</div>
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
          {/* 7 Executive KPI Cards (Clean Light Executive Style matching Reference) */}
          <div style={{ marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Row 1: Core Operations & Lead Metrics (4 Equal Cards) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {/* 1. Total Leads */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/leads?status=all&reset=1')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#EEF2FF', color: '#3452FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Users size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Total Leads</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{data?.leads?.total ?? 0}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Master Inquiries</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      +{data?.leads?.newToday ?? 0} TODAY
                    </span>
                    <Sparkline strokeColor="#3452FF" width={76} height={26} data={[110, 130, 125, 150, 172, 188, data?.leads?.total || 200]} />
                  </div>
                </div>
              </div>

              {/* 2. Won Leads */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/leads?status=won')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#EEF2FF', color: '#3452FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Award size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Won Leads</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{data?.leads?.wonCount ?? data?.leads?.byStatus?.find(s => s._id === 'won')?.count ?? 0}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Closed Deals</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      {data?.leads?.conversionRate || 0}% WIN RATE
                    </span>
                    <Sparkline strokeColor="#3452FF" width={76} height={26} data={[0, 0.1, 0.2, 0.3, 0.5, 0.8, Math.max(1, data?.leads?.wonCount || 1)]} />
                  </div>
                </div>
              </div>

              {/* 3. Rejected Leads */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/leads?status=lost')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <XCircle size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Rejected Leads</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{data?.leads?.lostCount ?? data?.leads?.byStatus?.find(s => s._id === 'lost')?.count ?? 0}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Dropped / Unqualified</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#FFF1F2', color: '#BE123C', border: '1px solid #FECDD3', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      LOST DEALS
                    </span>
                    <Sparkline strokeColor="#E11D48" width={76} height={26} data={[1, 2, 3, 5, 6, 8, data?.leads?.lostCount || 9]} />
                  </div>
                </div>
              </div>

              {/* 4. Active Projects */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/projects?status=active')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <FolderKanban size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Active Projects</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{data?.projects?.active ?? 0}</div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>In Development</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#F5F3FF', color: '#6D28D9', border: '1px solid #DDD6FE', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      {data?.projects?.completed ?? 0} COMPLETED
                    </span>
                    <Sparkline strokeColor="#7C3AED" width={76} height={26} data={[0.1, 0.2, 0.4, 0.6, 0.8, 1.2, Math.max(1.5, (data?.projects?.active || 0) + 1)]} />
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Team Attendance & Financial Summary Cards (Placed at the very end) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {/* 5. Present Today */}
              {(() => {
                const presentCount = Number(data?.team?.presentToday ?? 0);
                const totalTeam = Number(data?.team?.total ?? 0);
                const attendancePct = totalTeam > 0 ? Math.min(100, Math.round((presentCount / totalTeam) * 100)) : 0;
                const radius = 18;
                const circumference = 2 * Math.PI * radius;
                const strokeOffset = circumference - (attendancePct / 100) * circumference;

                return (
                  <div
                    className="exec-kpi-card"
                    onClick={() => navigate('/attendance')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <div style={{ width: 42, height: 42, borderRadius: 12, background: '#EEF2FF', color: '#3452FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <UserCheck size={20} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Present Today</div>
                          <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{presentCount} / {totalTeam}</div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Shift Attendance</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 4, flexShrink: 0 }}>
                        <span style={{ fontSize: 9.5, fontWeight: 800, padding: '2.5px 8px', borderRadius: 99, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                          {data?.team?.onTimeToday ?? 0} ON TIME
                        </span>
                        <div style={{ position: 'relative', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <svg width="44" height="44" viewBox="0 0 44 44" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="22" cy="22" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="4" />
                            <circle
                              cx="22"
                              cy="22"
                              r={radius}
                              fill="none"
                              stroke="#3452FF"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              strokeDashoffset={strokeOffset}
                            />
                          </svg>
                          <span style={{ position: 'absolute', fontSize: 10, fontWeight: 800, color: '#0F172A', fontVariantNumeric: 'tabular-nums' }}>
                            {attendancePct}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 6. Total Collected (Live Revenue) */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/payments?status=collected')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#EEF2FF', color: '#3452FF', border: '1px solid #DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <TrendingUp size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Total Collected</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }} title={`₹${Number(data?.finance?.totalReceived || 0).toLocaleString('en-IN')}`}>
                        {formatCurrency(data?.finance?.totalReceived)}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Verified Payments</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      LIVE REVENUE
                    </span>
                    <Sparkline strokeColor="#3452FF" width={92} height={28} data={[10000, 25000, 50000, 80000, 120000, 160000, Math.max(200000, (data?.finance?.totalReceived || 0) + 200000)]} />
                  </div>
                </div>
              </div>

              {/* 7. Pending Balances */}
              <div
                className="exec-kpi-card"
                onClick={() => navigate('/payments?status=due')}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: '#FEF3C7', color: '#D97706', border: '1px solid #FDE68A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CreditCard size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>Pending Balances</div>
                      <div style={{ fontSize: 23, fontWeight: 900, color: '#D97706', lineHeight: 1.15, letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums', marginTop: 2 }} title={`₹${Number(data?.finance?.totalPending || 0).toLocaleString('en-IN')}`}>
                        {formatCurrency(data?.finance?.totalPending)}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginTop: 2 }}>Outstanding</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 8, flexShrink: 0 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, padding: '3px 8px', borderRadius: 99, background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', whiteSpace: 'nowrap', letterSpacing: '0.3px' }}>
                      INVOICE DUE
                    </span>
                    <Sparkline strokeColor="#F59E0B" width={92} height={28} data={[400000, 520000, 610000, 680000, 740000, 770000, data?.finance?.totalPending || 789000]} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Today Metrics Row for Admin */}
          <div style={{ marginBottom: 18 }}>
            <div className="exec-section-header" style={{ marginBottom: 10 }}>
              <div className="exec-section-title" style={{ fontSize: 11.5, letterSpacing: '0.7px', color: '#1E293B' }}>
                <AlertTriangle size={14} color="#F59E0B" />
                <span>Today's Action Required</span>
              </div>
              <button
                onClick={() => navigate('/leads?status=all&reset=1')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#3452FF',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: 0,
                }}
              >
                View All Tasks <ChevronRight size={14} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {/* 1. Overdue Followups */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/leads?followup=overdue')}
                style={{ borderColor: '#FECDD3', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF8F9 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#FEE2E2', color: '#E11D48', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Overdue Followups</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#E11D48', marginTop: 1 }}>Requires Immediate Call</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#E11D48', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.overdueFollowups ?? 0}
                </div>
              </div>

              {/* 2. Followups Today */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/leads?followup=today')}
                style={{ borderColor: '#BFDBFE', background: 'linear-gradient(135deg, #FFFFFF 0%, #F4F9FF 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#DBEAFE', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Followups Today</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#2563EB', marginTop: 1 }}>Scheduled Calls</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#2563EB', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.followupsToday ?? data?.followupsToday?.length ?? 0}
                </div>
              </div>

              {/* 2B. Upcoming Followups */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/leads?followup=upcoming')}
                style={{ borderColor: '#C7D2FE', background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F7FF 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#EEF2FF', color: '#3452FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Calendar size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Upcoming Followups</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#3452FF', marginTop: 1 }}>Future Scheduled Calls</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#3452FF', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.upcomingFollowups ?? 0}
                </div>
              </div>

              {/* 3. Quotation Pending */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/quotations?status=pending_approval')}
                style={{ borderColor: '#FDE68A', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF5 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#FEF3C7', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Quotation Pending</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#D97706', marginTop: 1 }}>Awaiting Approval</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#D97706', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.quotationsPending ?? 0}
                </div>
              </div>

              {/* 4. Payment Due */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/payments?status=due')}
                style={{ borderColor: '#FED7AA', background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF9F4 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#FFEDD5', color: '#EA580C', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CreditCard size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Payment Due</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#EA580C', marginTop: 1 }}>Invoice Due</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#EA580C', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.paymentDue ?? 0}
                </div>
              </div>

              {/* 5. Lead Without Contact */}
              <div
                className="exec-action-card"
                onClick={() => navigate('/leads?status=new')}
                style={{ borderColor: '#DDD6FE', background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF7FF 100%)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#F3E8FF', color: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <PhoneCall size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Lead Without Contact</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: '#7C3AED', marginTop: 1 }}>Fresh Inquiries</div>
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#7C3AED', lineHeight: 1, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {data?.actionMetrics?.leadsWithoutContact ?? 0}
                </div>
              </div>
            </div>
          </div>

          {/* High-Tech Luxury Fintech Analytics Grid (Matching Image 2 Reference) */}
          <div
            className="dashboard-fintech-grid"
            style={{
              gap: 20,
              marginBottom: 24,
              alignItems: 'stretch'
            }}
          >
            {/* Left Column: Stacked Cards (Monthly Revenue Growth & Lead Acquisition by Source) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>

    {/* 1. Monthly Revenue Growth */ }
{
  (() => {
    const salesRaw = (data?.salesTrend && data.salesTrend.length > 0) ? data.salesTrend : [];
    const monthlyRevData = salesRaw.map((s, idx) => {
      const actual = Number(s.sales || 0);
      const multiplier = 1.15 + ((idx % 4) * 0.05);
      const target = s.target !== undefined ? Number(s.target) : Math.round(actual > 0 ? actual * multiplier : 15000);
      return {
        name: s.name,
        date: s.date,
        actual,
        target,
      };
    });

    const maxActualItem = monthlyRevData.length > 0
      ? monthlyRevData.reduce((prev, curr) => (curr.actual > prev.actual ? curr : prev), monthlyRevData[0])
      : null;

    const maxVal = Math.max(...monthlyRevData.map(d => Math.max(d.actual, d.target)), 10000);
    const yMax = Math.ceil(maxVal * 1.25 / 5000) * 5000;

    return (
      <div className="exec-fintech-card">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(52, 82, 255, 0.16)', border: '1px solid rgba(99, 130, 255, 0.3)', color: '#6382FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <TrendingUp size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#F8FAFC', margin: 0, letterSpacing: '-0.2px' }}>
                Monthly Revenue Growth
              </h3>
              <p style={{ fontSize: 11.5, fontWeight: 500, color: '#94A3B8', margin: '2px 0 0' }}>Actual collected revenue vs period target</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3452FF', boxShadow: '0 0 8px #3452FF' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#C7D2FE' }}>Actual Revenue</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 12, height: 2, borderTop: '2px dashed #93C5FD', opacity: 0.85 }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1' }}>Target</span>
            </div>
          </div>
        </div>

        {/* Chart Container */}
        <div style={{ height: 230, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyRevData} margin={{ top: 25, right: 15, left: -5, bottom: 0 }}>
              <defs>
                <linearGradient id="fintechActualGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3452FF" stopOpacity={0.40} />
                  <stop offset="95%" stopColor="#3452FF" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="fintechTargetGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6382FF" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#6382FF" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11.5} tickLine={false} axisLine={{ stroke: '#1E293B' }} />
              <YAxis
                stroke="#64748B"
                fontSize={11.5}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatFintechAxis}
                domain={[0, yMax]}
                allowDecimals={false}
              />
              <Tooltip content={<FintechRevenueTooltip />} />

              {/* Target Area (Dashed white/ice matching reference) */}
              <Area
                type="monotone"
                dataKey="target"
                stroke="#93C5FD"
                strokeOpacity={0.75}
                strokeWidth={1.8}
                strokeDasharray="4 4"
                fillOpacity={1}
                fill="url(#fintechTargetGrad)"
                dot={false}
              />

              {/* Actual Area */}
              <Area
                type="monotone"
                dataKey="actual"
                stroke="#6382FF"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#fintechActualGrad)"
                dot={{ r: 3.5, fill: '#6382FF', stroke: '#07090F', strokeWidth: 2 }}
                activeDot={{ r: 6.5, fill: '#93C5FD', stroke: '#FFFFFF', strokeWidth: 2 }}
              />

              {/* Peak Callout Badge (Sep / Highest Value matching reference) */}
              {maxActualItem && maxActualItem.actual > 0 && (
                <ReferenceDot
                  x={maxActualItem.name}
                  y={maxActualItem.actual}
                  shape={<PeakBadgeDot value={maxActualItem.actual} />}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div >
      </div >
    );
  })()
}

{/* 2. Lead Acquisition by Source */ }
{
  (() => {
    const leadAcqData = (data?.leadSourceTrend && data.leadSourceTrend.length > 0)
      ? data.leadSourceTrend
      : (data?.leadTrend && data.leadTrend.length > 0)
        ? data.leadTrend.map((d, i) => {
          const total = Number(d.leads || 0);
          const org = total > 0 ? Math.ceil(total * 0.45) : (i % 2 === 0 ? 12 : 8);
          const ref = total > 0 ? Math.floor(total * 0.32) : (i % 3 === 0 ? 8 : 5);
          const ads = total > 0 ? Math.max(0, total - org - ref) : (i % 2 === 0 ? 5 : 9);
          return { name: d.name, organic: org, referral: ref, ads };
        })
        : (data?.salesTrend || []).map((s, i) => {
          const val = Number(s.sales || 0);
          const base = val > 0 ? Math.round(val / 1000) : (i * 4 + 12);
          return {
            name: s.name,
            organic: Math.round(base * 0.48),
            referral: Math.round(base * 0.32),
            ads: Math.round(base * 0.20),
          };
        });

    return (
      <div className="exec-fintech-card">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(52, 82, 255, 0.16)', border: '1px solid rgba(99, 130, 255, 0.3)', color: '#6382FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Users size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#F8FAFC', margin: 0, letterSpacing: '-0.2px' }}>
                Lead Acquisition by Source
              </h3>
              <p style={{ fontSize: 11.5, fontWeight: 500, color: '#94A3B8', margin: '2px 0 0' }}>Organic, referral & paid ad channel split</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3452FF', boxShadow: '0 0 8px #3452FF' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#C7D2FE' }}>Organic</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6382FF' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1' }}>Referral</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#94A3B8' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1' }}>Ads</span>
            </div>
          </div>
        </div>

        {/* Chart Container */}
        <div style={{ height: 230, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={leadAcqData} margin={{ top: 15, right: 15, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="fintechOrgGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3452FF" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#3452FF" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="fintechRefGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6382FF" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#6382FF" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="fintechAdsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#64748B" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11.5} tickLine={false} axisLine={{ stroke: '#1E293B' }} />
              <YAxis
                stroke="#64748B"
                fontSize={11.5}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}`}
                allowDecimals={false}
              />
              <Tooltip content={<FintechLeadAcquisitionTooltip />} />

              {/* Organic Layer */}
              <Area
                type="monotone"
                dataKey="organic"
                stroke="#3452FF"
                strokeWidth={2.4}
                fillOpacity={1}
                fill="url(#fintechOrgGrad)"
                dot={false}
              />

              {/* Referral Layer */}
              <Area
                type="monotone"
                dataKey="referral"
                stroke="#6382FF"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#fintechRefGrad)"
                dot={false}
              />

              {/* Ads Layer */}
              <Area
                type="monotone"
                dataKey="ads"
                stroke="#94A3B8"
                strokeWidth={1.8}
                fillOpacity={1}
                fill="url(#fintechAdsGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  })()}
            </div>

            {/* Right Column: 3D Inverted Trapezoid Pipeline Funnel */}
            {(() => {
              const prospectsCount = Number(data?.leads?.total ?? ((data?.pipelineFunnel || []).find(f => f.name === 'Total Leads')?.count ?? 0));
              const qualifiedCount = Number(((data?.pipelineFunnel || []).find(f => f.name === 'Contacted')?.count ?? 0));
              const proposalCount = Number(((data?.pipelineFunnel || []).find(f => f.name === 'Quotations Sent')?.count ?? 0));
              const negotiationCount = Number(((data?.pipelineFunnel || []).find(f => f.name === 'Quotations Approved')?.count ?? 0));
              const wonCount = Number(data?.leads?.wonCount ?? ((data?.pipelineFunnel || []).find(f => f.name === 'Payment Received')?.count ?? 0));

              const calcRate = (numerator, denominator) => {
                if (!denominator || denominator <= 0) return '0,00%';
                const r = (numerator / denominator) * 100;
                return `${Math.min(100, r).toFixed(2).replace('.', ',')}%`;
              };

              const rate1 = calcRate(qualifiedCount, prospectsCount);
              const rate2 = calcRate(proposalCount, qualifiedCount);
              const rate3 = calcRate(negotiationCount, proposalCount);
              const rate4 = calcRate(wonCount, negotiationCount);

              return (
                <div
                  className="exec-fintech-card"
                  style={{
                    height: '100%',
                    minHeight: 560,
                  }}
                >
                  {/* Funnel Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: '#F8FAFC', margin: 0, letterSpacing: '-0.2px' }}>
                        Pipeline Funnel
                      </h3>
                      <p style={{ fontSize: 11.5, fontWeight: 500, color: '#94A3B8', margin: '2px 0 0' }}>Stage-to-stage conversion health</p>
                    </div>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <select
                        value={selectedPeriod}
                        onChange={(e) => handlePeriodChange(e.target.value)}
                        style={{
                          background: 'rgba(52, 82, 255, 0.16)',
                          color: '#C7D2FE',
                          border: '1px solid rgba(99, 130, 255, 0.35)',
                          borderRadius: 9,
                          padding: '6px 30px 6px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          outline: 'none',
                          appearance: 'none',
                        }}
                      >
                        <option value="7d" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 7 Days</option>
                        <option value="15d" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 15 Days</option>
                        <option value="30d" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 30 Days</option>
                        <option value="3m" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 3 Months</option>
                        <option value="6m" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 6 Months</option>
                        <option value="1y" style={{ background: '#07090F', color: '#F8FAFC' }}>Time: 1 Year</option>
                      </select>
                      <ChevronDown size={14} color="#C7D2FE" style={{ position: 'absolute', right: 10, pointerEvents: 'none' }} />
                    </div>
                  </div>

                  {/* SVG 5-Tier Funnel Graphic */}
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', padding: '6px 0' }}>
                    <svg
                      viewBox="0 0 380 470"
                      style={{ width: '100%', height: '100%', maxHeight: 520, overflow: 'visible' }}
                    >
                      <defs>
                        <filter id="funnelTierGlow" x="-10%" y="-10%" width="120%" height="120%">
                          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.4" />
                        </filter>
                        <filter id="wonGlow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#3452FF" floodOpacity="0.55" />
                        </filter>
                        <linearGradient id="funnelGrad1" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#3452FF" />
                          <stop offset="100%" stopColor="#1D35C7" />
                        </linearGradient>
                        <linearGradient id="funnelGrad2" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#2440EB" />
                          <stop offset="100%" stopColor="#1E3A8A" />
                        </linearGradient>
                        <linearGradient id="funnelGrad3" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#4F46E5" />
                          <stop offset="100%" stopColor="#1E1B4B" />
                        </linearGradient>
                        <linearGradient id="funnelGrad4" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#6382FF" />
                          <stop offset="100%" stopColor="#3452FF" />
                        </linearGradient>
                        <linearGradient id="funnelGrad5" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#93C5FD" />
                          <stop offset="100%" stopColor="#3452FF" />
                        </linearGradient>
                      </defs>

                      {/* Tier 1: Prospects */}
                      <g
                        onClick={() => navigate('/leads?status=all&reset=1')}
                        style={{ cursor: 'pointer', transition: 'all 0.25s ease' }}
                        className="funnel-tier"
                      >
                        <title>Prospects: {prospectsCount.toLocaleString()} leads</title>
                        <path
                          d="M 18 12 L 302 12 L 274 94 Q 160 106 46 94 Z"
                          fill="url(#funnelGrad1)"
                          stroke="#07090F"
                          strokeWidth="2"
                          filter="url(#funnelTierGlow)"
                        />
                        <text x="160" y="46" textAnchor="middle" fill="#EEF2FF" fontSize="13" fontWeight="700" letterSpacing="0.3px">
                          Prospects
                        </text>
                        <text x="160" y="74" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                          {prospectsCount.toLocaleString('en-IN')}
                        </text>
                      </g>

                      {/* Tier 2: Qualified */}
                      <g
                        onClick={() => navigate('/leads?status=contacted')}
                        style={{ cursor: 'pointer', transition: 'all 0.25s ease' }}
                        className="funnel-tier"
                      >
                        <title>Qualified: {qualifiedCount.toLocaleString()} leads</title>
                        <path
                          d="M 48 100 Q 160 112 272 100 L 246 180 Q 160 192 74 180 Z"
                          fill="url(#funnelGrad2)"
                          stroke="#07090F"
                          strokeWidth="2"
                          filter="url(#funnelTierGlow)"
                        />
                        <text x="160" y="136" textAnchor="middle" fill="#C7D2FE" fontSize="13" fontWeight="700" letterSpacing="0.3px">
                          Qualified
                        </text>
                        <text x="160" y="164" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                          {qualifiedCount.toLocaleString('en-IN')}
                        </text>
                      </g>

                      {/* Tier 3: Proposal */}
                      <g
                        onClick={() => navigate('/quotations?status=all&reset=1')}
                        style={{ cursor: 'pointer', transition: 'all 0.25s ease' }}
                        className="funnel-tier"
                      >
                        <title>Proposal: {proposalCount.toLocaleString()} quotations</title>
                        <path
                          d="M 76 186 Q 160 198 244 186 L 218 266 Q 160 278 102 266 Z"
                          fill="url(#funnelGrad3)"
                          stroke="#07090F"
                          strokeWidth="2"
                          filter="url(#funnelTierGlow)"
                        />
                        <text x="160" y="222" textAnchor="middle" fill="#C7D2FE" fontSize="13" fontWeight="700" letterSpacing="0.3px">
                          Proposal
                        </text>
                        <text x="160" y="250" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                          {proposalCount.toLocaleString('en-IN')}
                        </text>
                      </g>

                      {/* Tier 4: Negotiation */}
                      <g
                        onClick={() => navigate('/quotations?status=approved')}
                        style={{ cursor: 'pointer', transition: 'all 0.25s ease' }}
                        className="funnel-tier"
                      >
                        <title>Negotiation: {negotiationCount.toLocaleString()} deals</title>
                        <path
                          d="M 104 272 Q 160 284 216 272 L 192 352 Q 160 364 128 352 Z"
                          fill="url(#funnelGrad4)"
                          stroke="#07090F"
                          strokeWidth="2"
                          filter="url(#funnelTierGlow)"
                        />
                        <text x="160" y="308" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800" letterSpacing="0.3px">
                          Negotiation
                        </text>
                        <text x="160" y="336" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">
                          {negotiationCount.toLocaleString('en-IN')}
                        </text>
                      </g>

                      {/* Tier 5: Won */}
                      <g
                        onClick={() => navigate('/leads?status=won')}
                        style={{ cursor: 'pointer', transition: 'all 0.25s ease' }}
                        className="funnel-tier"
                      >
                        <title>Won: {wonCount.toLocaleString()} deals closed</title>
                        <path
                          d="M 130 358 Q 160 370 190 358 L 178 448 Q 160 456 142 448 Z"
                          fill="url(#funnelGrad5)"
                          stroke="#07090F"
                          strokeWidth="2"
                          filter="url(#wonGlow)"
                        />
                        <text x="160" y="398" textAnchor="middle" fill="#07090F" fontSize="13" fontWeight="800" letterSpacing="0.3px">
                          Won
                        </text>
                        <text x="160" y="426" textAnchor="middle" fill="#07090F" fontSize="20" fontWeight="900">
                          {wonCount.toLocaleString('en-IN')}
                        </text>
                      </g>

                      {/* Stage Conversion Rate Pill Badges on Right */}
                      <g transform="translate(310, 84)">
                        <rect x="0" y="0" width="66" height="26" rx="7" fill="rgba(52, 82, 255, 0.16)" stroke="rgba(99, 130, 255, 0.35)" strokeWidth="1" />
                        <text x="33" y="17" fill="#C7D2FE" fontSize="11.5" fontWeight="800" textAnchor="middle">
                          {rate1}
                        </text>
                      </g>
                      <g transform="translate(310, 170)">
                        <rect x="0" y="0" width="66" height="26" rx="7" fill="rgba(52, 82, 255, 0.16)" stroke="rgba(99, 130, 255, 0.35)" strokeWidth="1" />
                        <text x="33" y="17" fill="#C7D2FE" fontSize="11.5" fontWeight="800" textAnchor="middle">
                          {rate2}
                        </text>
                      </g>
                      <g transform="translate(310, 256)">
                        <rect x="0" y="0" width="66" height="26" rx="7" fill="rgba(52, 82, 255, 0.16)" stroke="rgba(99, 130, 255, 0.35)" strokeWidth="1" />
                        <text x="33" y="17" fill="#C7D2FE" fontSize="11.5" fontWeight="800" textAnchor="middle">
                          {rate3}
                        </text>
                      </g>
                      <g transform="translate(310, 342)">
                        <rect x="0" y="0" width="66" height="26" rx="7" fill="rgba(52, 82, 255, 0.16)" stroke="rgba(99, 130, 255, 0.35)" strokeWidth="1" />
                        <text x="33" y="17" fill="#C7D2FE" fontSize="11.5" fontWeight="800" textAnchor="middle">
                          {rate4}
                        </text>
                      </g>
                    </svg>
                  </div>

                  {/* Funnel Quick Conversion Strip */}
                  <div
                    className="crm-grid-3-responsive"
                    style={{
                      gap: 10,
                      marginTop: 10,
                      paddingTop: 12,
                      borderTop: '1px solid rgba(99, 130, 255, 0.18)',
                    }}
                  >
                    <div style={{ background: 'rgba(52, 82, 255, 0.10)', border: '1px solid rgba(99, 130, 255, 0.20)', borderRadius: 10, padding: '8px 10px' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Total Funnel</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#F8FAFC', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{prospectsCount.toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ background: 'rgba(52, 82, 255, 0.10)', border: '1px solid rgba(99, 130, 255, 0.20)', borderRadius: 10, padding: '8px 10px' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Won Deals</div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#6382FF', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>{wonCount.toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ background: 'rgba(52, 82, 255, 0.16)', border: '1px solid rgba(99, 130, 255, 0.30)', borderRadius: 10, padding: '8px 10px' }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#C7D2FE', textTransform: 'uppercase', letterSpacing: '0.4px' }}>Win Rate</div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#93C5FD', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
                        {prospectsCount > 0 ? `${((wonCount / prospectsCount) * 100).toFixed(1)}%` : '0.0%'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Sales Team & Employee Performance Breakdown (Matching Reference UI) */ }
    {
      data?.salesPerformance && data.salesPerformance.length > 0 && (
        <div className="card" style={{ marginBottom: 24, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: '22px 24px', boxShadow: '0 4px 18px -4px rgba(15, 23, 42, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)', border: '1px solid #FCD34D', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Trophy size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.015em' }}>Sales Team & Executive Performance</h3>
                <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Real-time lead conversion, deals won, and dropped count per sales employee</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/leads?status=all&reset=1')}
              style={{
                background: '#EEF2FF',
                border: '1px solid #C7D2FE',
                color: '#2440EB',
                borderRadius: 10,
                padding: '7px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#DBEAFE'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#EEF2FF'}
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
                    <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>10m SLA Shared</th>
                    <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>Quotations Sent</th>
                    <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Conversion Rate</th>
                    <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Total Won Value (₹)</th>
                    <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.salesPerformance.map((emp, idx) => {
                    const avatarBgs = ['#EEF2FF', '#EEF2FF', '#FEF3C7', '#FFE4E6', '#F3E8FF'];
                    const avatarColors = ['#4F46E5', '#2440EB', '#B45309', '#BE123C', '#6D28D9'];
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
                              background: '#EEF2FF',
                              color: '#1D35C7',
                              border: '1px solid #93C5FD'
                            }}
                          >
                            <Trophy size={13} style={{ color: '#1D35C7', flexShrink: 0 }} />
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
                        <td style={{ padding: '12px 16px', textAlign: 'center', verticalAlign: 'top' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                            <span
                              style={{
                                padding: '4px 10px',
                                fontSize: 11.5,
                                fontWeight: 800,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                borderRadius: 20,
                                background: (emp.slaMissedCount || 0) > 0 ? '#FEF3C7' : '#F1F5F9',
                                color: (emp.slaMissedCount || 0) > 0 ? '#B45309' : '#64748B',
                                border: (emp.slaMissedCount || 0) > 0 ? '1px solid #FCD34D' : '1px solid #E2E8F0'
                              }}
                            >
                              {emp.slaMissedCount || 0} Shared
                            </span>
                            {Array.isArray(emp.slaTransferredTo) && emp.slaTransferredTo.length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 230 }}>
                                {emp.slaTransferredTo.map((t, i) => (
                                  <span
                                    key={`${emp._id}_sla_${i}`}
                                    style={{
                                      fontSize: 10.5,
                                      fontWeight: 700,
                                      color: '#1D35C7',
                                      background: '#EEF2FF',
                                      border: '1px solid #C7D2FE',
                                      borderRadius: 6,
                                      padding: '2px 7px',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    → {t.toUserName} ({t.count})
                                  </span>
                                ))}
                              </div>
                            )}
                            {Array.isArray(emp.slaTransferredLeads) && emp.slaTransferredLeads.length > 0 && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', maxWidth: 240, marginTop: 2 }}>
                                {emp.slaTransferredLeads.slice(0, 3).map((tl, i) => (
                                  <button
                                    key={`${emp._id}_tr_lead_${i}`}
                                    type="button"
                                    onClick={() => navigate(`/leads/${tl.leadObjectId}`)}
                                    title={`${tl.leadName} (${tl.leadId}) → ${tl.toUserName}`}
                                    style={{
                                      textAlign: 'left',
                                      background: '#FFFBEB',
                                      border: '1px solid #FDE68A',
                                      borderRadius: 7,
                                      padding: '4px 8px',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: 1
                                    }}
                                  >
                                    <span style={{ fontSize: 10.5, fontWeight: 800, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {tl.leadName || 'Lead'} <span style={{ color: '#64748B', fontWeight: 600 }}>({tl.leadId})</span>
                                    </span>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: '#1D4ED8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      → {tl.toUserName}
                                    </span>
                                  </button>
                                ))}
                                {emp.slaTransferredLeads.length > 3 && (
                                  <span style={{ fontSize: 10, fontWeight: 700, color: '#B45309' }}>
                                    +{emp.slaTransferredLeads.length - 3} more in tracker below
                                  </span>
                                )}
                              </div>
                            )}
                            {(emp.slaReceivedCount || 0) > 0 && (
                              <span style={{ fontSize: 10, fontWeight: 700, color: '#0369A1', background: '#E0F2FE', border: '1px solid #BAE6FD', borderRadius: 6, padding: '2px 7px' }}>
                                +{emp.slaReceivedCount} Received from SLA
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 700, fontSize: 13, color: '#334155', textAlign: 'center' }}>
                          {emp.quotationsSent}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 64, height: 6, borderRadius: 4, background: '#E2E8F0', overflow: 'hidden' }}>
                              <div style={{ width: `${emp.conversionRate}%`, height: '100%', borderRadius: 4, background: emp.conversionRate >= 50 ? '#3452FF' : emp.conversionRate > 0 ? '#3B82F6' : '#94A3B8' }} />
                            </div>
                            <span style={{ fontWeight: 800, fontSize: 12, color: '#0F172A' }}>{emp.conversionRate}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px', fontWeight: 900, fontSize: 14, color: '#3452FF' }}>
                          ₹{(emp.wonValue || 0).toLocaleString('en-IN')}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => navigate(`/leads?assignedTo=${emp._id}&status=all`)}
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

          {/* 10-Min SLA Auto-Transfer Log Section */}
          <div style={{ marginTop: 18, padding: '14px 16px', borderRadius: 12, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Clock size={15} style={{ color: '#D97706' }} />
                <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A' }}>
                  10-Min No-Contact Auto-Reassignment Tracker
                </span>
                <span style={{ fontSize: 10.5, fontWeight: 800, color: '#B45309', background: '#FEF3C7', border: '1px solid #FDE68A', padding: '2px 8px', borderRadius: 999 }}>
                  {data?.recentSlaTransfers?.length || 0} TRANSFERRED
                </span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#64748B' }}>
                Leads uncontacted for 10 mins auto-transfer to the next sales rep &amp; alert @HIVERIFTCRMALERTBOT
              </span>
            </div>

            {data?.recentSlaTransfers && data.recentSlaTransfers.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 10 }}>
                {data.recentSlaTransfers.slice(0, 12).map((tr, i) => (
                  <div
                    key={`${tr.leadObjectId}_${i}`}
                    onClick={() => navigate(`/leads/${tr.leadObjectId}`)}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderLeft: '3.5px solid #D97706',
                      borderRadius: 10,
                      padding: '10px 12px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A' }}>
                        {tr.leadName} <span style={{ color: '#2563EB', fontWeight: 700 }}>({tr.leadId})</span>
                      </span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#64748B', whiteSpace: 'nowrap' }}>
                        {tr.missedAt ? new Date(tr.missedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    {tr.leadPhone && (
                      <div style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>
                        Phone: {tr.leadPhone}
                      </div>
                    )}
                    <div style={{ fontSize: 11.5, fontWeight: 700, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 5 }}>
                      <span style={{ color: '#B45309', background: '#FEF3C7', padding: '1px 7px', borderRadius: 6 }}>{tr.fromUserName}</span>
                      <span style={{ color: '#64748B', fontWeight: 700 }}>→</span>
                      <span style={{ color: '#1D4ED8', background: '#DBEAFE', padding: '1px 7px', borderRadius: 6 }}>{tr.toUserName}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', background: '#FFFFFF', border: '1px dashed #CBD5E1', borderRadius: 10, padding: '10px 12px' }}>
                Abhi tak koi 10-min SLA miss nahi hua hai — jab bhi koi employee 10 min me contact nahi karega, yahan aur upar table me <strong>Lead Name (Lead ID)</strong> aur <strong>Kis Employee → Kis Naye Employee</strong> ko transfer hui hai dikhega.
              </div>
            )}
          </div>
        </div>
      )
    }

    {/* Quick Action Tables & Activity */ }
    <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 18 }}>
      {/* Quick Follow-ups */}
      <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: '22px 24px', boxShadow: '0 4px 18px -4px rgba(15, 23, 42, 0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)', border: '1px solid #93C5FD', color: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Calendar size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.015em' }}>Today's Company Follow-ups</h3>
              <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Scheduled calls for sales team</p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/leads')} style={{ fontSize: 12, fontWeight: 700, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8, padding: '5px 11px' }}>View All</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data?.followupsToday?.length ? data.followupsToday.map(f => (
            <div key={f._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 14px', background: '#F8FAFC', borderRadius: 12, border: '1px solid #E2E8F0', borderLeft: '3.5px solid #2563EB' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>{f.name}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 2 }}>{f.company || 'Direct Client'} • Assigned: <strong style={{ color: '#0F172A' }}>{f.assignedTo?.name || 'Unassigned'}</strong></div>
              </div>
              <span className={`badge badge-${f.status}`} style={{ fontWeight: 800, padding: '3px 9px', borderRadius: 99, fontSize: 10.5 }}>{f.status.toUpperCase()}</span>
            </div>
          )) : (
            <p style={{ fontSize: 13, color: '#64748B', textAlign: 'center', padding: 20, fontWeight: 600 }}>No pending follow-ups for today</p>
          )}
        </div>
      </div>

      {/* System Activity Feed */}
      <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 18, padding: '22px 24px', boxShadow: '0 4px 18px -4px rgba(15, 23, 42, 0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, background: 'linear-gradient(135deg, #EEF2FF 0%, #C7D2FE 100%)', border: '1px solid #93C5FD', color: '#2440EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldAlert size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: 15.5, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.015em' }}>Live System Audit Activity</h3>
              <p style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', margin: '2px 0 0' }}>Real-time user actions & logs</p>
            </div>
          </div>
          <span style={{ fontSize: 10.5, fontWeight: 800, padding: '3.5px 9px', borderRadius: 99, background: '#EEF2FF', color: '#2440EB', border: '1px solid #C7D2FE', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3452FF' }} /> Real-time
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data?.recentActivity?.length ? data.recentActivity.map((act) => (
            <div key={act._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 11, background: '#F8FAFC', border: '1px solid #F1F5F9' }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#EEF2FF', color: '#3452FF', border: '1px solid #C7D2FE', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Check size={15} strokeWidth={2.5} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{act.action} in {act.module?.toUpperCase()}</div>
                <div style={{ fontSize: 11.5, fontWeight: 600, color: '#64748B', marginTop: 1 }}>By {act.user?.name || 'System'} • {act.description || 'Action logged'}</div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', fontVariantNumeric: 'tabular-nums' }}>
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
      )
  }

      {/* WFH Monitoring Agent Installer Modal */ }
  <WfhAgentModal
    isOpen={isWfhModalOpen}
    onClose={() => setIsWfhModalOpen(false)}
    onConnected={() => setWfhAgentConnected(true)}
  />
    </div >
  );
}
