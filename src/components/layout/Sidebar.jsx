import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  useAuth,
  hasMarketingLeadTrackingAccess,
  hasTrafficAttributionAccess,
} from '../../context/AuthContext';
import { tasksAPI } from '../../api';
import {
  LayoutDashboard,
  UserCheck,
  PhoneCall,
  FileText,
  Users,
  FolderKanban,
  CheckSquare,
  RefreshCw,
  CreditCard,
  UserCog,
  Clock,
  CalendarDays,
  BarChart3,
  ShieldCheck,
  Settings,
  Receipt,
  Laptop,
  MessageSquare,
  Landmark,
  BookOpen,
  Compass,
  Share2,
  GitBranch,
  Target,
  TrendingUp,
  IndianRupee,
  Plug,
  Link,
  Sliders,
  Filter,
  ShoppingBag,
  Banknote,
  Scale,
  Activity,
  Rocket,
  UserPlus,
  LifeBuoy,
  Send,
  UploadCloud,
  FileSpreadsheet,
  ShieldOff,
  Link2,
  Columns,
  Layers,
  AlertTriangle,
  GitCompare,
  Megaphone,
  Search,
  ChevronDown,
  ChevronRight,
  LogOut,
  ChevronsUpDown,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [todoCount, setTodoCount] = useState(0);
  const [openGroups, setOpenGroups] = useState({});

  useEffect(() => {
    if (!user || user.role === 'client') return;

    let isMounted = true;
    const fetchBadge = async () => {
      try {
        let count = 0;
        try {
          const badgeRes = await tasksAPI.getMyTaskBadge();
          if (badgeRes.data?.data?.todoCount !== undefined) {
            count = badgeRes.data.data.todoCount;
          }
        } catch (err) {
          // Fallback to getAll (works immediately on live server as well)
          const allRes = await tasksAPI.getAll({ status: 'TODO', limit: 100 });
          const list = allRes.data?.data?.tasks || allRes.data?.tasks || (Array.isArray(allRes.data?.data) ? allRes.data.data : []);
          if (Array.isArray(list)) {
            count = list.filter((t) => {
              const s = String(t.status || '').toUpperCase().trim();
              return ['TODO', 'TO_DO', 'PENDING', 'OPEN', 'DRAFT'].includes(s);
            }).length;
          }
        }
        if (isMounted) {
          setTodoCount(count);
        }
      } catch (e) {
        // silent fallback
      }
    };

    fetchBadge();
    const interval = setInterval(fetchBadge, 15000);
    window.addEventListener('task_status_updated', fetchBadge);
    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener('task_status_updated', fetchBadge);
    };
  }, [user]);

  const buildTrafficAttributionSection = (userRole) => {
    const isAdmin = ['admin', 'management', 'super_admin', 'superadmin'].includes(userRole);
    const isMkt = ['marketing', 'digital_marketing'].includes(userRole);
    const items = [
      { label: 'Overview Dashboard', path: '/attribution', icon: <Compass size={20} /> },
      { label: 'Traffic Sources', path: '/attribution/sources', icon: <Share2 size={20} /> },
      { label: 'Campaign Management', path: '/attribution/campaigns', icon: <Sliders size={20} /> },
      { label: 'UTM Builder', path: '/attribution/utm-builder', icon: <Link size={20} /> },
      { label: 'UTM Registry', path: '/attribution/utm-registry', icon: <BookOpen size={20} /> },
      { label: 'Lead Attribution', path: '/attribution/leads', icon: <GitBranch size={20} /> },
      { label: 'Conversion Tracking', path: '/attribution/conversions', icon: <Target size={20} /> },
      { label: 'Sales Funnel', path: '/attribution/funnel', icon: <Filter size={20} /> },
      { label: 'Marketing Performance', path: '/attribution/performance', icon: <TrendingUp size={20} /> },
      { label: 'ROI & Revenue Reports', path: '/attribution/roi', icon: <IndianRupee size={20} /> },
    ];
    if (isAdmin || isMkt) {
      items.push({
        label: 'Integration Settings',
        path: '/attribution/integrations',
        icon: <Plug size={20} />,
      });
    }
    return {
      title: 'TRAFFIC & ATTRIBUTION',
      collapsible: true,
      groupIcon: <Compass size={17} />,
      items,
    };
  };

  const getSections = () => {
    const role = (user?.role || '').toLowerCase().trim();

    // Client Portal View
    if (role === 'client') {
      return [
        {
          title: 'CLIENT PORTAL',
          collapsible: true,
          groupIcon: <LifeBuoy size={17} />,
          items: [
            { label: 'Overview', path: '/client-portal', icon: <LifeBuoy size={20} /> },
            { label: 'Documents', path: '/documents', icon: <FileText size={20} /> },
          ],
        },
      ];
    }

    // Sales Role
    if (role === 'sales') {
      return [
        {
          title: 'MAIN',
          collapsible: true,
          groupIcon: <LayoutDashboard size={17} />,
          items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
        },
        {
          title: 'SALES',
          collapsible: true,
          groupIcon: <UserCheck size={17} />,
          items: [
            { label: 'Leads', path: '/leads', icon: <UserCheck size={20} /> },
            { label: 'WhatsApp Inbox', path: '/whatsapp-inbox', icon: <MessageSquare size={20} /> },
            { label: 'Telecalling', path: '/calling', icon: <PhoneCall size={20} /> },
            { label: 'Quotations', path: '/quotations', icon: <FileText size={20} /> },
            { label: 'Clients', path: '/clients', icon: <Users size={20} /> },
            { label: 'Renewals', path: '/renewals', icon: <RefreshCw size={20} /> },
            { label: 'Payments', path: '/payments', icon: <CreditCard size={20} /> },
          ],
        },
        {
          title: 'WHATSAPP CAMPAIGNS',
          collapsible: true,
          groupIcon: <Send size={17} />,
          items: [
            { label: 'Dashboard', path: '/whatsapp-campaigns', icon: <LayoutDashboard size={20} /> },
            { label: 'WhatsApp Inbox', path: '/whatsapp-campaigns/inbox', icon: <MessageSquare size={20} /> },
            { label: 'CRM Leads', path: '/whatsapp-campaigns/crm-leads', icon: <UserCheck size={20} /> },
            { label: 'Imported Leads', path: '/whatsapp-campaigns/imported-leads', icon: <Users size={20} /> },
            { label: 'Import Leads', path: '/whatsapp-campaigns/import-leads', icon: <UploadCloud size={20} /> },
            { label: 'Import Batch History', path: '/whatsapp-campaigns/import-batches', icon: <FileSpreadsheet size={20} /> },
            { label: 'WhatsApp Templates', path: '/whatsapp-campaigns/templates', icon: <FileText size={20} /> },
            { label: 'Campaigns', path: '/whatsapp-campaigns/campaigns', icon: <Send size={20} /> },
            { label: 'Live Campaign Monitor', path: '/whatsapp-campaigns/live-monitor', icon: <Activity size={20} /> },
            { label: 'Campaign Reports', path: '/whatsapp-campaigns/reports', icon: <BarChart3 size={20} /> },
            { label: 'Opt-out Management', path: '/whatsapp-campaigns/opt-outs', icon: <ShieldOff size={20} /> },
          ],
        },
        buildTrafficAttributionSection(role),
        {
          title: 'WORK & PROJECTS',
          collapsible: true,
          groupIcon: <FolderKanban size={17} />,
          items: [
            { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
            { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
            { label: 'Support Tickets', path: '/tickets', icon: <LifeBuoy size={20} /> },
            { label: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
          ],
        },
        {
          title: 'MY ACCOUNT',
          collapsible: true,
          groupIcon: <Clock size={17} />,
          items: [
            { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
            { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
          ],
        },
      ];
    }

    // Unified Marketing Role (Work & Projects always; Lead Tracking added when department is 'Marketing and Lead Tracking')
    if (role === 'marketing' || role === 'digital_marketing') {
      const canTrackLeads = hasMarketingLeadTrackingAccess(user);
      const nav = [
        {
          title: 'MAIN',
          collapsible: true,
          groupIcon: <LayoutDashboard size={17} />,
          items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
        },
      ];
      if (canTrackLeads) {
        nav.push({
          title: 'MARKETING TRACKING',
          collapsible: true,
          groupIcon: <Megaphone size={17} />,
          items: [
            { label: 'Marketing Dashboard', path: '/marketing', icon: <Megaphone size={20} /> },
            { label: 'Exact Lead Lookup', path: '/marketing/search', icon: <Search size={20} /> },
            { label: 'Campaign Performance', path: '/marketing/campaigns', icon: <BarChart3 size={20} /> },
            { label: 'Reports & Export', path: '/marketing/reports', icon: <FileSpreadsheet size={20} /> },
          ],
        });
      }
      if (hasTrafficAttributionAccess(user)) {
        nav.push(buildTrafficAttributionSection(role));
      }
      nav.push(
        {
          title: 'WORK & PROJECTS',
          collapsible: true,
          groupIcon: <FolderKanban size={17} />,
          items: [
            { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
            { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
            { label: 'Sprints & Releases', path: '/sprints', icon: <Rocket size={20} /> },
            { label: 'Support Tickets', path: '/tickets', icon: <LifeBuoy size={20} /> },
            { label: 'Calendar & Capacity', path: '/calendar-capacity', icon: <CalendarDays size={20} /> },
            { label: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
          ],
        },
        {
          title: 'MY ACCOUNT',
          collapsible: true,
          groupIcon: <Clock size={17} />,
          items: [
            { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
            { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
          ],
        },
      );
      return nav;
    }

    // Tech / Development Role
    if (role === 'development' || role === 'tech' || role === 'employee' || role === 'staff') {
      return [
        {
          title: 'MAIN',
          collapsible: true,
          groupIcon: <LayoutDashboard size={17} />,
          items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
        },
        {
          title: 'WORK & PROJECTS',
          collapsible: true,
          groupIcon: <FolderKanban size={17} />,
          items: [
            { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
            { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
            { label: 'Sprints & Releases', path: '/sprints', icon: <Rocket size={20} /> },
            { label: 'Support Tickets', path: '/tickets', icon: <LifeBuoy size={20} /> },
            { label: 'Calendar & Capacity', path: '/calendar-capacity', icon: <CalendarDays size={20} /> },
            { label: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
          ],
        },
        {
          title: 'MY ACCOUNT',
          collapsible: true,
          groupIcon: <Clock size={17} />,
          items: [
            { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
            { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
          ],
        },
      ];
    }

    // HR Role
    if (role === 'hr') {
      return [
        {
          title: 'MAIN',
          collapsible: true,
          groupIcon: <LayoutDashboard size={17} />,
          items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
        },
        {
          title: 'WORK & TEAM',
          collapsible: true,
          groupIcon: <Users size={17} />,
          items: [
            { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
            { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
            { label: 'Calendar & Capacity', path: '/calendar-capacity', icon: <CalendarDays size={20} /> },
            { label: 'Recruitment ATS', path: '/recruitment', icon: <UserPlus size={20} /> },
            { label: 'WFH Monitoring', path: '/wfh-monitoring', icon: <Laptop size={20} /> },
            { label: 'Employees', path: '/employees', icon: <UserCog size={20} /> },
            { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
            { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
          ],
        },
        {
          title: 'ANALYTICS',
          collapsible: true,
          groupIcon: <BarChart3 size={17} />,
          items: [{ label: 'Reports', path: '/reports', icon: <BarChart3 size={20} /> }],
        },
      ];
    }

    // Admin & Management Role
    if (['admin', 'management', 'super_admin', 'superadmin', 'sub_admin', 'executive'].includes(role) || role.includes('admin') || role.includes('management')) {
      return [
        {
          title: 'MAIN',
          collapsible: true,
          groupIcon: <LayoutDashboard size={17} />,
          items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
        },
        {
          title: 'SALES',
          collapsible: true,
          groupIcon: <UserCheck size={17} />,
          items: [
            { label: 'Leads', path: '/leads', icon: <UserCheck size={20} /> },
            { label: 'WhatsApp Inbox', path: '/whatsapp-inbox', icon: <MessageSquare size={20} /> },
            { label: 'Telecalling', path: '/calling', icon: <PhoneCall size={20} /> },
            { label: 'Quotations', path: '/quotations', icon: <FileText size={20} /> },
            { label: 'Invoices', path: '/invoices', icon: <Receipt size={20} /> },
            { label: 'Clients', path: '/clients', icon: <Users size={20} /> },
          ],
        },
        {
          title: 'MARKETING TRACKING',
          collapsible: true,
          groupIcon: <Megaphone size={17} />,
          items: [
            { label: 'Marketing Dashboard', path: '/marketing', icon: <Megaphone size={20} /> },
            { label: 'Exact Lead Lookup', path: '/marketing/search', icon: <Search size={20} /> },
            { label: 'Campaign Performance', path: '/marketing/campaigns', icon: <BarChart3 size={20} /> },
            { label: 'Marketing Reports', path: '/marketing/reports', icon: <FileSpreadsheet size={20} /> },
          ],
        },
        buildTrafficAttributionSection(role),
        {
          title: 'WHATSAPP CAMPAIGNS',
          collapsible: true,
          groupIcon: <Send size={17} />,
          items: [
            { label: 'Dashboard', path: '/whatsapp-campaigns', icon: <LayoutDashboard size={20} /> },
            { label: 'WhatsApp Inbox', path: '/whatsapp-campaigns/inbox', icon: <MessageSquare size={20} /> },
            { label: 'CRM Leads', path: '/whatsapp-campaigns/crm-leads', icon: <UserCheck size={20} /> },
            { label: 'Imported Leads', path: '/whatsapp-campaigns/imported-leads', icon: <Users size={20} /> },
            { label: 'Import Leads', path: '/whatsapp-campaigns/import-leads', icon: <UploadCloud size={20} /> },
            { label: 'Import Batch History', path: '/whatsapp-campaigns/import-batches', icon: <FileSpreadsheet size={20} /> },
            { label: 'WhatsApp Templates', path: '/whatsapp-campaigns/templates', icon: <FileText size={20} /> },
            { label: 'Campaigns', path: '/whatsapp-campaigns/campaigns', icon: <Send size={20} /> },
            { label: 'Live Campaign Monitor', path: '/whatsapp-campaigns/live-monitor', icon: <Activity size={20} /> },
            { label: 'Campaign Reports', path: '/whatsapp-campaigns/reports', icon: <BarChart3 size={20} /> },
            { label: 'Opt-out Management', path: '/whatsapp-campaigns/opt-outs', icon: <ShieldOff size={20} /> },
            { label: 'WhatsApp Settings', path: '/whatsapp-campaigns/settings', icon: <Settings size={20} /> },
          ],
        },
        {
          title: 'GOOGLE SHEETS SYNC',
          collapsible: true,
          groupIcon: <FileSpreadsheet size={17} />,
          items: [
            { label: 'Google Sheets Dashboard', path: '/google-sheets', icon: <LayoutDashboard size={20} /> },
            { label: 'Connected Accounts', path: '/google-sheets/accounts', icon: <Link2 size={20} /> },
            { label: 'Linked Spreadsheets', path: '/google-sheets/spreadsheets', icon: <FileSpreadsheet size={20} /> },
            { label: 'Worksheet Management', path: '/google-sheets/worksheets', icon: <Layers size={20} /> },
            { label: 'Column Mapping', path: '/google-sheets/mapping', icon: <Columns size={20} /> },
            { label: 'Synchronization Settings', path: '/google-sheets/settings', icon: <Settings size={20} /> },
            { label: 'Sync Activity / Logs', path: '/google-sheets/logs', icon: <Activity size={20} /> },
            { label: 'Failed Sync Events', path: '/google-sheets/failed', icon: <AlertTriangle size={20} /> },
            { label: 'Conflict Management', path: '/google-sheets/conflicts', icon: <GitCompare size={20} /> },
          ],
        },
        {
          title: 'OPERATIONS',
          collapsible: true,
          groupIcon: <FolderKanban size={17} />,
          items: [
            { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
            { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
            { label: 'Support Tickets', path: '/tickets', icon: <LifeBuoy size={20} /> },
            { label: 'Calendar & Capacity', path: '/calendar-capacity', icon: <CalendarDays size={20} /> },
            { label: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
            { label: 'Sprints & Releases', path: '/sprints', icon: <Rocket size={20} /> },
            { label: 'Renewals', path: '/renewals', icon: <RefreshCw size={20} /> },
            { label: 'Payments', path: '/payments', icon: <CreditCard size={20} /> },
            { label: 'Accounts', path: '/accounts', icon: <Landmark size={20} /> },
          ],
        },
        {
          title: 'ERP & ACCOUNTING',
          collapsible: true,
          groupIcon: <Landmark size={17} />,
          items: [
            { label: 'Executive Dashboard', path: '/executive', icon: <Activity size={20} /> },
            { label: 'General Ledger', path: '/general-ledger', icon: <BookOpen size={20} /> },
            { label: 'Procurement & AP', path: '/procurement', icon: <ShoppingBag size={20} /> },
            { label: 'Payroll Engine', path: '/payroll', icon: <Banknote size={20} /> },
            { label: 'AR/AP Reconcile', path: '/reconciliation', icon: <Scale size={20} /> },
          ],
        },
        {
          title: 'TEAM',
          collapsible: true,
          groupIcon: <Users size={17} />,
          items: [
            { label: 'Recruitment ATS', path: '/recruitment', icon: <UserPlus size={20} /> },
            { label: 'WFH Monitoring', path: '/wfh-monitoring', icon: <Laptop size={20} /> },
            { label: 'Employees', path: '/employees', icon: <UserCog size={20} /> },
            { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
            { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
          ],
        },
        {
          title: 'ANALYTICS',
          collapsible: true,
          groupIcon: <BarChart3 size={17} />,
          items: [
            { label: 'Reports', path: '/reports', icon: <BarChart3 size={20} /> },
            { label: 'Audit Logs', path: '/audit', icon: <ShieldCheck size={20} /> },
          ],
        },
        {
          title: 'SYSTEM',
          collapsible: true,
          groupIcon: <Settings size={17} />,
          items: [{ label: 'Settings', path: '/settings', icon: <Settings size={20} /> }],
        },
      ];
    }

    // Default Fallback
    return [
      {
        title: 'MAIN',
        items: [{ label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> }],
      },
      {
        title: 'WORK & PROJECTS',
        items: [
          { label: 'Task Tracker', path: '/task-tracker', icon: <CheckSquare size={20} /> },
          { label: 'Task Timelogs', path: '/tasks/timelogs', icon: <Clock size={20} /> },
          { label: 'Support Tickets', path: '/tickets', icon: <LifeBuoy size={20} /> },
          { label: 'Projects', path: '/projects', icon: <FolderKanban size={20} /> },
        ],
      },
      {
        title: 'MY ACCOUNT',
        collapsible: true,
        groupIcon: <Clock size={17} />,
        items: [
          { label: 'Attendance', path: '/attendance', icon: <Clock size={20} /> },
          { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={20} /> },
        ],
      },
    ];
  };

  const sections = getSections();

  const sectionHasActiveRoute = (section) =>
    section.items.some(
      (item) =>
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`),
    );

  // Automatically expand the collapsible section that owns the active route (without closing other open groups)
  useEffect(() => {
    const activeSection = sections.find(
      (section) => section.collapsible && sectionHasActiveRoute(section),
    );
    if (activeSection) {
      setOpenGroups((prev) =>
        prev[activeSection.title] ? prev : { ...prev, [activeSection.title]: true },
      );
    }
  }, [location.pathname]);

  const toggleGroup = (title) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const collapsibleTitles = sections.filter((s) => s.collapsible).map((s) => s.title);
  const hasAnyOpen = collapsibleTitles.some((t) => Boolean(openGroups[t]));

  const toggleAllGroups = () => {
    if (hasAnyOpen) {
      setOpenGroups({});
    } else {
      const next = {};
      for (const title of collapsibleTitles) next[title] = true;
      setOpenGroups(next);
    }
  };

  return (
    <aside className={`crm-sidebar ${isOpen ? 'open' : ''}`}>
      {/* Brand Header */}
      <div className="sidebar-logo">
        <img
          src="/logo-light.png"
          alt="HiveRift"
          style={{
            height: 38,
            width: 'auto',
            maxWidth: 185,
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>

      {/* Quick Navigation Header Strip */}
      <div
        style={{
          padding: '8px 14px 4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: 'rgba(199, 210, 254, 0.65)',
            textTransform: 'uppercase',
          }}
        >
          Navigation
        </span>
        {collapsibleTitles.length > 1 && (
          <button
            type="button"
            onClick={toggleAllGroups}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(99, 130, 255, 0.25)',
              color: '#C7D2FE',
              fontSize: 10,
              fontWeight: 600,
              padding: '3px 8px',
              borderRadius: 6,
              cursor: 'pointer',
            }}
            title={hasAnyOpen ? 'Collapse all sections' : 'Expand all sections'}
          >
            <ChevronsUpDown size={11} />
            {hasAnyOpen ? 'Collapse' : 'Expand All'}
          </button>
        )}
      </div>

      {/* Nav Items */}
      <div className="sidebar-nav" style={{ paddingTop: 6, paddingBottom: 12 }}>
        {sections.map((section, idx) => {
          const isCollapsible = Boolean(section.collapsible);
          const isOpenSection = !isCollapsible || Boolean(openGroups[section.title]);
          const isRouteActive = isCollapsible && sectionHasActiveRoute(section);

          return (
            <div key={section.title || idx} style={{ marginBottom: 8 }}>
              {isCollapsible ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(section.title)}
                  aria-expanded={isOpenSection}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 10px',
                    borderRadius: 11,
                    border:
                      isOpenSection || isRouteActive
                        ? '1px solid rgba(99, 130, 255, 0.6)'
                        : '1px solid rgba(99, 130, 255, 0.22)',
                    background:
                      isOpenSection || isRouteActive
                        ? 'linear-gradient(135deg, rgba(52, 82, 255, 0.28) 0%, rgba(36, 64, 235, 0.14) 100%)'
                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(52, 82, 255, 0.07) 100%)',
                    color: isOpenSection || isRouteActive ? '#FFFFFF' : '#E0E7FF',
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.18s ease',
                    marginBottom: isOpenSection ? 6 : 0,
                    boxShadow:
                      isOpenSection || isRouteActive
                        ? '0 4px 12px rgba(52, 82, 255, 0.22)'
                        : 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
                  }}
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background:
                        isOpenSection || isRouteActive
                          ? 'rgba(99, 130, 255, 0.24)'
                          : 'rgba(52, 82, 255, 0.16)',
                      color: '#6382FF',
                      flexShrink: 0,
                    }}
                  >
                    {section.groupIcon}
                  </span>
                  <span
                    style={{
                      flex: 1,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {section.title}
                  </span>
                  {isOpenSection ? (
                    <ChevronDown size={15} color="#6382FF" style={{ flexShrink: 0 }} />
                  ) : (
                    <ChevronRight size={15} color="#6382FF" style={{ flexShrink: 0 }} />
                  )}
                </button>
              ) : (
                <div className="sidebar-section-title">{section.title}</div>
              )}

              {isOpenSection && (
                <div
                  style={
                    isCollapsible
                      ? {
                          paddingLeft: 8,
                          marginLeft: 10,
                          borderLeft: '2px solid rgba(99, 130, 255, 0.30)',
                          marginBottom: 4,
                        }
                      : undefined
                  }
                >
                  {section.items.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={
                        item.path === '/marketing' ||
                        item.path === '/whatsapp-campaigns' ||
                        item.path === '/google-sheets' ||
                        item.path === '/attribution'
                      }
                      className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                      onClick={onClose}
                    >
                      {item.icon}
                      <span className="sidebar-item-label">{item.label}</span>
                      {item.path === '/task-tracker' && todoCount > 0 && (
                        <span
                          style={{
                            marginLeft: 'auto',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 9999,
                            fontSize: '11px',
                            fontWeight: 700,
                            backgroundColor: '#3452FF',
                            color: '#FFFFFF',
                            boxShadow: '0 0 10px rgba(52, 82, 255, 0.6)',
                            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                            flexShrink: 0,
                          }}
                          title={`${todoCount} new task(s) in To Do`}
                        >
                          <MessageSquare size={12} style={{ flexShrink: 0 }} />
                          <span>{todoCount}</span>
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Sticky Workspace User Card */}
      <div
        className="sidebar-footer"
        style={{
          padding: '12px 12px',
          background: 'linear-gradient(180deg, rgba(11, 16, 32, 0.92) 0%, rgba(7, 9, 15, 0.98) 100%)',
          borderTop: '1px solid rgba(99, 130, 255, 0.18)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 10px',
            borderRadius: 10,
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(99, 130, 255, 0.22)',
          }}
        >
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'linear-gradient(135deg, #3452FF 0%, #2440EB 100%)',
                color: '#FFFFFF',
                fontWeight: 800,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(52, 82, 255, 0.4)',
                overflow: 'hidden',
              }}
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name || 'User'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || 'H'
              )}
            </div>
            <span
              style={{
                position: 'absolute',
                bottom: -1,
                right: -1,
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: '#6382FF',
                border: '2px solid #07090F',
              }}
              title="Online"
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.name || 'HiveRift User'}
            </div>
            <div
              style={{
                fontSize: 10.5,
                color: '#93C5FD',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.department || user?.role?.replace('_', ' ') || 'CRM Portal'}
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Logout"
            style={{
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.28)',
              color: '#FCA5A5',
              width: 30,
              height: 30,
              borderRadius: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <LogOut size={14} />
          </button>
        </div>

        <div
          style={{
            marginTop: 8,
            padding: '0 2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 10,
            color: 'rgba(199, 210, 254, 0.6)',
          }}
        >
          <span>HiveRift CRM Portal</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3452FF' }} />
            Active
          </span>
        </div>
      </div>
    </aside>
  );
}
