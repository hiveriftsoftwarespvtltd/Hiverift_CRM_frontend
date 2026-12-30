import api from './axios';

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  refresh: (data) => api.post('/auth/refresh', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.put('/auth/me', data),
};

// Users / Team
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  resetPassword: (id, password) => api.put(`/users/${id}/reset-password`, { password }),
  delete: (id) => api.delete(`/users/${id}`),
};

// Leads
export const leadsAPI = {
  getAll: (params) => api.get('/leads', { params }),
  getOne: (id) => api.get(`/leads/${id}`),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  updateStatus: (id, status, lostReason) => {
    if (typeof status === 'object' && status !== null) {
      return api.put(`/leads/${id}/status`, status);
    }
    return api.put(`/leads/${id}/status`, { status, lostReason });
  },
  assign: (id, assignedTo) => api.put(`/leads/${id}/assign`, { assignedTo }),
  addFollowup: (id, data) => api.post(`/leads/${id}/followups`, data),
  addNote: (id, text) => api.post(`/leads/${id}/notes`, { text }),
  qualifyLead: (id, data) => api.post(`/leads/${id}/qualify`, data),
  bookAppointment: (id, data) => api.post(`/leads/${id}/appointment`, data),
  delete: (id) => api.delete(`/leads/${id}`),
  getStats: () => api.get('/leads/stats'),
  getTodayFollowups: () => api.get('/leads/today-followups'),
  getUpcomingReminders: () => api.get('/leads/upcoming-reminders'),
  logReminderOutcome: (id, data) => api.post(`/leads/${id}/reminder-outcome`, data),
  importLeads: (leads) => api.post('/leads/import', { leads }),
  bulkDelete: (ids) => api.post('/leads/bulk-delete', { ids }),
};

// Deals / Opportunities (M02)
export const dealsAPI = {
  getAll: (params) => api.get('/deals', { params }),
  getOne: (id) => api.get(`/deals/${id}`),
  create: (data) => api.post('/deals', data),
  update: (id, data) => api.put(`/deals/${id}`, data),
  delete: (id) => api.delete(`/deals/${id}`),
  getSummary: () => api.get('/deals/summary'),
};

// Service Packages & Rate Cards (M03 / COM-03)
export const servicePackagesAPI = {
  getAll: (params) => api.get('/service-packages', { params }),
  getOne: (id) => api.get(`/service-packages/${id}`),
  create: (data) => api.post('/service-packages', data),
  update: (id, data) => api.put(`/service-packages/${id}`, data),
  delete: (id) => api.delete(`/service-packages/${id}`),
};

// Clients
export const clientsAPI = {
  getAll: (params) => api.get('/clients', { params }),
  getOne: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
};

// Quotations
export const quotationsAPI = {
  getAll: (params) => api.get('/quotations', { params }),
  getOne: (id) => api.get(`/quotations/${id}`),
  create: (data) => api.post('/quotations', data),
  update: (id, data) => api.put(`/quotations/${id}`, data),
  updateStatus: (id, status) => api.put(`/quotations/${id}/status`, { status }),
  createRevision: (id, data) => api.post(`/quotations/${id}/create-revision`, data),
  getVersions: (id) => api.get(`/quotations/${id}/versions`),
  getPublic: (id) => api.get(`/quotations/public/${id}`),
  acceptPublic: (id, data) => api.post(`/quotations/public/${id}/accept`, data),
  requestChangesPublic: (id, data) => api.post(`/quotations/public/${id}/request-changes`, data),
  requestApproval: (id) => api.post(`/quotations/${id}/request-approval`),
  approve: (id) => api.post(`/quotations/${id}/approve`),
  reject: (id, reason) => api.post(`/quotations/${id}/reject`, { reason }),
  sendEmail: (id) => api.post(`/quotations/${id}/send-email`),
  delete: (id) => api.delete(`/quotations/${id}`),
  bulkDelete: (ids) => api.post('/quotations/bulk-delete', { ids }),
};

// Projects
export const projectsAPI = {
  getAll: (params) => api.get('/projects', { params }),
  getOne: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  updateStatus: (id, status) => api.put(`/projects/${id}/status`, { status }),
  updateProgress: (id, progress) => api.put(`/projects/${id}/progress`, { progress }),
  addNote: (id, text) => api.post(`/projects/${id}/notes`, { text }),
  addAttachment: (id, data) => api.post(`/projects/${id}/attachments`, data),
  removeAttachment: (id, index) => api.delete(`/projects/${id}/attachments/${index}`),
  getStats: () => api.get('/projects/stats'),
  delete: (id) => api.delete(`/projects/${id}`),
};

// Tasks & Work Management System
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  updateStatus: (id, data) => api.put(`/tasks/${id}/status`, typeof data === 'string' ? { status: data } : data),
  approveCrossDept: (id, data) => api.post(`/tasks/${id}/cross-dept/approve`, data),
  rejectCrossDept: (id, data) => api.post(`/tasks/${id}/cross-dept/reject`, data),
  requestReassign: (id, data) => api.post(`/tasks/${id}/reassign`, data),
  approveReassign: (id) => api.post(`/tasks/${id}/reassign/approve`),
  rejectReassign: (id, data) => api.post(`/tasks/${id}/reassign/reject`, data),
  logTimeSession: (data) => api.post('/tasks/time-session', data),
  getAuditTrail: (id) => api.get(`/tasks/${id}/audit-trail`),
  getWorkloadSummary: () => api.get('/tasks/workload/summary'),
  getProgress: (projectId) => api.get(`/tasks/${projectId}/progress`),
  toggleChecklist: (id, index) => api.patch(`/tasks/${id}/checklist/${index}/toggle`),
  addComment: (id, comment) => api.post(`/tasks/${id}/comments`, { comment }),
  deleteComment: (id, commentId) => api.delete(`/tasks/${id}/comments/${commentId}`),
  addAttachment: (id, data) => api.post(`/tasks/${id}/attachments`, data),
  removeAttachment: (id, index) => api.delete(`/tasks/${id}/attachments/${index}`),
  getMetricsOverview: (params) => api.get('/tasks/metrics/overview', { params }),
  getDepartmentMetrics: () => api.get('/tasks/metrics/departments'),
  reopen: (id, reason) => api.post(`/tasks/${id}/reopen`, { reason }),
  delete: (id) => api.delete(`/tasks/${id}`),
  getActiveTimer: () => api.get('/tasks/timer/active'),
  startTimer: (data) => api.post('/tasks/timer/start', data),
  pauseTimer: (timerId) => api.post('/tasks/timer/pause', { timerId }),
  resumeTimer: (timerId) => api.post('/tasks/timer/resume', { timerId }),
  stopTimer: (data) => api.post('/tasks/timer/stop', data),
  getTimeEntries: (params) => api.get('/tasks/timer/entries', { params }),
  deleteTimeEntry: (id) => api.delete(`/tasks/timer/entries/${id}`),
  getMyTaskBadge: () => api.get('/tasks/my-summary/badge'),
  logManualTime: (data) => api.post('/tasks/timer/manual', data),
  triggerSlaAlerts: () => api.post('/tasks/cron/check-sla-overdue'),
};

// Support Tickets System (Workflows 9 & 10)
export const ticketsAPI = {
  getAll: (params) => api.get('/tickets', { params }),
  getOne: (id) => api.get(`/tickets/${id}`),
  create: (data) => api.post('/tickets', data),
  assign: (id, data) => api.put(`/tickets/${id}/assign`, data),
  investigate: (id) => api.put(`/tickets/${id}/investigate`),
  escalate: (id, data) => api.put(`/tickets/${id}/escalate`, data),
  resolve: (id, data) => api.put(`/tickets/${id}/resolve`, data),
  close: (id) => api.put(`/tickets/${id}/close`),
  createLinkedTasks: (id) => api.post(`/tickets/${id}/create-linked-tasks`),
};

// Admin Calendar & Team Capacity Planning Module
export const capacityAPI = {
  getOverview: (params) => api.get('/capacity/overview', { params }),
  getCalendar: (params) => api.get('/capacity/calendar', { params }),
  checkProjectCapacity: (data) => api.post('/capacity/check-project', data),
  checkEmployeeCapacity: (userId, params) => api.get(`/capacity/employee-check/${userId}`, { params }),
};

// Payments
export const paymentsAPI = {
  getAll: (params) => api.get('/payments', { params }),
  getOne: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
  getSummary: () => api.get('/payments/summary'),
};

// Renewals
export const renewalsAPI = {
  getAll: (params) => api.get('/renewals', { params }),
  getOne: (id) => api.get(`/renewals/${id}`),
  create: (data) => api.post('/renewals', data),
  update: (id, data) => api.put(`/renewals/${id}`, data),
  renew: (id, data) => api.put(`/renewals/${id}/renew`, data),
  delete: (id) => api.delete(`/renewals/${id}`),
  getDashboard: () => api.get('/renewals/dashboard'),
};

// Attendance
export const attendanceAPI = {
  getAll: (params) => api.get('/attendance', { params }),
  getMy: () => api.get('/attendance/my'),
  checkIn: (data) => api.post('/attendance/checkin', data),
  checkOut: () => api.put('/attendance/checkout'),
  startBreak: (type) => api.post('/attendance/start-break', { type }),
  endBreak: () => api.post('/attendance/end-break'),
  resetToday: () => api.post('/attendance/reset-today'),
  delete: (id) => api.delete(`/attendance/${id}`),
  getTodaySummary: () => api.get('/attendance/today-summary'),
  getMonthlyReport: (params) => api.get('/attendance/monthly-report', { params }),
  updateOvertime: (id, data) => api.put(`/attendance/${id}/overtime`, data),
  editTime: (id, data) => api.put(`/attendance/${id}/edit-time`, data),
  resetRecord: (id, data) => api.delete(`/attendance/${id}/reset-record`, { data }),
  getHolidays: (params) => api.get('/attendance/holidays', { params }),
  createHoliday: (data) => api.post('/attendance/holidays', data),
  deleteHoliday: (id) => api.delete(`/attendance/holidays/${id}`),
};

// Leaves
export const leavesAPI = {
  getAll: (params) => api.get('/leaves', { params }),
  apply: (data) => api.post('/leaves', data),
  approve: (id) => api.put(`/leaves/${id}/approve`),
  reject: (id, reason) => api.put(`/leaves/${id}/reject`, { reason }),
};

// Calling / Telecalling
export const callingAPI = {
  uploadBatch: (data) => api.post('/calling/upload', data),
  assignContacts: (data) => api.post('/calling/assign', data),
  getMyQueue: (params) => api.get('/calling/my-queue', { params }),
  getAllContacts: (params) => api.get('/calling/contacts', { params }),
  getBatches: (params) => api.get('/calling/batches', { params }),
  logCall: (id, data) => api.post(`/calling/log-call/${id}`, data),
  convertToLead: (id) => api.post(`/calling/convert-to-lead/${id}`),
  getStats: () => api.get('/calling/stats'),
  deleteBatch: (id) => api.delete(`/calling/batches/${id}`),
  deleteContact: (id) => api.delete(`/calling/contacts/${id}`),
};

// Notifications
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete('/notifications'),
};

// Audit Logs
export const auditAPI = {
  getAll: (params) => api.get('/audit', { params }),
};

// Reports
export const reportsAPI = {
  sales: (params) => api.get('/reports/sales', { params }),
  projects: (params) => api.get('/reports/projects', { params }),
  employees: (params) => api.get('/reports/employees', { params }),
  renewals: (params) => api.get('/reports/renewals', { params }),
  finance: (params) => api.get('/reports/finance', { params }),
};

// Dashboard
export const dashboardAPI = {
  admin: (params) => api.get('/dashboard/admin', { params }),
  sales: (params) => api.get('/dashboard/sales', { params }),
  tech: (params) => api.get('/dashboard/tech', { params }),
  hr: (params) => api.get('/dashboard/hr', { params }),
};

// Invoices (Admin & Management Only)
export const invoicesAPI = {
  getAll: (params) => api.get('/invoices', { params }),
  getStats: () => api.get('/invoices/stats'),
  getOne: (id) => api.get(`/invoices/${id}`),
  create: (data) => api.post('/invoices', data),
  update: (id, data) => api.put(`/invoices/${id}`, data),
  recordPayment: (id, data) => api.post(`/invoices/${id}/payments`, data),
  delete: (id) => api.delete(`/invoices/${id}`),
  sendEmail: (id, data) => api.post(`/invoices/${id}/send-email`, data),
};

// WFH Employee Monitoring System
export const monitoringAPI = {
  generateToken: () => api.post('/monitoring/device/token'),
  getDeviceStatus: () => api.get('/monitoring/device/status'),
  getDashboardStats: () => api.get('/monitoring/dashboard'),
  getLiveMonitoring: () => api.get('/monitoring/live'),
  getEmployeeDetails: (id, date) => api.get(`/monitoring/employee/${id}/details`, { params: { date } }),
  getApplicationSummary: (params) => api.get('/monitoring/applications/summary', { params }),
  getDevices: () => api.get('/monitoring/devices'),
  revokeDevice: (id) => api.delete(`/monitoring/devices/${id}`),
  deleteDevicePermanently: (id) => api.delete(`/monitoring/devices/${id}/permanent`),
  getReports: (params) => api.get('/monitoring/reports', { params }),
  deleteReport: (id) => api.delete(`/monitoring/reports/${id}`),
};

// System Settings
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};

// Meta WhatsApp Cloud API
export const metaAPI = {
  sendWhatsAppMessage: (data) => api.post('/meta/whatsapp/send-message', data),
  sendWhatsAppTemplate: (data) => api.post('/meta/whatsapp/send-template', data),
  getWhatsAppConversations: () => api.get('/meta/whatsapp/conversations'),
  deleteMessage: (leadId, messageId) => api.delete(`/meta/whatsapp/messages/${leadId}/${messageId}`),
  clearConversation: (leadId) => api.delete(`/meta/whatsapp/conversations/${leadId}/clear`),
};

// Accounts & Finance Management
export const accountsAPI = {
  getOverview: (params) => api.get('/accounts/overview', { params }),
  getCategories: () => api.get('/accounts/categories'),
  getAccounts: () => api.get('/accounts/list'),
  createAccount: (data) => api.post('/accounts/list', data),
  updateAccount: (id, data) => api.put(`/accounts/list/${id}`, data),
  deleteAccount: (id, params) => api.delete(`/accounts/list/${id}`, { params }),
  getTransactions: (params) => api.get('/accounts/transactions', { params }),
  createTransaction: (data) => api.post('/accounts/transactions', data),
  deleteTransaction: (id) => api.delete(`/accounts/transactions/${id}`),
};

// Approvals Management (COM-05 / M17)
export const approvalsAPI = {
  createRequest: (data) => api.post('/approvals/request', data),
  getPending: () => api.get('/approvals/pending'),
  getEntityHistory: (type, id) => api.get(`/approvals/entity/${type}/${id}`),
  decide: (id, data) => api.post(`/approvals/${id}/decision`, data),
  getAll: (params) => api.get('/approvals', { params }),
};

// Client Portal (M14)
export const clientPortalAPI = {
  getOverview: () => api.get('/client-portal/overview'),
  getProjects: () => api.get('/client-portal/projects'),
  getProjectDetails: (id) => api.get(`/client-portal/projects/${id}`),
  getDeliverables: () => api.get('/client-portal/deliverables'),
  signoffDeliverable: (id, data) => api.post(`/client-portal/deliverables/${id}/signoff`, data),
  getTickets: () => api.get('/client-portal/tickets'),
  createTicket: (data) => api.post('/client-portal/tickets', data),
  getInvoices: () => api.get('/client-portal/invoices'),
};

// Sprints & Engineering Releases (M06)
export const sprintsAPI = {
  createSprint: (data) => api.post('/sprints', data),
  getByProject: (projectId) => api.get(`/sprints/project/${projectId}`),
  getSprintDetails: (id) => api.get(`/sprints/${id}`),
  updateSprint: (id, data) => api.put(`/sprints/${id}`, data),
  assignTasks: (id, taskIds) => api.post(`/sprints/${id}/tasks`, { taskIds }),
  removeTask: (taskId) => api.delete(`/sprints/tasks/${taskId}`),
  getBacklog: (projectId) => api.get(`/sprints/project/${projectId}/backlog`),

  // Releases & Gates
  createRelease: (data) => api.post('/sprints/releases', data),
  getReleasesByProject: (projectId) => api.get(`/sprints/releases/project/${projectId}`),
  verifyGate: (id, data) => api.post(`/sprints/releases/${id}/verify-gate`, data),
  decideGoNoGo: (id, data) => api.post(`/sprints/releases/${id}/go-nogo`, data),
};

// Recruitment ATS (M09)
export const recruitmentAPI = {
  // Requisitions
  createRequisition: (data) => api.post('/recruitment/requisitions', data),
  getRequisitions: (params) => api.get('/recruitment/requisitions', { params }),
  getRequisitionById: (id) => api.get(`/recruitment/requisitions/${id}`),

  // Candidates & Pipeline
  createCandidate: (data) => api.post('/recruitment/candidates', data),
  getCandidates: (params) => api.get('/recruitment/candidates', { params }),
  getCandidateById: (id) => api.get(`/recruitment/candidates/${id}`),
  updateStage: (id, data) => api.put(`/recruitment/candidates/${id}/stage`, data),
  addScorecard: (id, data) => api.post(`/recruitment/candidates/${id}/scorecards`, data),
  manageOffer: (id, data) => api.post(`/recruitment/candidates/${id}/offer`, data),
  convertToEmployee: (id, data) => api.post(`/recruitment/candidates/${id}/convert-to-employee`, data),
};

// Employee Lifecycle (M08)
export const employeeLifecycleAPI = {
  // Checklists (Onboarding / Offboarding)
  createChecklist: (data) => api.post('/employee-lifecycle/checklists', data),
  getChecklists: (employeeId) => api.get(`/employee-lifecycle/checklists/employee/${employeeId}`),
  toggleChecklistItem: (id, data) => api.put(`/employee-lifecycle/checklists/${id}/toggle`, data),

  // Equipment Custody
  createEquipment: (data) => api.post('/employee-lifecycle/equipment', data),
  getAllEquipment: (params) => api.get('/employee-lifecycle/equipment', { params }),
  assignEquipment: (id, data) => api.post(`/employee-lifecycle/equipment/${id}/assign`, data),
  returnEquipment: (id, data) => api.post(`/employee-lifecycle/equipment/${id}/return`, data),

  // Certifications
  addCertification: (data) => api.post('/employee-lifecycle/certifications', data),
  getCertifications: (employeeId) => api.get(`/employee-lifecycle/certifications/employee/${employeeId}`),
  getExpiringCertifications: (days) => api.get('/employee-lifecycle/certifications/expiring', { params: { days } }),
};

// Centralized Document Management (M15)
export const documentsAPI = {
  create: (data) => api.post('/documents', data),
  getAll: (params) => api.get('/documents', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  addVersion: (id, data) => api.post(`/documents/${id}/version`, data),
  getExpiring: (days) => api.get('/documents/expiring', { params: { days } }),
  archive: (id) => api.delete(`/documents/${id}`),
};

// Timesheets & Hours Approval (M07)
export const timesheetsAPI = {
  generateWeekly: (data) => api.post('/timesheets/generate', data),
  submit: (id) => api.post(`/timesheets/${id}/submit`),
  approveOrReject: (id, data) => api.post(`/timesheets/${id}/decision`, data),
  getPending: () => api.get('/timesheets/pending'),
  getMyTimesheets: () => api.get('/timesheets/my-timesheets'),
  getById: (id) => api.get(`/timesheets/${id}`),
};

// General Ledger & Double-Entry Accounting (M11)
export const generalLedgerAPI = {
  // Chart of Accounts
  createAccount: (data) => api.post('/general-ledger/accounts', data),
  getAccounts: (params) => api.get('/general-ledger/accounts', { params }),

  // Journals
  createJournal: (data) => api.post('/general-ledger/journals', data),
  getJournals: (params) => api.get('/general-ledger/journals', { params }),
  getJournalById: (id) => api.get(`/general-ledger/journals/${id}`),
  reverseJournal: (id, data) => api.post(`/general-ledger/journals/${id}/reverse`, data),

  // Trial Balance & Periods
  getTrialBalance: (params) => api.get('/general-ledger/trial-balance', { params }),
  lockPeriod: (data) => api.post('/general-ledger/periods/lock', data),
  getPeriods: () => api.get('/general-ledger/periods'),
};

// Procurement & Vendor Master (M13)
export const procurementAPI = {
  // Vendors
  createVendor: (data) => api.post('/procurement/vendors', data),
  getVendors: (params) => api.get('/procurement/vendors', { params }),
  getVendorById: (id) => api.get(`/procurement/vendors/${id}`),

  // Purchase Orders
  createPO: (data) => api.post('/procurement/purchase-orders', data),
  getPOs: (params) => api.get('/procurement/purchase-orders', { params }),
  approvePO: (id, notes) => api.post(`/procurement/purchase-orders/${id}/approve`, { notes }),
  receivePO: (id) => api.post(`/procurement/purchase-orders/${id}/receive`),

  // Software Licences
  createLicence: (data) => api.post('/procurement/licences', data),
  getLicences: () => api.get('/procurement/licences'),
  assignSeat: (id, data) => api.post(`/procurement/licences/${id}/assign-seat`, data),
  getExpiringLicences: (days) => api.get('/procurement/licences/expiring', { params: { days } }),
};

// Payroll Management (M12)
export const payrollAPI = {
  // Salary Structure
  upsertSalaryStructure: (data) => api.post('/payroll/salary-structure', data),
  getAllSalaryStructures: () => api.get('/payroll/salary-structures'),
  getSalaryStructure: (employeeId) => api.get(`/payroll/salary-structure/${employeeId}`),

  // Runs
  generateDraft: (data) => api.post('/payroll/runs/draft', data),
  approveRun: (id) => api.post(`/payroll/runs/${id}/approve`),
  processRun: (id) => api.post(`/payroll/runs/${id}/process`),
  getAllRuns: () => api.get('/payroll/runs'),

  // Payslips
  getMyPayslips: () => api.get('/payroll/my-payslips'),
  getPayslipById: (id) => api.get(`/payroll/payslips/${id}`),
};

// AR/AP Reconciliation & Credit Notes (M10)
export const reconciliationAPI = {
  createCreditNote: (data) => api.post('/reconciliation/credit-notes', data),
  getCreditNotes: (params) => api.get('/reconciliation/credit-notes', { params }),
  getArAgeing: () => api.get('/reconciliation/ar-ageing'),
  getApAgeing: () => api.get('/reconciliation/ap-ageing'),
  getSummary: () => api.get('/reconciliation/summary'),
};

// Executive Analytics & Monthly Close (M16)
export const executiveAPI = {
  getCurrentSnapshot: (params) => api.get('/executive/snapshots/current', { params }),
  closeMonth: (data) => api.post('/executive/snapshots/close-month', data),
  getSnapshotHistory: () => api.get('/executive/snapshots/history'),
  getSnapshotByPeriod: (period) => api.get(`/executive/snapshots/${period}`),
};

// WhatsApp Campaigns & Lead Import Module
export const whatsappCampaignsAPI = {
  getDashboardStats: () => api.get('/whatsapp-campaigns/dashboard-stats'),
  getCrmLeads: (params) => api.get('/whatsapp-campaigns/crm-leads', { params }),
  getImportedLeads: (params) => api.get('/whatsapp-campaigns/imported-leads', { params }),
  createImportedLead: (data) => api.post('/whatsapp-campaigns/imported-leads', data),
  updateImportedLead: (id, data) => api.put(`/whatsapp-campaigns/imported-leads/${id}`, data),
  deleteImportedLead: (id) => api.delete(`/whatsapp-campaigns/imported-leads/${id}`),
  bulkDeleteImportedLeads: (ids) => api.post('/whatsapp-campaigns/imported-leads/bulk-delete', { ids }),
  exportImportedLeads: (ids) => api.get('/whatsapp-campaigns/imported-leads/export', { params: { ids: ids?.join(',') }, responseType: 'blob' }),
  parseFile: (formData) => api.post('/whatsapp-campaigns/parse-file', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  importLeads: (data) => api.post('/whatsapp-campaigns/import', data),
  getImportBatches: (params) => api.get('/whatsapp-campaigns/import-batches', { params }),
  deleteImportBatch: (batchId, deleteLeads = false) =>
    api.delete(`/whatsapp-campaigns/import-batches/${batchId}`, { params: { deleteLeads } }),
  getSalesEmployees: () => api.get('/whatsapp-campaigns/sales-employees'),
  getTemplates: (params) => api.get('/whatsapp-campaigns/templates', { params }),
  getTemplate: (id) => api.get(`/whatsapp-campaigns/templates/${id}`),
  createTemplate: (data) => api.post('/whatsapp-campaigns/templates', data),
  updateTemplate: (id, data) => api.put(`/whatsapp-campaigns/templates/${id}`, data),
  deleteTemplate: (id) => api.delete(`/whatsapp-campaigns/templates/${id}`),
  syncMetaTemplates: () => api.post('/whatsapp-campaigns/templates/sync'),
  resetOfficialTemplates: () => api.post('/whatsapp-campaigns/templates/reset-official'),
  getCampaigns: (params) => api.get('/whatsapp-campaigns/campaigns', { params }),
  getCampaign: (id) => api.get(`/whatsapp-campaigns/campaigns/${id}`),
  createCampaign: (data) => api.post('/whatsapp-campaigns/campaigns', data),
  pauseCampaign: (id) => api.post(`/whatsapp-campaigns/campaigns/${id}/pause`),
  resumeCampaign: (id) => api.post(`/whatsapp-campaigns/campaigns/${id}/resume`),
  stopCampaign: (id) => api.post(`/whatsapp-campaigns/campaigns/${id}/stop`),
  rescheduleCampaign: (id, data) => api.post(`/whatsapp-campaigns/campaigns/${id}/reschedule`, data),
  retryFailedCampaign: (id) => api.post(`/whatsapp-campaigns/campaigns/${id}/retry-failed`),
  sendTestCampaign: (data) => api.post('/whatsapp-campaigns/campaigns/test-send', data),
  deleteCampaign: (id) => api.delete(`/whatsapp-campaigns/campaigns/${id}`),
  getLiveProgress: (id) => api.get(`/whatsapp-campaigns/campaigns/${id}/live`),
  getCampaignReport: (id, params) => api.get(`/whatsapp-campaigns/campaigns/${id}/reports`, { params }),
  exportCampaignReport: (id, params) => api.get(`/whatsapp-campaigns/campaigns/${id}/reports/export`, { params, responseType: 'blob' }),
  exportCampaignReportExcel: (id, params) => api.get(`/whatsapp-campaigns/campaigns/${id}/reports/export-excel`, { params, responseType: 'blob' }),
  getOptOuts: (params) => api.get('/whatsapp-campaigns/opt-outs', { params }),
  addOptOut: (data) => api.post('/whatsapp-campaigns/opt-outs', data),
  resubscribeOptOut: (id, reason) => api.post(`/whatsapp-campaigns/opt-outs/${id}/resubscribe`, { reason }),
  getSettings: () => api.get('/whatsapp-campaigns/settings'),
  updateSettings: (data) => api.put('/whatsapp-campaigns/settings', data),
  testConnection: () => api.post('/whatsapp-campaigns/settings/test'),

  // WhatsApp Inbox Management
  getInboxConversations: (params) => api.get('/whatsapp-campaigns/inbox/conversations', { params }),
  getInboxMessages: (id, params) => api.get(`/whatsapp-campaigns/inbox/conversations/${id}/messages`, { params }),
  sendInboxMessage: (id, data) => api.post(`/whatsapp-campaigns/inbox/conversations/${id}/messages`, data),
  assignInboxConversation: (id, employeeId) => api.post(`/whatsapp-campaigns/inbox/conversations/${id}/assign`, { employeeId }),
  getInboxStats: () => api.get('/whatsapp-campaigns/inbox/stats'),
  markInboxAsRead: (id) => api.post(`/whatsapp-campaigns/inbox/conversations/${id}/mark-read`),
  initInboxConversation: (data) => api.post('/whatsapp-campaigns/inbox/init-conversation', data),
  searchInboxLeads: (params) => api.get('/whatsapp-campaigns/inbox/search-leads', { params }),
  addInboxInternalNote: (id, text) => api.post(`/whatsapp-campaigns/inbox/conversations/${id}/notes`, { text }),
};

// Google Sheets Two-Way Synchronization Module (Phase 1 Foundation)
export const googleSheetsAPI = {
  getOAuthConfig: () => api.get('/google-sheets/oauth/config'),
  getOAuthUrl: (reconnectId) =>
    api.get('/google-sheets/oauth/url', { params: reconnectId ? { reconnectId } : undefined }),
  getConnections: () => api.get('/google-sheets/connections'),
  verifyConnection: (id) => api.post(`/google-sheets/connections/${id}/verify`),
  disconnectConnection: (id) => api.post(`/google-sheets/connections/${id}/disconnect`),
  listRemoteSpreadsheets: (connectionId, search) =>
    api.get('/google-sheets/remote/spreadsheets', {
      params: { connectionId, search: search || undefined },
    }),
  listRemoteWorksheets: (spreadsheetId, connectionId) =>
    api.get(`/google-sheets/remote/spreadsheets/${spreadsheetId}/worksheets`, {
      params: { connectionId },
    }),
  getWorksheetHeaders: (spreadsheetId, connectionId, worksheetName) =>
    api.get(`/google-sheets/remote/spreadsheets/${spreadsheetId}/headers`, {
      params: { connectionId, worksheetName },
    }),
  getCrmFields: () => api.get('/google-sheets/crm-fields'),
  getLinkedSpreadsheets: () => api.get('/google-sheets/spreadsheets'),
  getLinkedSpreadsheet: (id) => api.get(`/google-sheets/spreadsheets/${id}`),
  connectSpreadsheet: (data) => api.post('/google-sheets/spreadsheets', data),
  updateWorksheet: (id, data) => api.put(`/google-sheets/spreadsheets/${id}/worksheet`, data),
  disconnectSpreadsheet: (id) => api.delete(`/google-sheets/spreadsheets/${id}`),
  ensureCrmLeadIdColumn: (id) => api.post(`/google-sheets/spreadsheets/${id}/ensure-id-column`),
  validateMapping: (id, data) => api.post(`/google-sheets/spreadsheets/${id}/mapping/validate`, data),
  saveMapping: (id, data) => api.put(`/google-sheets/spreadsheets/${id}/mapping`, data),
  previewMapping: (id) => api.get(`/google-sheets/spreadsheets/${id}/mapping/preview`),
  getDashboard: () => api.get('/google-sheets/dashboard'),
  updateSyncSettings: (id, data) => api.put(`/google-sheets/spreadsheets/${id}/sync-settings`, data),
  manualSyncNow: (id) => api.post(`/google-sheets/spreadsheets/${id}/sync`),
  getAppsScript: (linkedId) => api.get('/google-sheets/apps-script', { params: linkedId ? { linkedId } : undefined }),
  getEvents: (params) => api.get('/google-sheets/events', { params }),
  getFailedEvents: (params) => api.get('/google-sheets/failed-events', { params }),
  getLogs: (params) => api.get('/google-sheets/logs', { params }),
  retryEvents: (eventIds) => api.post('/google-sheets/events/retry', { eventIds }),
  getConflicts: (params) => api.get('/google-sheets/conflicts', { params }),
  resolveConflict: (conflictId, data) => api.post(`/google-sheets/conflicts/${conflictId}/resolve`, data),
  archiveLead: (crmLeadId) => api.post(`/google-sheets/leads/${crmLeadId}/archive`),
};

// Marketing Lead Tracking Module (Zero-PII Anonymised Attribution & Reporting)
export const marketingAPI = {
  getSummary: (params) => api.get('/marketing/summary', { params }),
  getCampaigns: (params) => api.get('/marketing/campaigns', { params }),
  getLeads: (params) => api.get('/marketing/leads', { params }),
  searchExact: (q) => api.get('/marketing/search', { params: { q } }),
  exportCsv: (params) => api.get('/marketing/export', { params, responseType: 'blob' }),
  triggerSync: () => api.post('/marketing/sync'),
};

// Website Traffic Tracking & Marketing Attribution Module
export const attributionAPI = {
  // Analytics & Reporting
  getOverview: (params) => api.get('/attribution/analytics/overview', { params }),
  getTrafficSources: (params) => api.get('/attribution/analytics/traffic-sources', { params }),
  getSalesFunnel: (params) => api.get('/attribution/analytics/sales-funnel', { params }),
  getRoiReport: (params) => api.get('/attribution/analytics/roi', { params }),
  getEvents: (params) => api.get('/attribution/analytics/events', { params }),
  getLookerFeed: (page, params) => api.get(`/attribution/analytics/looker/${page}`, { params }),
  exportCsv: (params) => api.get('/attribution/analytics/export', { params, responseType: 'blob' }),

  // Multi-Touch Lead Attribution
  getAttributedLeads: (params) => api.get('/attribution/leads', { params }),
  getLeadAttributionDetail: (leadId) => api.get(`/attribution/leads/${leadId}`),
  syncExistingLeads: () => api.post('/attribution/sync-existing'),

  // UTM Builder, Campaign Registry & Spend Logs
  buildUtmUrl: (data) => api.post('/attribution/campaigns/utm/build', data),
  validateUtmUrl: (data) => api.post('/attribution/campaigns/utm/validate', data),
  getCampaigns: (params) => api.get('/attribution/campaigns', { params }),
  createCampaign: (data) => api.post('/attribution/campaigns', data),
  getCampaign: (id) => api.get(`/attribution/campaigns/${id}`),
  updateCampaign: (id, data) => api.put(`/attribution/campaigns/${id}`, data),
  archiveCampaign: (id, isArchived = true) =>
    api.post(`/attribution/campaigns/${id}/archive`, { isArchived }),
  getSpendLogs: (params) => api.get('/attribution/campaigns/spend', { params }),
  createSpendLog: (data) => api.post('/attribution/campaigns/spend', data),
  bulkImportSpend: (rows) => api.post('/attribution/campaigns/spend/bulk', { rows }),

  // Integrations & Website SDK
  getIntegrations: () => api.get('/attribution/integrations'),
  getSdkPreview: () => api.get('/attribution/integrations/sdk-preview'),
  updateIntegration: (provider, data) => api.put(`/attribution/integrations/${provider}`, data),
  syncIntegration: (provider, params) =>
    api.post(`/attribution/integrations/${provider}/sync`, null, { params }),
};

export default api;

