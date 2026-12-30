import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Swal from 'sweetalert2';
import {
  ArrowRight,
  ArrowUp,
  X,
  ChevronDown,
  Play,
  Maximize2,
  CheckCircle2,
  Layers,
  Zap,
  MessageSquare,
  Clock,
  Coffee,
  FileText,
  Kanban,
  CreditCard,
  Laptop,
  BarChart3,
  RefreshCw,
  LayoutDashboard,
  TrendingUp,
  PhoneCall,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Menu,
} from 'lucide-react';

const PARTICLES = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  size: (i % 4) + 3,
  left: `${(i * 3.6 + 2) % 96}%`,
  top: `${(i * 5.8 + 3) % 96}%`,
  duration: `${(i % 5) + 4}s`,
  delay: `${(i % 4) * 0.6}s`,
}));

const MARQUEE_ITEMS = [
  { icon: Zap, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.14)', text: 'Omnichannel Lead Capture & Inflow' },
  { icon: MessageSquare, color: '#6382FF', bg: 'rgba(99, 130, 255, 0.14)', text: '1-Click Direct WhatsApp Sync' },
  { icon: Clock, color: '#3452FF', bg: 'rgba(52, 82, 255, 0.14)', text: '09:30 AM - 06:30 PM IST Shift Engine' },
  { icon: Coffee, color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.14)', text: '60-Minute Enforced Daily Break Policy' },
  { icon: FileText, color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.14)', text: 'Instant GST Quotations & Proposals' },
  { icon: Kanban, color: '#6382FF', bg: 'rgba(99, 130, 255, 0.14)', text: '5-Stage Visual Kanban Sales Pipeline' },
  { icon: CreditCard, color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.14)', text: '3-Tier Milestone & Invoice Splits' },
  { icon: Laptop, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.14)', text: 'Silent WFH Native Desktop Agent' },
  { icon: BarChart3, color: '#6382FF', bg: 'rgba(99, 130, 255, 0.14)', text: 'Executive C-Suite Revenue Cockpit' },
  { icon: RefreshCw, color: '#FB7185', bg: 'rgba(251, 113, 133, 0.14)', text: 'Automated 30-Day Renewal Watchdogs' },
];

const DEMO_TABS = [
  {
    id: 'dashboard',
    title: 'Executive Analytics',
    icon: LayoutDashboard,
    badge: 'C-SUITE COCKPIT',
    image: '/demo-dashboard.jpg',
    headline: 'Real-Time Revenue, Deal Conversion & Shift Health',
    description:
      'Empowers CEOs and Super Admins with high-velocity visibility across business financials, live sales funnels, and workforce attendance in a single command center.',
    points: [
      {
        title: 'Live Revenue & 7-Day Trend',
        desc: 'Interactive area graphs tracking daily verified payment receipts and revenue projections.',
      },
      {
        title: 'Pipeline Conversion Funnel',
        desc: 'Real-time progression from prospects (8,940) to qualified, proposals, and won deals (1,688).',
      },
      {
        title: 'Shift Attendance Ticker',
        desc: 'Live company shift monitoring tracking 96.8% shift compliance and working hours.',
      },
      {
        title: 'Executive Urgency Alerts',
        desc: 'Instant counters for overdue follow-ups, pending approvals, and invoice due dates.',
      },
    ],
    metrics: [
      { val: '₹25M+', label: 'Pipeline Tracked' },
      { val: '82%', label: 'Win Rate' },
      { val: '99.8%', label: 'Shift Sync' },
    ],
  },
  {
    id: 'pipeline',
    title: 'Sales & WhatsApp CRM',
    icon: TrendingUp,
    badge: 'SALES VELOCITY',
    image: '/demo-pipeline.jpg',
    headline: 'Visual Kanban Deal Board with Single-Click WhatsApp',
    description:
      'Eliminate lost inquiries with an end-to-end sales board. Telecallers dial with one click, trigger WhatsApp conversations, and convert leads into high-ticket contracts.',
    points: [
      {
        title: 'Automated 5-Stage Kanban',
        desc: 'New Leads → Contacted → Proposal Sent → Negotiation → Deals Won with drag-and-drop velocity.',
      },
      {
        title: 'Direct WhatsApp Sync',
        desc: 'Open WhatsApp chats instantly, dispatch pre-approved templates, and log call outcomes.',
      },
      {
        title: 'Scheduled Follow-Up Reminders',
        desc: 'Audio-visual alert queue ensuring zero missed client calls or delayed pitches.',
      },
      {
        title: 'Sales Rep Leaderboard',
        desc: 'Track won values, quotations dispatched, and conversion rates across sales reps.',
      },
    ],
    metrics: [
      { val: '3.4x', label: 'Faster Closing' },
      { val: '100%', label: 'Follow-Up Rate' },
      { val: '< 2m', label: 'Quick Dialing' },
    ],
  },
  {
    id: 'wfh',
    title: 'Workforce & WFH Intelligence',
    icon: Laptop,
    badge: 'OPERATIONS & HR',
    image: '/demo-wfh.jpg',
    headline: '9:30 AM - 6:30 PM Shift Sync & Silent Desktop Monitoring',
    description:
      'Ensure complete workforce discipline with automated IST shift timers, strict 60-minute daily break limits (Tea, Lunch, Bio, Huddle), and a native desktop monitoring agent.',
    points: [
      {
        title: 'Live Working Hours Ticker',
        desc: 'Monitors standard 8-hour shift compliance with real-time countdown and overtime tracking.',
      },
      {
        title: 'Break Controls (60m Max)',
        desc: 'Enforces daily break limits across 5 categories with automated alerts when exceeded.',
      },
      {
        title: 'Silent WFH Desktop Agent',
        desc: 'Desktop agent heartbeat verifying workstation pairing, active minutes, and idle states.',
      },
      {
        title: 'Leave & Attendance Approvals',
        desc: 'Integrated leave ledger, late-mark penalty rules, and monthly payroll summaries.',
      },
    ],
    metrics: [
      { val: '60 Min', label: 'Max Break Cap' },
      { val: '99.9%', label: 'Agent Uptime' },
      { val: '100%', label: 'Shift Visibility' },
    ],
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Lead Capture & Telecalling',
    subtitle: 'OMNICHANNEL INFLOW',
    icon: PhoneCall,
    color: '#3B82F6',
    bg: '#EFF6FF',
    summary:
      'Inquiries from Web forms, WhatsApp API, and Ads land automatically in the lead hopper. Telecallers dial with 1-click and record call outcomes.',
  },
  {
    num: '02',
    title: 'Instant GST Quotations',
    subtitle: 'PROPOSAL ENGINE',
    icon: FileText,
    color: '#D97706',
    bg: '#FEF3C7',
    summary:
      'Sales reps generate professional PDF quotations in under 2 minutes with itemized taxes and discounts, sending directly via WhatsApp.',
  },
  {
    num: '03',
    title: 'Visual Kanban Deal Closing',
    subtitle: 'SALES VELOCITY',
    icon: TrendingUp,
    color: '#3452FF',
    bg: '#EEF2FF',
    summary:
      'Drag-and-drop deals across 5 pipeline stages. Receive automated sound reminders for scheduled client follow-ups.',
  },
  {
    num: '04',
    title: 'Operations & Sprint Delivery',
    subtitle: 'PROJECT DISCIPLINE',
    icon: Laptop,
    color: '#8B5CF6',
    bg: '#F5F3FF',
    summary:
      'Won deals instantly transform into managed delivery projects. Assign developers, define sprint milestones, and track tasks.',
  },
  {
    num: '05',
    title: 'WFH Tracking & Payroll Sync',
    subtitle: 'HR & REVENUE HEALTH',
    icon: Clock,
    color: '#EC4899',
    bg: '#FDF2F8',
    summary:
      '09:30 AM - 06:30 PM shift hours, 60-minute break enforcement, desktop telemetry, milestone payment collection, and contract renewals.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does the 09:30 AM to 06:30 PM shift attendance system work?',
    a: 'Employees check in via the web portal or paired desktop agent. HiveRift records exact IST login times, tracks standard 8-hour shift compliance, flags late marks automatically, and records overtime for monthly payroll summaries.',
  },
  {
    q: 'What is the 60-Minute Daily Break Limit policy?',
    a: 'HiveRift allows employees to record Tea, Lunch, Bio, or Huddle breaks. The system maintains an aggregated break counter capped at 60 minutes per day. If an employee exceeds 60 minutes, visual warnings trigger and HR/Team Leads receive an instant notification.',
  },
  {
    q: 'Can our telecallers send WhatsApp messages directly from the CRM?',
    a: 'Yes! HiveRift features single-click WhatsApp API & Web integration. Sales reps can click the WhatsApp icon on any lead card to open the conversation with pre-filled proposal templates without leaving the platform.',
  },
  {
    q: 'How does the WFH Silent Desktop Monitoring Agent work?',
    a: 'The desktop agent sends a secure background heartbeat every 60 seconds, recording active workstation status, idle durations, and connection health without compromising employee privacy.',
  },
  {
    q: 'Is HiveRift customizable for our specific business roles?',
    a: 'Yes, HiveRift includes 5 pre-configured enterprise role profiles (Super Admin, Sales Manager, Telecaller, Developer/Employee, and HR Operations) with granular view and permission boundaries.',
  },
];

export default function HomePage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previewImage, setPreviewImage] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Right-Side Slide-in Login Drawer State
  const [loginDrawerOpen, setLoginDrawerOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keyboard Escape listener to close Login Drawer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && loginDrawerOpen) {
        setLoginDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loginDrawerOpen]);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenLogin = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      setLoginDrawerOpen(true);
    }
  };

  const handleDrawerSubmit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!loginEmail) err.email = 'Email Address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail)) err.email = 'Please enter a valid email';
    if (!loginPassword) err.password = 'Password is required';
    setLoginErrors(err);
    if (Object.keys(err).length > 0) return;

    setLoginLoading(true);
    try {
      const userData = await login(loginEmail, loginPassword);
      setLoginDrawerOpen(false);
      await Swal.fire({
        icon: 'success',
        title: `Welcome back, ${userData.name}!`,
        text: `Role: ${userData.role?.toUpperCase()}`,
        timer: 1500,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || (err.message?.includes('Network Error') || !err.response
        ? 'Cannot reach backend server. Please verify backend is running on http://localhost:5000'
        : 'Authentication failed. Please verify credentials.');
      Swal.fire({
        icon: 'error',
        title: 'Sign In Failed',
        text: msg,
        confirmButtonColor: '#3452FF',
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const currentTab = DEMO_TABS.find((t) => t.id === activeTab) || DEMO_TABS[0];

  return (
    <div
      className="home-page-root"
      style={{
        minHeight: '100vh',
        width: '100%',
        maxWidth: '100vw',
        background: '#07090F',
        color: '#FFFFFF',
        fontFamily: "'Plus Jakarta Sans', Inter, system-ui, sans-serif",
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      <style>{`
        @keyframes floatParticle {
          0% { transform: translateY(0px) scale(0.85); opacity: 0.2; }
          50% { transform: translateY(-40px) scale(1.15); opacity: 0.85; }
          100% { transform: translateY(-80px) scale(0.85); opacity: 0.2; }
        }
        @keyframes subtlePulse {
          0%, 100% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.1); opacity: 0.65; }
        }
        @keyframes liveGlow {
          0%, 100% { transform: scale(0.95); opacity: 0.8; box-shadow: 0 0 8px #6382FF; }
          50% { transform: scale(1.25); opacity: 1; box-shadow: 0 0 18px #6382FF, 0 0 30px #3452FF; }
        }
        @keyframes floatBadge1 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(1.5deg); }
        }
        @keyframes floatBadge2 {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(12px) rotate(-1.5deg); }
        }
        @keyframes marqueeScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes laserFlow {
          0% { left: -30%; opacity: 0; }
          40% { opacity: 1; }
          80% { opacity: 1; }
          100% { left: 110%; opacity: 0; }
        }
        @keyframes tabFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeInBackdrop {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        section[id] {
          scroll-margin-top: 75px;
        }

        .hero-master-title {
          font-size: clamp(28px, 3.6vw, 46px);
          font-weight: 800;
          line-height: 1.14;
          letter-spacing: -0.035em;
          color: #FFFFFF;
          margin: 0 auto 10px;
          max-width: 860px;
          text-shadow: 0 4px 24px rgba(0, 0, 0, 0.6);
          position: relative;
          z-index: 2;
        }

        .hero-gradient-text {
          background: linear-gradient(135deg, #C7D2FE 0%, #6382FF 40%, #3452FF 75%, #2440EB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: inline-block;
          filter: drop-shadow(0 0 25px rgba(52, 82, 255, 0.45));
        }

        .hero-subtext {
          font-size: clamp(13.5px, 1.35vw, 15.5px);
          line-height: 1.55;
          color: rgba(226, 232, 240, 0.78);
          max-width: 660px;
          margin: 0 auto 18px;
          font-weight: 400;
          letter-spacing: -0.01em;
          position: relative;
          z-index: 2;
        }

        .nav-anchor {
          color: rgba(255, 255, 255, 0.75);
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .nav-anchor:hover {
          color: #6382FF;
          background: rgba(255, 255, 255, 0.08);
        }

        .cta-primary {
          background: linear-gradient(135deg, #3452FF 0%, #2440EB 100%);
          color: #FFFFFF;
          border: 1px solid rgba(147, 197, 253, 0.45);
          border-radius: 12px;
          padding: 10px 22px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 0 0 1px rgba(52, 82, 255, 0.35), 0 8px 24px -4px rgba(52, 82, 255, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25);
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          text-decoration: none;
        }
        .cta-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 0 1px rgba(99, 130, 255, 0.65), 0 12px 30px -4px rgba(52, 82, 255, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }

        .cta-secondary {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #F8FAFC;
          border-radius: 12px;
          padding: 10px 20px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.1);
          transition: all 0.25s ease;
          text-decoration: none;
        }
        .cta-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.3);
          color: #FFFFFF;
          transform: translateY(-2px);
        }

        .demo-pill-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 24px;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.04);
          color: rgba(255, 255, 255, 0.7);
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .demo-pill-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #FFFFFF;
          border-color: rgba(52, 82, 255, 0.5);
          transform: translateY(-1px);
        }
        .demo-pill-btn.active {
          background: linear-gradient(135deg, rgba(52, 82, 255, 0.34) 0%, rgba(36, 64, 235, 0.22) 100%);
          border-color: #3452FF;
          color: #FFFFFF;
          box-shadow: 0 8px 26px rgba(52, 82, 255, 0.38);
        }

        .timeline-step-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 26px 22px;
          transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }
        .timeline-step-card:hover {
          transform: translateY(-6px);
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(52, 82, 255, 0.55);
          box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.6), 0 0 25px rgba(52, 82, 255, 0.22);
        }

        .marquee-track {
          display: flex;
          gap: 20px;
          animation: marqueeScroll 28s linear infinite;
          width: max-content;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }

        /* Right-Side Login Drawer Styling */
        .login-drawer-panel {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          max-width: 480px;
          height: 100vh;
          background: linear-gradient(180deg, rgba(11, 16, 32, 0.98) 0%, rgba(7, 9, 15, 0.99) 100%);
          backdrop-filter: blur(28px);
          -webkit-backdrop-filter: blur(28px);
          border-left: 1.5px solid rgba(99, 130, 255, 0.4);
          box-shadow: -20px 0 80px rgba(0, 0, 0, 0.85), -8px 0 35px rgba(52, 82, 255, 0.25);
          z-index: 2000;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          animation: slideInRight 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          box-sizing: border-box;
          padding: 32px 36px 40px;
        }
        .login-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.68);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 1999;
          animation: fadeInBackdrop 0.25s ease forwards;
        }

        .home-nav-inner {
          max-width: 1240px;
          width: 100%;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          box-sizing: border-box;
        }
        .home-nav-links {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .home-mobile-menu-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 9px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          cursor: pointer;
          flex-shrink: 0;
        }
        .home-mobile-drawer {
          position: fixed;
          top: 60px;
          left: 0;
          right: 0;
          z-index: 999;
          background: rgba(11, 16, 32, 0.98);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(99, 130, 255, 0.25);
          padding: 12px 16px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
        }
        .home-hero-badge-top {
          position: absolute;
          top: -12px;
          right: 20px;
          animation: floatBadge1 4s ease-in-out infinite;
          z-index: 20;
        }
        .home-hero-badge-bottom {
          position: absolute;
          bottom: -12px;
          left: 20px;
          animation: floatBadge2 4.6s ease-in-out infinite 0.5s;
          z-index: 20;
        }
        .home-footer-grid {
          display: grid;
          grid-template-columns: minmax(260px, 1.4fr) repeat(3, minmax(150px, 1fr));
          gap: 36px;
          padding-bottom: 36px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .home-demo-card {
          padding: 32px;
        }
        .home-cta-banner {
          padding: 54px 40px;
        }
        @media (max-width: 900px) {
          .home-nav-links {
            display: none !important;
          }
          .home-mobile-menu-btn {
            display: inline-flex;
          }
          .home-laser-track {
            display: none !important;
          }
          .home-footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 24px;
          }
        }
        @media (max-width: 768px) {
          .home-nav-inner {
            padding: 0 12px;
          }
          .home-hero-logo {
            height: 30px !important;
          }
          .home-nav-cta {
            padding: 7px 12px !important;
            font-size: 12px !important;
            white-space: nowrap !important;
          }
          .home-hero-badge-top,
          .home-hero-badge-bottom {
            position: static !important;
            animation: none !important;
            margin: 10px auto 0 !important;
            width: 100% !important;
            max-width: 340px;
            box-sizing: border-box;
            justify-content: space-between;
          }
          .home-demo-card {
            padding: 18px 14px;
            border-radius: 18px !important;
          }
          .demo-pill-btn {
            padding: 9px 14px;
            font-size: 13px;
            width: 100%;
            justify-content: center;
          }
          .home-cta-banner {
            padding: 30px 18px;
          }
          .login-drawer-panel {
            padding: 22px 18px 28px;
            height: 100dvh;
          }
        }
        @media (max-width: 560px) {
          .home-footer-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
          }
        }
      `}</style>

      {/* Floating Ambient Background Particles & Radial Lights */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.07,
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%233452FF' fill-opacity='1'%3E%3Cpath d='M19 19v-6h2v6h6v2h-6v6h-2v-6h-6v-2h6z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '-15%',
            left: '25%',
            width: 850,
            height: 850,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(52, 82, 255, 0.25) 0%, rgba(52, 82, 255, 0.08) 60%, transparent 80%)',
            filter: 'blur(90px)',
            animation: 'subtlePulse 9s infinite ease-in-out',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '45%',
            right: '-8%',
            width: 700,
            height: 700,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(52, 82, 255, 0.2) 0%, transparent 70%)',
            filter: 'blur(90px)',
            animation: 'subtlePulse 11s infinite ease-in-out 3s',
          }}
        />
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: '#6382FF',
              boxShadow: '0 0 10px #3452FF, 0 0 20px #3452FF',
              animation: `floatParticle ${p.duration} infinite ease-in-out ${p.delay}`,
            }}
          />
        ))}
      </div>

      {/* Top Fixed Sticky Navigation Bar */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          width: '100%',
          zIndex: 1000,
          background: 'rgba(7, 9, 15, 0.94)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(99, 130, 255, 0.14)',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div className="home-nav-inner">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <img
              src="/logo-light.png"
              alt="HiveRift"
              className="home-hero-logo"
              style={{
                height: 36,
                width: 'auto',
                filter: 'drop-shadow(0 0 14px rgba(52, 82, 255, 0.45))',
              }}
            />
          </Link>

          <div className="home-nav-links">
            <button
              onClick={() => scrollToSection('overview')}
              className="nav-anchor"
              style={{ background: 'transparent', border: 'none' }}
            >
              Overview
            </button>
            <button
              onClick={() => scrollToSection('demo')}
              className="nav-anchor"
              style={{ background: 'transparent', border: 'none' }}
            >
              Product Demo
            </button>
            <button
              onClick={() => scrollToSection('process')}
              className="nav-anchor"
              style={{ background: 'transparent', border: 'none' }}
            >
              5-Step Process
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="nav-anchor"
              style={{ background: 'transparent', border: 'none' }}
            >
              FAQ
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            {user ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="cta-primary home-nav-cta"
                style={{ padding: '8px 18px', fontSize: 13, whiteSpace: 'nowrap' }}
              >
                Go to Dashboard <ArrowRight size={14} />
              </button>
            ) : (
              <button
                onClick={handleOpenLogin}
                className="cta-primary home-nav-cta"
                style={{ padding: '8px 18px', fontSize: 13, whiteSpace: 'nowrap' }}
              >
                Sign In to Portal <ArrowRight size={14} />
              </button>
            )}
            <button
              type="button"
              className="home-mobile-menu-btn"
              onClick={() => setMobileNavOpen((p) => !p)}
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileNavOpen && (
        <div className="home-mobile-drawer">
          {[
            { label: 'Overview', id: 'overview' },
            { label: 'Product Demo', id: 'demo' },
            { label: '5-Step Process', id: 'process' },
            { label: 'FAQ', id: 'faq' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                scrollToSection(item.id);
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 10,
                padding: '10px 14px',
                color: '#FFFFFF',
                fontSize: 13.5,
                fontWeight: 700,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* 1. Hero Overview Section */}
      <section
        id="overview"
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1240,
          margin: '0 auto',
          padding: '84px 20px 20px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '5%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '85%',
            maxWidth: 750,
            height: 320,
            background:
              'radial-gradient(ellipse at center, rgba(52, 82, 255, 0.28) 0%, rgba(36, 64, 235, 0.10) 50%, transparent 75%)',
            filter: 'blur(70px)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        <h1 className="hero-master-title">
          The All-in-One CRM & <br />
          <span className="hero-gradient-text">Workforce Operating System</span>
        </h1>

        <p className="hero-subtext">
          Streamline omnichannel sales pipelines, 1-click WhatsApp telecalling, GST proposals, and 9:30 AM – 6:30 PM employee shift attendance in one unified command center.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            flexWrap: 'wrap',
            marginBottom: 20,
            position: 'relative',
            zIndex: 2,
          }}
        >
          <button onClick={() => scrollToSection('demo')} className="cta-primary">
            <Play size={15} /> Explore Live Product Tour
          </button>
          <button onClick={handleOpenLogin} className="cta-secondary">
            Sign In to Workspace <ArrowRight size={14} />
          </button>
        </div>

        {/* Hero Central Mockup Display with Live Badges */}
        <div
          style={{
            position: 'relative',
            maxWidth: 880,
            margin: '14px auto 0',
            borderRadius: 20,
            padding: '8px',
            background: 'linear-gradient(180deg, rgba(52, 82, 255, 0.45) 0%, rgba(255, 255, 255, 0.05) 100%)',
            boxShadow: '0 24px 60px -10px rgba(0, 0, 0, 0.8), 0 0 50px rgba(52, 82, 255, 0.28)',
          }}
        >
          <div
            style={{
              borderRadius: 15,
              overflow: 'hidden',
              position: 'relative',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: '#0B1020',
            }}
          >
            <img
              src="/demo-dashboard.jpg"
              alt="HiveRift Executive Dashboard"
              style={{
                width: '100%',
                maxHeight: 'min(490px, 52vh)',
                height: 'auto',
                display: 'block',
                objectFit: 'contain',
              }}
            />
          </div>

          {/* Floating Badge 1 - Live Deal Won */}
          <div
            className="home-hero-badge-top"
            style={{
              background: 'rgba(11, 16, 32, 0.94)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 130, 255, 0.45)',
              borderRadius: 14,
              padding: '7px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.7), 0 0 20px rgba(52, 82, 255, 0.25)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#6382FF',
                boxShadow: '0 0 10px #6382FF',
                animation: 'liveGlow 1.8s infinite',
              }}
            />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#C7D2FE', letterSpacing: '0.4px' }}>
                LIVE DEAL WON
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 900, color: '#FFFFFF' }}>
                ₹4,50,000 • Apex Global
              </div>
            </div>
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 800,
                padding: '2px 7px',
                borderRadius: 10,
                background: 'rgba(52, 82, 255, 0.22)',
                color: '#6382FF',
                border: '1px solid #3452FF',
              }}
            >
              CLOSED
            </span>
          </div>

          {/* Floating Badge 2 - Shift Sync */}
          <div
            className="home-hero-badge-bottom"
            style={{
              background: 'rgba(11, 16, 32, 0.94)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(99, 130, 255, 0.45)',
              borderRadius: 14,
              padding: '7px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.7), 0 0 20px rgba(52, 82, 255, 0.25)',
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'rgba(52, 82, 255, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(52, 82, 255, 0.3)',
              }}
            >
              <Clock size={15} color="#6382FF" />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: '#C7D2FE', letterSpacing: '0.4px' }}>
                9:30 AM - 6:30 PM SHIFT SYNC
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 900, color: '#FFFFFF' }}>
                99.8% On-Time Check-In Active
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee Banner Ticker */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          overflow: 'hidden',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(52, 82, 255, 0.03)',
          padding: '18px 0',
          marginTop: 20,
        }}
      >
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '7px 18px',
                  borderRadius: 30,
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.09)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    background: item.bg,
                    color: item.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <IconComp size={14} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255, 255, 255, 0.88)' }}>
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Pillars Fast Metric Strip */}
      <section
        style={{
          position: 'relative',
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.015)',
          padding: '38px 24px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 24,
          }}
        >
          {[
            { num: '3.4x', title: 'Faster Deal Conversion', desc: 'Integrated WhatsApp telecalling' },
            { num: '99.8%', title: 'Shift Attendance Sync', desc: 'Automated 9:30 AM - 6:30 PM check-in' },
            { num: '< 2 Mins', title: 'Instant Quotation PDF', desc: 'Itemized GST & single-click export' },
            { num: '0%', title: 'Unmanaged Client Churn', desc: 'Automated 30-day renewal alerts' },
          ].map((item, idx) => (
            <div key={idx} style={{ textAlign: 'center', padding: '10px' }}>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: '#6382FF',
                  letterSpacing: '-0.03em',
                  lineHeight: 1.1,
                  marginBottom: 6,
                }}
              >
                {item.num}
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: '#FFFFFF', marginBottom: 2 }}>
                {item.title}
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.55)', fontWeight: 500 }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Interactive Product Demo Tour & Real UI Photos */}
      <section
        id="demo"
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1240,
          margin: '0 auto',
          padding: '90px 24px 70px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 14px',
              borderRadius: 20,
              background: 'rgba(52, 82, 255, 0.15)',
              color: '#6382FF',
              fontSize: 11.5,
              fontWeight: 800,
              letterSpacing: '0.5px',
              marginBottom: 14,
            }}
          >
            <Play size={14} /> INTERACTIVE PRODUCT TOUR & REAL UI PHOTOS
          </div>
          <h2 style={{ fontSize: 'clamp(24px, 4.5vw, 40px)', fontWeight: 900, margin: '0 0 14px 0', letterSpacing: '-0.03em' }}>
            Built for Real Operations. Inspect Every Screen.
          </h2>
          <p
            style={{
              fontSize: 16.5,
              color: 'rgba(255, 255, 255, 0.72)',
              maxWidth: 660,
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Click through the core functional modules below to see real screenshots of the executive dashboards, Kanban pipelines, and shift monitoring agents.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 38 }}>
          {DEMO_TABS.map((tab) => {
            const IconC = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                className={`demo-pill-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <IconC size={18} color={isActive ? '#6382FF' : 'rgba(255,255,255,0.7)'} />
                <span>{tab.title}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Container */}
        <div
          className="home-demo-card"
          style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(52, 82, 255, 0.35)',
            borderRadius: 24,
            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.6), 0 0 45px rgba(52, 82, 255, 0.18)',
            animation: 'tabFadeIn 0.35s ease-out forwards',
          }}
        >
          {/* Header row with headline and Fullscreen Zoom Button */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 22,
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              marginBottom: 26,
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 900, margin: 0, color: '#FFFFFF' }}>
                {currentTab.headline}
              </h3>
              <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.68)', margin: '6px 0 0', maxWidth: 740 }}>
                {currentTab.description}
              </p>
            </div>
            <button
              onClick={() => setPreviewImage(currentTab.image)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
                borderRadius: 10,
                padding: '9px 18px',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)')}
            >
              <Maximize2 size={14} /> Fullscreen Zoom
            </button>
          </div>

          {/* Screenshot Preview Card */}
          <div
            onClick={() => setPreviewImage(currentTab.image)}
            style={{
              position: 'relative',
              borderRadius: 16,
              overflow: 'hidden',
              cursor: 'zoom-in',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              marginBottom: 30,
              transition: 'transform 0.25s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.008)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <img
              src={currentTab.image}
              alt={currentTab.title}
              style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 18,
                right: 18,
                background: 'rgba(11, 16, 32, 0.9)',
                backdropFilter: 'blur(8px)',
                padding: '7px 16px',
                borderRadius: 20,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#6382FF',
                fontSize: 12.5,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Maximize2 size={13} /> Click to expand full resolution
            </div>
          </div>

          {/* Capabilities Grid & Benchmarks */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: 24,
              paddingTop: 8,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#6382FF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Operational Capabilities:
              </div>
              {currentTab.points.map((pt, pidx) => (
                <div key={pidx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: 'rgba(52, 82, 255, 0.15)',
                      color: '#6382FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <CheckCircle2 size={13} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 14, color: '#FFFFFF' }}>{pt.title}: </strong>
                    <span style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.7)' }}>{pt.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                justifyContent: 'center',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 16,
                padding: '24px',
                border: '1px solid rgba(255, 255, 255, 0.07)',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                  marginBottom: 2,
                }}
              >
                Live Benchmark Metrics:
              </div>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {currentTab.metrics.map((m, midx) => (
                  <div
                    key={midx}
                    style={{
                      flex: '1 1 90px',
                      background: 'rgba(52, 82, 255, 0.09)',
                      border: '1px solid rgba(52, 82, 255, 0.28)',
                      borderRadius: 14,
                      padding: '14px 16px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#6382FF' }}>{m.val}</div>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: 'rgba(255, 255, 255, 0.65)',
                        fontWeight: 600,
                        marginTop: 3,
                      }}
                    >
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The 5-Step Operational Flow */}
      <section
        id="process"
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1240,
          margin: '0 auto',
          padding: '90px 24px 80px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 14px',
              borderRadius: 20,
              background: 'rgba(99, 130, 255, 0.16)',
              color: '#6382FF',
              fontSize: 11.5,
              fontWeight: 800,
              letterSpacing: '0.5px',
              marginBottom: 14,
            }}
          >
            <Layers size={14} /> COMPLETE BUSINESS ARCHITECTURE
          </div>
          <h2 style={{ fontSize: 'clamp(24px, 4.5vw, 40px)', fontWeight: 900, margin: '0 0 14px 0', letterSpacing: '-0.03em' }}>
            The 5-Step Operational Flow
          </h2>
          <p
            style={{
              fontSize: 16.5,
              color: 'rgba(255, 255, 255, 0.72)',
              maxWidth: 680,
              margin: '0 auto',
              lineHeight: 1.6,
            }}
          >
            Here is how HiveRift eliminates disconnected spreadsheets and aligns your Sales, Developers, Finance, and HR teams in one frictionless loop.
          </p>
        </div>

        {/* Laser Flow Track & Step Cards */}
        <div style={{ position: 'relative' }}>
          <div
            className="home-laser-track"
            style={{
              position: 'absolute',
              top: 48,
              left: '5%',
              right: '5%',
              height: 2,
              background: 'rgba(255, 255, 255, 0.08)',
              zIndex: 1,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                height: '100%',
                width: '25%',
                background: 'linear-gradient(90deg, transparent 0%, #6382FF 50%, transparent 100%)',
                animation: 'laserFlow 3s linear infinite',
              }}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 18,
              position: 'relative',
              zIndex: 2,
            }}
          >
            {PROCESS_STEPS.map((step) => {
              const IconS = step.icon;
              return (
                <div key={step.num} className="timeline-step-card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 18,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        background: step.bg,
                        color: step.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
                      }}
                    >
                      <IconS size={22} />
                    </div>
                    <span
                      style={{
                        fontSize: 24,
                        fontWeight: 900,
                        color: 'rgba(255, 255, 255, 0.28)',
                        letterSpacing: '-1px',
                      }}
                    >
                      {step.num}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      color: '#6382FF',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      marginBottom: 6,
                    }}
                  >
                    {step.subtitle}
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 900, color: '#FFFFFF', margin: '0 0 10px 0', lineHeight: 1.3 }}>
                    {step.title}
                  </h3>
                  <p style={{ fontSize: 13, color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.6, margin: 0 }}>
                    {step.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Questions Accordion */}
      <section
        id="faq"
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 960,
          margin: '0 auto',
          padding: '30px 24px 80px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <h2 style={{ fontSize: 'clamp(24px, 4.2vw, 36px)', fontWeight: 900, margin: '0 0 12px 0', letterSpacing: '-0.03em' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255, 255, 255, 0.7)', maxWidth: 580, margin: '0 auto' }}>
            Everything you need to know about HiveRift CRM architecture, shift rules, and desktop telemetry.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                style={{
                  background: isOpen ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${isOpen ? 'rgba(52, 82, 255, 0.45)' : 'rgba(255, 255, 255, 0.08)'}`,
                  borderRadius: 16,
                  overflow: 'hidden',
                  transition: 'all 0.25s ease',
                }}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  style={{
                    width: '100%',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'transparent',
                    border: 'none',
                    color: '#FFFFFF',
                    textAlign: 'left',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    gap: 16,
                  }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    size={18}
                    color="#6382FF"
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                      flexShrink: 0,
                    }}
                  />
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: '0 24px 20px',
                      fontSize: 14,
                      lineHeight: 1.6,
                      color: 'rgba(255, 255, 255, 0.72)',
                      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                      paddingTop: 14,
                      animation: 'tabFadeIn 0.25s ease forwards',
                    }}
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Pre-Footer Sign-In CTA Banner */}
      <section
        style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: 1240,
          margin: '0 auto 80px',
          padding: '0 24px',
        }}
      >
        <div
          className="home-cta-banner"
          style={{
            background: 'linear-gradient(135deg, #0B1020 0%, #1D35C7 55%, #3452FF 100%)',
            border: '1px solid rgba(99, 130, 255, 0.35)',
            borderRadius: 24,
            textAlign: 'center',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
          }}
        >
          <h2 style={{ fontSize: 'clamp(22px, 4.2vw, 38px)', fontWeight: 900, color: '#FFFFFF', margin: '0 0 14px 0', letterSpacing: '-0.03em' }}>
            Ready to streamline your entire company?
          </h2>
          <p style={{ fontSize: 16.5, color: '#C7D2FE', maxWidth: 600, margin: '0 auto 30px', lineHeight: 1.6 }}>
            Join modern enterprises managing sales, tech projects, employee shifts, and client billing on HiveRift CRM.
          </p>
          <button
            onClick={handleOpenLogin}
            className="cta-primary"
            style={{
              background: '#FFFFFF',
              color: '#1D35C7',
              fontSize: 15.5,
              fontWeight: 800,
              padding: '14px 34px',
              borderRadius: 12,
            }}
          >
            Sign In to Portal <ArrowRight size={17} color="#1D35C7" />
          </button>
        </div>
      </section>

      {/* 6. Footer Section */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          borderTop: '1px solid rgba(52, 82, 255, 0.25)',
          background: 'linear-gradient(180deg, rgba(11, 16, 32, 0.98) 0%, #07090F 100%)',
          padding: '46px 24px 28px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '70%',
            maxWidth: 800,
            height: 180,
            background: 'radial-gradient(circle at center bottom, rgba(52, 82, 255, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ maxWidth: 1240, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div className="home-footer-grid">
            <div>
              <Link to="/" style={{ display: 'inline-block', marginBottom: 14 }}>
                <img
                  src="/logo-light.png"
                  alt="HiveRift CRM"
                  style={{
                    height: 36,
                    width: 'auto',
                    filter: 'drop-shadow(0 0 12px rgba(52, 82, 255, 0.35))',
                  }}
                />
              </Link>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255, 255, 255, 0.65)', margin: '0 0 18px 0', maxWidth: 290 }}>
                Enterprise CRM & workforce intelligence OS designed for high-velocity teams, sales pipeline velocity, and automated shift discipline.
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 12px',
                  borderRadius: 20,
                  background: 'rgba(52, 82, 255, 0.1)',
                  border: '1px solid rgba(52, 82, 255, 0.28)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6382FF', boxShadow: '0 0 8px #6382FF' }} />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: '#6382FF' }}>
                  All Systems Operational • 99.98% SLA
                </span>
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#6382FF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  marginBottom: 14,
                }}
              >
                Quick Links
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9 }}>
                {[
                  { label: 'Overview', id: 'overview' },
                  { label: 'Product Tour & Demo', id: 'demo' },
                  { label: '5-Step Architecture', id: 'process' },
                  { label: 'Frequently Asked Questions', id: 'faq' },
                ].map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => scrollToSection(item.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255, 255, 255, 0.65)',
                        fontSize: 13,
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => (e.target.style.color = '#6382FF')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.65)')}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#6382FF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  marginBottom: 14,
                }}
              >
                Platform Solutions
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9 }}>
                {[
                  'Omnichannel Lead Inflow',
                  'Visual Kanban Pipeline',
                  '1-Click WhatsApp API Sync',
                  '9:30 AM – 6:30 PM Shift Rules',
                  'Instant GST Quotations',
                ].map((sol, idx) => (
                  <li key={idx}>
                    <button
                      onClick={() => scrollToSection('demo')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255, 255, 255, 0.65)',
                        fontSize: 13,
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                        transition: 'color 0.2s ease',
                      }}
                      onMouseEnter={(e) => (e.target.style.color = '#6382FF')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.65)')}
                    >
                      {sol}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#6382FF',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  marginBottom: 14,
                }}
              >
                Workspace Access
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
                {[
                  'Admin & Operations Cockpit',
                  'Sales Rep Kanban Desk',
                  'Telecaller Dialer Portal',
                  'HR Shift & Attendance Ledger',
                ].map((ws, idx) => (
                  <li key={idx}>
                    <button
                      onClick={handleOpenLogin}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255, 255, 255, 0.65)',
                        fontSize: 13,
                        cursor: 'pointer',
                        padding: 0,
                        textAlign: 'left',
                        transition: 'color 0.2s ease',
                        display: 'block',
                      }}
                      onMouseEnter={(e) => (e.target.style.color = '#6382FF')}
                      onMouseLeave={(e) => (e.target.style.color = 'rgba(255, 255, 255, 0.65)')}
                    >
                      {ws}
                    </button>
                  </li>
                ))}
              </ul>
              <button
                onClick={handleOpenLogin}
                className="cta-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', fontSize: 12.5, borderRadius: 8 }}
              >
                Sign In to Portal <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 14,
              paddingTop: 20,
              fontSize: 12,
              color: 'rgba(255, 255, 255, 0.5)',
            }}
          >
            <div>
              © {new Date().getFullYear()} HiveRift CRM. All rights reserved. Enterprise-grade platform.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'rgba(255, 255, 255, 0.45)' }}>
              <span>Encrypted & Secure</span>
              <span>•</span>
              <span>GST & Tax Compliant</span>
              <span>•</span>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6382FF',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: 0,
                }}
              >
                Back to Top ↑
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Scroll To Top Action Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{
            position: 'fixed',
            bottom: 28,
            right: 28,
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3452FF 0%, #2440EB 100%)',
            color: '#FFFFFF',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(52, 82, 255, 0.55)',
            zIndex: 90,
            transition: 'all 0.25s ease',
          }}
          title="Scroll to Top"
        >
          <ArrowUp size={20} />
        </button>
      )}

      {/* Fullscreen High-Resolution Image Zoom Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(0, 0, 0, 0.92)',
            backdropFilter: 'blur(14px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 30,
            cursor: 'zoom-out',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              maxWidth: 1240,
              width: '100%',
              background: '#0B1020',
              borderRadius: 20,
              border: '1px solid rgba(52, 82, 255, 0.4)',
              overflow: 'hidden',
              boxShadow: '0 30px 80px rgba(0, 0, 0, 0.85)',
            }}
          >
            <button
              onClick={() => setPreviewImage(null)}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                background: 'rgba(0, 0, 0, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: 38,
                height: 38,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 20,
              }}
            >
              <X size={18} />
            </button>
            <img
              src={previewImage}
              alt="High Resolution UI Preview"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 7. SLIDE-IN RIGHT-SIDE LOGIN DRAWER PANEL                       */}
      {/* ============================================================== */}
      {loginDrawerOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <div
            className="login-drawer-backdrop"
            onClick={() => setLoginDrawerOpen(false)}
          />

          {/* Right-Side Slide-in Drawer */}
          <div className="login-drawer-panel">
            {/* Top Bar with Live Pill & Circular Close Button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 28,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 14px',
                  borderRadius: 20,
                  background: 'rgba(52, 82, 255, 0.12)',
                  border: '1px solid rgba(52, 82, 255, 0.35)',
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#6382FF',
                  letterSpacing: '0.4px',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#6382FF',
                    boxShadow: '0 0 8px #6382FF',
                  }}
                />
                HIVERIFT SECURE PORTAL
              </div>

              <button
                onClick={() => setLoginDrawerOpen(false)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.18)';
                  e.currentTarget.style.borderColor = '#EF4444';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.14)';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                }}
                title="Close (Esc)"
              >
                <X size={18} />
              </button>
            </div>

            {/* Brand Logo & Title Header */}
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(180deg, #0B1020 0%, #07090F 100%)',
                  border: '1.5px solid rgba(99, 130, 255, 0.5)',
                  borderRadius: 18,
                  padding: '9px 20px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.7), 0 0 25px rgba(52, 82, 255, 0.3)',
                  marginBottom: 18,
                }}
              >
                <img
                  src="/logo-light.png"
                  alt="HiveRift"
                  style={{
                    height: 30,
                    width: 'auto',
                    filter: 'drop-shadow(0 0 10px rgba(52, 82, 255, 0.6))',
                  }}
                />
              </div>

              <h2
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  margin: '0 0 6px 0',
                  letterSpacing: '-0.025em',
                }}
              >
                Welcome back
              </h2>
              <p
                style={{
                  fontSize: 14,
                  color: 'rgba(255, 255, 255, 0.65)',
                  margin: 0,
                  fontWeight: 500,
                }}
              >
                Sign in to your HiveRift <span style={{ color: '#6382FF', fontWeight: 700 }}>CRM</span>
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleDrawerSubmit} noValidate style={{ flex: 1 }}>
              {/* Email Address */}
              <div style={{ marginBottom: 22 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'rgba(255, 255, 255, 0.9)',
                    marginBottom: 7,
                  }}
                >
                  Email Address <span style={{ color: '#F87171' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={17}
                    color="#6382FF"
                    style={{
                      position: 'absolute',
                      left: 15,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="email"
                    autoFocus
                    style={{
                      width: '100%',
                      height: 50,
                      paddingLeft: 44,
                      paddingRight: 16,
                      fontSize: 14.5,
                      fontWeight: 500,
                      color: '#FFFFFF',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: loginErrors.email
                        ? '1.5px solid #EF4444'
                        : '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 12,
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#3452FF';
                      e.target.style.background = 'rgba(52, 82, 255, 0.08)';
                      e.target.style.boxShadow = '0 0 16px rgba(52, 82, 255, 0.25)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = loginErrors.email
                        ? '#EF4444'
                        : 'rgba(255, 255, 255, 0.15)';
                      e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.target.style.boxShadow = 'none';
                    }}
                    placeholder="name@company.com"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      setLoginErrors((p) => ({ ...p, email: null }));
                    }}
                  />
                </div>
                {loginErrors.email && (
                  <div style={{ fontSize: 12, color: '#F87171', marginTop: 5, fontWeight: 600 }}>
                    {loginErrors.email}
                  </div>
                )}
              </div>

              {/* Password */}
              <div style={{ marginBottom: 20 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'rgba(255, 255, 255, 0.9)',
                    marginBottom: 7,
                  }}
                >
                  Password <span style={{ color: '#F87171' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={17}
                    color="#6382FF"
                    style={{
                      position: 'absolute',
                      left: 15,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    style={{
                      width: '100%',
                      height: 50,
                      paddingLeft: 44,
                      paddingRight: 46,
                      fontSize: 14.5,
                      fontWeight: 500,
                      color: '#FFFFFF',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: loginErrors.password
                        ? '1.5px solid #EF4444'
                        : '1px solid rgba(255, 255, 255, 0.15)',
                      borderRadius: 12,
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#3452FF';
                      e.target.style.background = 'rgba(52, 82, 255, 0.08)';
                      e.target.style.boxShadow = '0 0 16px rgba(52, 82, 255, 0.25)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = loginErrors.password
                        ? '#EF4444'
                        : 'rgba(255, 255, 255, 0.15)';
                      e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.target.style.boxShadow = 'none';
                    }}
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setLoginErrors((p) => ({ ...p, password: null }));
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'rgba(255, 255, 255, 0.55)',
                      padding: 0,
                      display: 'flex',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#6382FF')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.55)')}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {loginErrors.password && (
                  <div style={{ fontSize: 12, color: '#F87171', marginTop: 5, fontWeight: 600 }}>
                    {loginErrors.password}
                  </div>
                )}
              </div>

              {/* Remember device & Security indicator */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 28,
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13,
                    color: 'rgba(255, 255, 255, 0.75)',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <input
                    type="checkbox"
                    defaultChecked
                    style={{
                      width: 16,
                      height: 16,
                      accentColor: '#3452FF',
                      borderRadius: 4,
                      cursor: 'pointer',
                    }}
                  />
                  <span>Remember this device</span>
                </label>
                <span
                  style={{
                    fontSize: 12,
                    color: '#6382FF',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#6382FF',
                      boxShadow: '0 0 6px #6382FF',
                    }}
                  />
                  Secure Portal
                </span>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={loginLoading}
                style={{
                  width: '100%',
                  height: 52,
                  background: 'linear-gradient(135deg, #3452FF 0%, #2440EB 100%)',
                  color: '#FFFFFF',
                  border: '1px solid rgba(147, 197, 253, 0.45)',
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 800,
                  cursor: loginLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  transition: 'all 0.25s ease',
                  boxShadow: '0 8px 26px rgba(52, 82, 255, 0.45)',
                  opacity: loginLoading ? 0.7 : 1,
                  marginBottom: 20,
                }}
                onMouseEnter={(e) => {
                  if (!loginLoading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 12px 32px rgba(52, 82, 255, 0.6)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loginLoading) {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 8px 26px rgba(52, 82, 255, 0.45)';
                  }
                }}
              >
                {loginLoading ? (
                  'Authenticating...'
                ) : (
                  <>
                    Sign In to CRM <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* Bottom Security Notice inside Drawer */}
            <div
              style={{
                textAlign: 'center',
                paddingTop: 16,
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: 11.5,
                color: 'rgba(255, 255, 255, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <ShieldCheck size={14} color="#6382FF" />
              <span>256-bit SSL Encrypted • Authorized Employee Access Only</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
