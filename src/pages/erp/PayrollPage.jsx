import { useState, useEffect } from 'react';
import { payrollAPI, usersAPI } from '../../api';
import {
  Banknote,
  Plus,
  RefreshCw,
  CheckCircle2,
  FileText,
  Users,
  Send,
  Eye,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function PayrollPage() {
  const [activeTab, setActiveTab] = useState('payruns'); // 'payruns' | 'structures' | 'payslips'
  const [payruns, setPayruns] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [myPayslips, setMyPayslips] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);

  // Form states
  const [draftData, setDraftData] = useState({
    period: new Date().toISOString().slice(0, 7),
  });

  const [structureData, setStructureData] = useState({
    employee: '',
    annualCtc: 600000,
    tdsMonthly: 0,
    ptMonthly: 200,
  });

  const extractUsers = (res) => {
    const raw = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.users)) return raw.users;
    if (Array.isArray(raw?.data?.users)) return raw.data.users;
    if (Array.isArray(raw?.data)) return raw.data;
    return [];
  };

  const loadEmployees = async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        usersAPI.getAll({ limit: 200 }),
        payrollAPI.getAllSalaryStructures ? payrollAPI.getAllSalaryStructures() : Promise.resolve({ data: [] }),
      ]);
      const rawUsers = extractUsers(uRes);
      const rawStructs = unpack(sRes);
      const structList = Array.isArray(rawStructs) ? rawStructs : (rawStructs?.structures || []);

      const structMap = new Map();
      structList.forEach((s) => {
        const empId = s.employee?._id || s.employee;
        if (empId) structMap.set(String(empId), s);
      });

      const enriched = rawUsers.map((u) => ({
        ...u,
        salaryStructure: structMap.get(String(u._id)) || u.salaryStructure || null,
      }));
      setEmployees(enriched);
    } catch (err) {
      console.error('Failed to load employees for payroll', err);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const unpack = (res) => {
    const raw = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
    return raw;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'payruns') {
        const res = await payrollAPI.getAllRuns();
        const raw = unpack(res);
        setPayruns(Array.isArray(raw) ? raw : (raw?.runs || raw?.payruns || []));
      } else if (activeTab === 'structures') {
        await loadEmployees();
      } else if (activeTab === 'payslips') {
        const res = await payrollAPI.getMyPayslips();
        const raw = unpack(res);
        setMyPayslips(Array.isArray(raw) ? raw : (raw?.payslips || []));
      }
    } catch (err) {
      console.error('Failed to load payroll data', err);
    } finally {
      setLoading(false);
    }
  };

  // Generate Draft Payrun
  const handleGenerateDraft = async (e) => {
    e.preventDefault();
    try {
      await payrollAPI.generateDraft(draftData);
      Swal.fire('Success', `Draft payrun for ${draftData.period} generated.`, 'success');
      setShowDraftModal(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to generate draft run', 'error');
    }
  };

  // Approve Payrun
  const handleApproveRun = async (id, runNumber) => {
    const res = await Swal.fire({
      title: `Approve Payrun ${runNumber}?`,
      text: 'Manager approval locks employee attendance and salary structures for disbursement.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Approve Payrun',
      confirmButtonColor: '#3452FF',
    });

    if (res.isConfirmed) {
      try {
        await payrollAPI.approveRun(id);
        Swal.fire('Approved!', `Payrun ${runNumber} has been approved.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to approve payrun', 'error');
      }
    }
  };

  // Process & Disburse Payrun (Creates GL journal & payslips)
  const handleProcessRun = async (id, runNumber) => {
    const res = await Swal.fire({
      title: `Disburse Payroll ${runNumber}?`,
      text: 'This will issue immutable payslips to all employees and post automatic double-entry General Ledger journals (Debit Salaries 5010, Credit Bank 1020, PF/PT/TDS Payables).',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Disburse & Post GL',
      confirmButtonColor: '#4F46E5',
    });

    if (res.isConfirmed) {
      try {
        await payrollAPI.processRun(id);
        Swal.fire('Disbursed & Reconciled!', `Payrun ${runNumber} disbursed successfully. GL Journals posted.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to process payroll', 'error');
      }
    }
  };

  // Configure Salary Structure
  const handleSaveStructure = async (e) => {
    e.preventDefault();
    if (!structureData.employee) {
      Swal.fire('Employee Required', 'Please select an employee.', 'warning');
      return;
    }
    const mCtc = Math.round(((Number(structureData.annualCtc) || 0) / 12) * 100) / 100;
    try {
      await payrollAPI.upsertSalaryStructure({
        employee: structureData.employee,
        monthlyCtc: mCtc,
        professionalTax: Number(structureData.ptMonthly) || 200,
        tds: Number(structureData.tdsMonthly) || 0,
      });
      Swal.fire('Success', 'Salary structure saved and computed.', 'success');
      setShowStructureModal(false);
      setStructureData({ employee: '', annualCtc: 600000, tdsMonthly: 0, ptMonthly: 200 });
      loadEmployees();
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to save salary structure', 'error');
    }
  };

  // Formula previews
  const monthlyCtc = (structureData.annualCtc || 0) / 12;
  const basic = monthlyCtc * 0.5;
  const hra = basic * 0.5;
  const pf = basic * 0.12;
  const netPreview = monthlyCtc - (pf + (Number(structureData.ptMonthly) || 0) + (Number(structureData.tdsMonthly) || 0));

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Payroll Engine &amp; Statutory Compliance
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
              PF • PT • TDS • GL
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Indian statutory compliance (Basic 50%, HRA 25%, PF 12%, PT ₹200, TDS) with automated General Ledger disbursement posting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowDraftModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <Plus size={15} />
            Generate Monthly Payrun
          </button>
          <button
            onClick={() => {
              if (employees.length === 0) loadEmployees();
              setShowStructureModal(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white rounded-xl font-semibold text-xs transition"
          >
            <Banknote size={15} />
            Set Salary Structure
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => setActiveTab('payruns')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'payruns'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Banknote size={16} />
          Monthly Payruns ({payruns.length})
        </button>

        <button
          onClick={() => setActiveTab('structures')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'structures'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={16} />
          Employee Salary Master
        </button>

        <button
          onClick={() => setActiveTab('payslips')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'payslips'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText size={16} />
          My Payslips ({myPayslips.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200/80 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading payroll records...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Payruns */}
            {activeTab === 'payruns' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Payrun #</th>
                      <th className="py-3 px-4 font-semibold">Period</th>
                      <th className="py-3 px-4 font-semibold text-center">Employees</th>
                      <th className="py-3 px-4 font-semibold text-right">Gross Total</th>
                      <th className="py-3 px-4 font-semibold text-right">Statutory Deductions</th>
                      <th className="py-3 px-4 font-semibold text-right">Net Payout</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(payruns) ? payruns : []).map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{p.runNumber}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{p.period}</td>
                        <td className="py-3 px-4 text-center font-mono text-gray-600">
                          {p.entries?.length || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          ₹{(p.totalGross || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-rose-600">
                          ₹{(p.totalDeductions || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                          ₹{(p.totalNet || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              p.status === 'DISBURSED' || p.status === 'PROCESSED'
                                ? 'bg-indigo-50 text-indigo-700'
                                : p.status === 'APPROVED'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {p.status === 'DRAFT' && (
                            <button
                              onClick={() => handleApproveRun(p._id, p.runNumber)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded shadow-xs"
                            >
                              Approve
                            </button>
                          )}
                          {p.status === 'APPROVED' && (
                            <button
                              onClick={() => handleProcessRun(p._id, p.runNumber)}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded shadow-xs flex items-center gap-1 inline-flex"
                            >
                              <Send size={12} />
                              Disburse & Post GL
                            </button>
                          )}
                          {(p.status === 'DISBURSED' || p.status === 'PROCESSED') && (
                            <span className="text-xs text-indigo-600 font-semibold flex items-center justify-end gap-1">
                              <CheckCircle2 size={14} /> GL Journal Posted
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {payruns.length === 0 && (
                      <tr>
                        <td colSpan="8" className="text-center py-8 text-gray-400">
                          No payroll runs created yet. Click "Generate Monthly Payrun" to begin.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Employee Structures */}
            {activeTab === 'structures' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Employee</th>
                      <th className="py-3 px-4 font-semibold">Department</th>
                      <th className="py-3 px-4 font-semibold text-right">Annual CTC</th>
                      <th className="py-3 px-4 font-semibold text-right">Monthly Basic</th>
                      <th className="py-3 px-4 font-semibold text-right">HRA</th>
                      <th className="py-3 px-4 font-semibold text-right">PF (12%)</th>
                      <th className="py-3 px-4 font-semibold text-right">Estimated Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(employees) ? employees : []).map((emp) => {
                      const mCtc = emp.salaryStructure?.monthlyCtc || ((emp.salaryStructure?.annualCtc || 0) / 12);
                      const ctc = (emp.salaryStructure?.monthlyCtc ? emp.salaryStructure.monthlyCtc * 12 : emp.salaryStructure?.annualCtc) || 0;
                      const b = emp.salaryStructure?.basic || mCtc * 0.5;
                      const h = emp.salaryStructure?.hra || b * 0.5;
                      const p = emp.salaryStructure?.providentFund || b * 0.12;
                      const pt = emp.salaryStructure?.professionalTax ?? 200;
                      const net = mCtc > 0 ? Math.round(mCtc - p - pt) : 0;
                      return (
                        <tr key={emp._id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-semibold text-gray-900">{emp.name}</td>
                          <td className="py-3 px-4 text-xs text-gray-500">{emp.department || 'Operations'}</td>
                          <td className="py-3 px-4 text-right font-mono font-medium text-gray-900">
                            {ctc > 0 ? `₹${ctc.toLocaleString()}` : <span className="text-gray-400">Not Set</span>}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs">
                            {ctc > 0 ? `₹${Math.round(b).toLocaleString()}` : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs">
                            {ctc > 0 ? `₹${Math.round(h).toLocaleString()}` : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-rose-600">
                            {ctc > 0 ? `₹${Math.round(p).toLocaleString()}` : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-indigo-700">
                            {ctc > 0 ? `₹${net.toLocaleString()}` : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: Payslips */}
            {activeTab === 'payslips' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Slip #</th>
                      <th className="py-3 px-4 font-semibold">Period</th>
                      <th className="py-3 px-4 font-semibold text-right">Gross Earnings</th>
                      <th className="py-3 px-4 font-semibold text-right">Deductions</th>
                      <th className="py-3 px-4 font-semibold text-right">Net Transferred</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(myPayslips) ? myPayslips : []).map((s) => (
                      <tr key={s._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{s.slipNumber}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{s.period}</td>
                        <td className="py-3 px-4 text-right font-mono">₹{(s.grossEarnings || 0).toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-mono text-rose-600">
                          ₹{(s.totalDeductions || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-indigo-700">
                          ₹{(s.netSalary || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setSelectedSlip(s)}
                            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 justify-end ml-auto"
                          >
                            <Eye size={14} /> View Slip
                          </button>
                        </td>
                      </tr>
                    ))}
                    {myPayslips.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400">
                          No payslips disbursed yet for your profile.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* DRAFT PAYRUN MODAL */}
      {showDraftModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Generate Monthly Payrun</h2>
            <form onSubmit={handleGenerateDraft} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Payroll Period (YYYY-MM)</label>
                <input
                  type="month"
                  required
                  value={draftData.period}
                  onChange={(e) => setDraftData({ ...draftData, period: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-lg text-xs text-blue-800">
                This compiles gross earnings, statutory PF (12%), Professional Tax, and TDS for all active employees.
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowDraftModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Generate Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SALARY STRUCTURE MODAL */}
      {showStructureModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Set Employee Salary Structure</h2>
            <form onSubmit={handleSaveStructure} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Select Employee</label>
                <select
                  required
                  value={structureData.employee}
                  onChange={(e) => setStructureData({ ...structureData, employee: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                >
                  <option value="">Select Employee</option>
                  {employees.map((e) => (
                    <option key={e._id} value={e._id}>
                      {e.name} ({e.email}) {e.designation ? `• ${e.designation}` : (e.role ? `• ${e.role}` : '')}
                    </option>
                  ))}
                </select>
                {employees.length === 0 && (
                  <p className="text-xs text-rose-500 mt-1">Loading employees directory...</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Annual CTC (₹)</label>
                <input
                  type="number"
                  required
                  min="120000"
                  step="10000"
                  value={structureData.annualCtc}
                  onChange={(e) => setStructureData({ ...structureData, annualCtc: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Monthly TDS (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={structureData.tdsMonthly}
                    onChange={(e) => setStructureData({ ...structureData, tdsMonthly: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Monthly PT (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={structureData.ptMonthly}
                    onChange={(e) => setStructureData({ ...structureData, ptMonthly: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
              </div>

              {/* Breakdown Preview */}
              <div className="p-3 bg-gray-50 rounded-lg text-xs space-y-1 font-mono border border-gray-200">
                <div className="flex justify-between">
                  <span>Monthly Gross:</span>
                  <span>₹{Math.round(monthlyCtc).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>• Basic (50%):</span>
                  <span>₹{Math.round(basic).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>• HRA (25%):</span>
                  <span>₹{Math.round(hra).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>• PF Deduction (12% of Basic):</span>
                  <span>-₹{Math.round(pf).toLocaleString()}</span>
                </div>
                <div className="flex justify-between pt-1 border-t font-bold text-indigo-700">
                  <span>Est. Monthly In-Hand:</span>
                  <span>₹{Math.round(netPreview).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowStructureModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PAYSLIP MODAL */}
      {selectedSlip && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6">
            <div className="flex justify-between items-center pb-3 border-b mb-4">
              <div>
                <h3 className="font-bold text-gray-900">Payslip {selectedSlip.slipNumber}</h3>
                <p className="text-xs text-gray-500">Period: {selectedSlip.period}</p>
              </div>
              <button onClick={() => setSelectedSlip(null)} className="text-gray-400 hover:text-gray-600 text-lg">
                &times;
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg text-xs">
                <div>
                  <span className="text-gray-400 block">Gross Earnings:</span>
                  <span className="font-mono font-bold text-gray-800">₹{(selectedSlip.grossEarnings || 0).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Total Deductions:</span>
                  <span className="font-mono font-bold text-rose-600">₹{(selectedSlip.totalDeductions || 0).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between p-3 bg-indigo-50 rounded-lg font-mono text-indigo-900 font-bold">
                <span>Net Salary Transferred:</span>
                <span>₹{(selectedSlip.netSalary || 0).toLocaleString()}</span>
              </div>
            </div>

            <div className="flex justify-end pt-4 mt-4 border-t">
              <button
                onClick={() => setSelectedSlip(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium"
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

