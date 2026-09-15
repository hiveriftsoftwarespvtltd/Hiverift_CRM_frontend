import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

// Auth Pages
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
import InvoicesPage from './pages/invoices/InvoicesPage';

// Operations
import ProjectsPage from './pages/projects/ProjectsPage';
import ProjectDetailPage from './pages/projects/ProjectDetailPage';
import TasksPage from './pages/tasks/TasksPage';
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

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Application Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Common Base Routes */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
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
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/clients/:id" element={<ClientDetailPage />} />
                <Route path="/quotations" element={<QuotationsPage />} />
                <Route path="/invoices" element={<InvoicesPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/renewals" element={<RenewalsPage />} />
              </Route>

              {/* Operations & Projects Routes (Tech, Sales & Admin) */}
              <Route element={<ProtectedRoute roles={['sales', 'development', 'digital_marketing', 'tech', 'employee', 'staff']} />}>
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:id" element={<ProjectDetailPage />} />
              </Route>

              {/* Tasks Routes (Tech & Admin) */}
              <Route element={<ProtectedRoute roles={['development', 'digital_marketing', 'tech', 'employee', 'staff']} />}>
                <Route path="/tasks" element={<TasksPage />} />
              </Route>

              {/* HR & Management Restricted Routes */}
              <Route element={<ProtectedRoute roles={['hr']} />}>
                <Route path="/employees" element={<EmployeesPage />} />
                <Route path="/team/employees" element={<EmployeesPage />} />
                <Route path="/wfh" element={<WfhMonitoringPage />} />
                <Route path="/wfh-monitoring" element={<WfhMonitoringPage />} />
              </Route>

              {/* Executive Admin Restricted Routes */}
              <Route element={<ProtectedRoute roles={['admin', 'management']} />}>
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/audit" element={<AuditLogsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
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
