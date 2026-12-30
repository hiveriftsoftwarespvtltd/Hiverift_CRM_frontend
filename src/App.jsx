import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

// Public Pages
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/auth/LoginPage';

// Core Dashboard
import DashboardPage from './pages/dashboard/DashboardPage';

// Calling & Telecalling
import CallingPage from './pages/calling/CallingPage';

// Sales & CRM
import LeadsPage from './pages/leads/LeadsPage';
import LeadDetailPage from './pages/leads/LeadDetailPage';
import WhatsAppInboxPage from './pages/whatsapp/WhatsAppInboxPage';
import ClientsPage from './pages/clients/ClientsPage';
import ClientDetailPage from './pages/clients/ClientDetailPage';
import QuotationsPage from './pages/sales/QuotationsPage';
import PublicProposalViewPage from './pages/sales/PublicProposalViewPage';
import InvoicesPage from './pages/invoices/InvoicesPage';

// Operations
import ProjectsPage from './pages/projects/ProjectsPage';
import ProjectDetailPage from './pages/projects/ProjectDetailPage';
import TaskTrackerPage from './pages/tasks/TaskTrackerPage';
import TaskTimelogsPage from './pages/tasks/TaskTimelogsPage';
import CalendarCapacityPage from './pages/capacity/CalendarCapacityPage';
import PaymentsPage from './pages/payments/PaymentsPage';
import RenewalsPage from './pages/renewals/RenewalsPage';

// Team & HR
import AttendancePage from './pages/team/AttendancePage';
import LeavesPage from './pages/team/LeavesPage';
import EmployeesPage from './pages/team/EmployeesPage';
import WfhMonitoringPage from './pages/team/WfhMonitoringPage';

// Analytics & Admin
import ReportsPage from './pages/reports/ReportsPage';
import AuditLogsPage from './pages/audit/AuditLogsPage';
import SettingsPage from './pages/settings/SettingsPage';
import AccountsPage from './pages/accounts/AccountsPage';

// Enterprise ERP & Master Modules
import ExecutiveDashboardPage from './pages/erp/ExecutiveDashboardPage';
import GeneralLedgerPage from './pages/erp/GeneralLedgerPage';
import ProcurementPage from './pages/erp/ProcurementPage';
import PayrollPage from './pages/erp/PayrollPage';
import ReconciliationPage from './pages/erp/ReconciliationPage';
import RecruitmentPage from './pages/recruitment/RecruitmentPage';
import SprintsPage from './pages/sprints/SprintsPage';
import TimesheetsPage from './pages/timesheets/TimesheetsPage';
import DocumentsPage from './pages/documents/DocumentsPage';
import ClientPortalPage from './pages/client-portal/ClientPortalPage';
import TicketsPage from './pages/tickets/TicketsPage';

// WhatsApp Campaigns Module
import WhatsAppDashboardPage from './pages/whatsapp-campaigns/WhatsAppDashboardPage';
import WhatsAppCrmLeadsPage from './pages/whatsapp-campaigns/WhatsAppCrmLeadsPage';
import WhatsAppImportedLeadsPage from './pages/whatsapp-campaigns/WhatsAppImportedLeadsPage';
import WhatsAppImportLeadsPage from './pages/whatsapp-campaigns/WhatsAppImportLeadsPage';
import WhatsAppTemplatesPage from './pages/whatsapp-campaigns/WhatsAppTemplatesPage';
import WhatsAppCampaignsPage from './pages/whatsapp-campaigns/WhatsAppCampaignsPage';
import WhatsAppCampaignReportsPage from './pages/whatsapp-campaigns/WhatsAppCampaignReportsPage';
import WhatsAppSettingsPage from './pages/whatsapp-campaigns/WhatsAppSettingsPage';
import WhatsAppOptOutsPage from './pages/whatsapp-campaigns/WhatsAppOptOutsPage';
import WhatsAppImportBatchesPage from './pages/whatsapp-campaigns/WhatsAppImportBatchesPage';
import WhatsAppLiveMonitorPage from './pages/whatsapp-campaigns/WhatsAppLiveMonitorPage';

// Google Sheets Two-Way Sync Module (Phase 1 Foundation)
import GoogleSheetsDashboardPage from './pages/google-sheets/GoogleSheetsDashboardPage';
import GoogleConnectedAccountsPage from './pages/google-sheets/GoogleConnectedAccountsPage';
import GoogleLinkedSpreadsheetsPage from './pages/google-sheets/GoogleLinkedSpreadsheetsPage';
import GoogleWorksheetManagementPage from './pages/google-sheets/GoogleWorksheetManagementPage';
import GoogleColumnMappingPage from './pages/google-sheets/GoogleColumnMappingPage';
import GoogleSyncSettingsPage from './pages/google-sheets/GoogleSyncSettingsPage';
import GoogleSyncLogsPage from './pages/google-sheets/GoogleSyncLogsPage';
import GoogleFailedSyncEventsPage from './pages/google-sheets/GoogleFailedSyncEventsPage';
import GoogleConflictManagementPage from './pages/google-sheets/GoogleConflictManagementPage';

// Marketing Lead Tracking Module (Zero-PII)
import MarketingDashboardPage from './pages/marketing/MarketingDashboardPage';
import MarketingLeadSearchPage from './pages/marketing/MarketingLeadSearchPage';
import MarketingCampaignPerformancePage from './pages/marketing/MarketingCampaignPerformancePage';
import MarketingReportsPage from './pages/marketing/MarketingReportsPage';

// Traffic Tracking & Marketing Attribution Module
import AttributionOverviewPage from './pages/attribution/AttributionOverviewPage';
import TrafficSourcesPage from './pages/attribution/TrafficSourcesPage';
import CampaignManagementPage from './pages/attribution/CampaignManagementPage';
import UtmBuilderPage from './pages/attribution/UtmBuilderPage';
import UtmRegistryPage from './pages/attribution/UtmRegistryPage';
import LeadAttributionPage from './pages/attribution/LeadAttributionPage';
import ConversionTrackingPage from './pages/attribution/ConversionTrackingPage';
import SalesFunnelPage from './pages/attribution/SalesFunnelPage';
import MarketingPerformancePage from './pages/attribution/MarketingPerformancePage';
import RoiRevenuePage from './pages/attribution/RoiRevenuePage';
import IntegrationSettingsPage from './pages/attribution/IntegrationSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Home & Auth Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/proposals/view/:id" element={<PublicProposalViewPage />} />

          {/* Protected Application Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Common Base Routes */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/task-tracker" element={<TaskTrackerPage />} />
              <Route path="/tasks" element={<TaskTrackerPage />} />
              <Route path="/tasks/timelogs" element={<TaskTimelogsPage />} />
              <Route path="/timelogs" element={<TaskTimelogsPage />} />
              <Route path="/calendar-capacity" element={<CalendarCapacityPage />} />
              <Route path="/capacity-planner" element={<CalendarCapacityPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/team/attendance" element={<AttendancePage />} />
              <Route path="/leaves" element={<LeavesPage />} />
              <Route path="/team/leaves" element={<LeavesPage />} />

              {/* Sales & CRM Core Routes */}
              <Route element={<ProtectedRoute roles={['sales', 'admin', 'management', 'super_admin', 'superadmin', 'sub_admin']} />}>
                <Route path="/calling" element={<CallingPage />} />
                <Route path="/leads" element={<LeadsPage />} />
                <Route path="/leads/:id" element={<LeadDetailPage />} />
                <Route path="/whatsapp-inbox" element={<WhatsAppInboxPage />} />
                <Route path="/whatsapp-campaigns/inbox" element={<WhatsAppInboxPage />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/clients/:id" element={<ClientDetailPage />} />
                <Route path="/quotations" element={<QuotationsPage />} />
                <Route path="/invoices" element={<InvoicesPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/renewals" element={<RenewalsPage />} />
              </Route>

              {/* Operations & Projects Routes (Tech, Sales & Admin) */}
              <Route element={<ProtectedRoute roles={['sales', 'development', 'digital_marketing', 'marketing', 'tech', 'employee', 'staff']} />}>
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetailPage />} />
                <Route path="/sprints" element={<SprintsPage />} />
                <Route path="/timesheets" element={<TimesheetsPage />} />
                <Route path="/tickets" element={<TicketsPage />} />
              </Route>

              {/* Documents Library — Accessible to Staff, Admin & Client */}
              <Route element={<ProtectedRoute roles={['client', 'sales', 'development', 'digital_marketing', 'marketing', 'tech', 'employee', 'staff', 'hr', 'admin', 'management', 'super_admin']} />}>
                <Route path="/documents" element={<DocumentsPage />} />
              </Route>

              {/* HR & Management Restricted Routes */}
              <Route element={<ProtectedRoute roles={['hr']} />}>
                <Route path="/employees" element={<EmployeesPage />} />
                <Route path="/team/employees" element={<EmployeesPage />} />
                <Route path="/recruitment" element={<RecruitmentPage />} />
                <Route path="/wfh" element={<WfhMonitoringPage />} />
                <Route path="/wfh-monitoring" element={<WfhMonitoringPage />} />
              </Route>

              {/* Executive ERP & Admin Restricted Routes */}
              <Route element={<ProtectedRoute roles={['admin', 'management']} />}>
                <Route path="/executive" element={<ExecutiveDashboardPage />} />
                <Route path="/general-ledger" element={<GeneralLedgerPage />} />
                <Route path="/procurement" element={<ProcurementPage />} />
                <Route path="/payroll" element={<PayrollPage />} />
                <Route path="/reconciliation" element={<ReconciliationPage />} />
                <Route path="/accounts" element={<AccountsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/audit" element={<AuditLogsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/profile" element={<SettingsPage />} />
              </Route>

              {/* WhatsApp Campaigns Module */}
              <Route element={<ProtectedRoute roles={['admin', 'management', 'super_admin', 'superadmin', 'sales']} />}>
                <Route path="/whatsapp-campaigns" element={<WhatsAppDashboardPage />} />
                <Route path="/whatsapp-campaigns/crm-leads" element={<WhatsAppCrmLeadsPage />} />
                <Route path="/whatsapp-campaigns/imported-leads" element={<WhatsAppImportedLeadsPage />} />
                <Route path="/whatsapp-campaigns/import-leads" element={<WhatsAppImportLeadsPage />} />
                <Route path="/whatsapp-campaigns/import-batches" element={<WhatsAppImportBatchesPage />} />
                <Route path="/whatsapp-campaigns/templates" element={<WhatsAppTemplatesPage />} />
                <Route path="/whatsapp-campaigns/campaigns" element={<WhatsAppCampaignsPage />} />
                <Route path="/whatsapp-campaigns/live-monitor" element={<WhatsAppLiveMonitorPage />} />
                <Route path="/whatsapp-campaigns/reports" element={<WhatsAppCampaignReportsPage />} />
                <Route path="/whatsapp-campaigns/opt-outs" element={<WhatsAppOptOutsPage />} />
              </Route>

              {/* WhatsApp Settings (Admin & Super Admin Only) */}
              <Route element={<ProtectedRoute roles={['admin', 'super_admin', 'superadmin']} />}>
                <Route path="/whatsapp-campaigns/settings" element={<WhatsAppSettingsPage />} />
              </Route>

              {/* Google Sheets Integration (Admin / Management Only) */}
              <Route element={<ProtectedRoute roles={['admin', 'super_admin', 'superadmin', 'management']} />}>
                <Route path="/google-sheets" element={<GoogleSheetsDashboardPage />} />
                <Route path="/google-sheets/accounts" element={<GoogleConnectedAccountsPage />} />
                <Route path="/google-sheets/spreadsheets" element={<GoogleLinkedSpreadsheetsPage />} />
                <Route path="/google-sheets/worksheets" element={<GoogleWorksheetManagementPage />} />
                <Route path="/google-sheets/mapping" element={<GoogleColumnMappingPage />} />
                <Route path="/google-sheets/settings" element={<GoogleSyncSettingsPage />} />
                <Route path="/google-sheets/logs" element={<GoogleSyncLogsPage />} />
                <Route path="/google-sheets/failed" element={<GoogleFailedSyncEventsPage />} />
                <Route path="/google-sheets/conflicts" element={<GoogleConflictManagementPage />} />
              </Route>

              {/* Marketing Lead Tracking Module (Department-Scoped Zero-PII) */}
              <Route element={<ProtectedRoute requireLeadTracking />}>
                <Route path="/marketing" element={<MarketingDashboardPage />} />
                <Route path="/marketing/search" element={<MarketingLeadSearchPage />} />
                <Route path="/marketing/campaigns" element={<MarketingCampaignPerformancePage />} />
                <Route path="/marketing/reports" element={<MarketingReportsPage />} />
              </Route>

              {/* Website Traffic Tracking & Marketing Attribution Module */}
              <Route element={<ProtectedRoute requireAttribution />}>
                <Route path="/attribution" element={<AttributionOverviewPage />} />
                <Route path="/attribution/sources" element={<TrafficSourcesPage />} />
                <Route path="/attribution/campaigns" element={<CampaignManagementPage />} />
                <Route path="/attribution/utm-builder" element={<UtmBuilderPage />} />
                <Route path="/attribution/utm-registry" element={<UtmRegistryPage />} />
                <Route path="/attribution/leads" element={<LeadAttributionPage />} />
                <Route path="/attribution/conversions" element={<ConversionTrackingPage />} />
                <Route path="/attribution/funnel" element={<SalesFunnelPage />} />
                <Route path="/attribution/performance" element={<MarketingPerformancePage />} />
                <Route path="/attribution/roi" element={<RoiRevenuePage />} />
                <Route path="/attribution/integrations" element={<IntegrationSettingsPage />} />
              </Route>

              {/* Client Portal Routes */}
              <Route element={<ProtectedRoute roles={['client', 'admin', 'management']} />}>
                <Route path="/client-portal" element={<ClientPortalPage />} />
              </Route>
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
