import { useState, useEffect } from 'react';
import { executiveAPI } from '../../api';
import HiveRiftLoader from '../../components/common/HiveRiftLoader';
import {
  TrendingUp,
  DollarSign,
  Briefcase,
  Users,
  Clock,
  ShieldCheck,
  Lock,
  Calendar,
  AlertCircle,
  FileCheck,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ExecutiveDashboardPage() {
  const [snapshot, setSnapshot] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    fetchCurrentSnapshot();
    fetchHistory();
  }, [selectedPeriod]);

  const unpack = (res) => {
    return res?.data?.data !== undefined ? res.data.data : (res?.data || res);
  };

  const fetchCurrentSnapshot = async () => {
    try {
      setLoading(true);
      const res = await executiveAPI.getCurrentSnapshot(selectedPeriod ? { period: selectedPeriod } : {});
      setSnapshot(unpack(res));
    } catch (err) {
      console.error('Failed to load executive snapshot', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await executiveAPI.getSnapshotHistory();
      const raw = unpack(res);
      setHistory(Array.isArray(raw) ? raw : (raw?.history || raw?.snapshots || []));
    } catch (err) {
      console.error('Failed to load snapshot history', err);
      setHistory([]);
    }
  };

  const handleCloseMonth = async () => {
    const currentPeriod = snapshot?.period;
    const result = await Swal.fire({
      title: `Close Financial Books for ${currentPeriod}?`,
      text: 'This will lock the General Ledger for this month and generate an immutable financial snapshot. Back-dated entries will be blocked.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Lock & Close Month',
      cancelButtonText: 'Cancel',
      input: 'text',
      inputPlaceholder: 'Enter month-end closing notes (optional)',
      confirmButtonColor: '#3452FF',
    });

    if (result.isConfirmed) {
      try {
        setIsClosing(true);
        await executiveAPI.closeMonth({
          period: currentPeriod,
          closingNotes: result.value || 'Monthly financial close approved by Executive Management',
        });
        await Swal.fire('Month Closed!', `Accounting period ${currentPeriod} has been locked and snapshot saved.`, 'success');
        fetchCurrentSnapshot();
        fetchHistory();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to close monthly books', 'error');
      } finally {
        setIsClosing(false);
      }
    }
  };

  if (loading && !snapshot) {
    return (
      <HiveRiftLoader
        minHeight="62vh"
        title="Loading Executive Suite"
        subtitle="Reconciling financial summary & working capital..."
      />
    );
  }

  const fin = snapshot?.financialSummary || {};
  const wc = snapshot?.workingCapital || {};
  const ops = snapshot?.operationalKPIs || {};

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Executive Financial &amp; Operations Snapshot
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 text-indigo-50 border border-white/25">
              Period: {snapshot?.period}
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Real-time, reconciled telemetry combining General Ledger, Working Capital, Payroll &amp; Workforce Utilization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCloseMonth}
            disabled={isClosing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <Lock size={15} />
            {isClosing ? 'Closing Books...' : 'Lock & Close Month'}
          </button>
        </div>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-blue-500 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Revenue</p>
              <h3 className="text-2xl font-extrabold text-gray-900 mt-1">₹{(fin.totalRevenue || 0).toLocaleString()}</h3>
            </div>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-indigo-600 font-medium">
            <TrendingUp size={14} />
            <span>Operating Margin: {fin.operatingMarginPercentage || 0}%</span>
          </div>
        </div>

        {/* Operating Profit */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-indigo-600 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Operating Profit</p>
              <h3 className="text-2xl font-extrabold text-indigo-700 mt-1">₹{(fin.operatingProfit || 0).toLocaleString()}</h3>
            </div>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Gross Profit: ₹{(fin.grossProfit || 0).toLocaleString()}</p>
        </div>

        {/* Net Working Capital */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-purple-500 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Net Working Capital</p>
              <h3 className="text-2xl font-extrabold text-indigo-700 mt-1">₹{(wc.netWorkingCapital || 0).toLocaleString()}</h3>
            </div>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <Layers size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Cash & Bank: ₹{(wc.cashAndBank || 0).toLocaleString()}</p>
        </div>

        {/* Billable Workforce Utilization */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 border-t-4 border-t-amber-500 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Workforce Utilization</p>
              <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{ops.billableUtilizationPercentage || 0}%</h3>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <Clock size={20} />
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">{ops.timesheetLoggedHours || 0} hrs logged across {ops.activeEmployeeHeadcount || 0} staff</p>
        </div>
      </div>

      {/* Main Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* P&L Breakdown */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="text-indigo-600" size={18} />
            Financial P&L Ledger Breakdown
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
              <span className="text-gray-600">Total Revenue (Operating Inflows)</span>
              <span className="font-semibold text-gray-900">₹{(fin.totalRevenue || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
              <span className="text-gray-600">Direct Supplies & Procurement Costs</span>
              <span className="font-semibold text-gray-700">- ₹{(fin.directCosts || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100 text-sm font-semibold bg-gray-50/50 px-2 rounded">
              <span className="text-gray-900">Gross Margin</span>
              <span className="text-indigo-600">₹{(fin.grossProfit || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
              <span className="text-gray-600">Payroll & Compensation (Account 5010)</span>
              <span className="font-semibold text-rose-600">- ₹{(fin.payrollCosts || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
              <span className="text-gray-600">Operating Expenses (SaaS, Rent & Facilities)</span>
              <span className="font-semibold text-rose-600">- ₹{(fin.operatingExpenses || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-3 border-t-2 border-gray-900 text-base font-bold">
              <span className="text-gray-900">Net Operating Profit</span>
              <span className={fin.operatingProfit >= 0 ? 'text-indigo-700' : 'text-rose-700'}>
                ₹{(fin.operatingProfit || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Working Capital & Operational KPIs */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Layers className="text-indigo-600" size={18} />
              Working Capital Liquidity Position
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                <span className="text-gray-600">Accounts Receivable (Unpaid Invoices)</span>
                <span className="font-semibold text-indigo-600">+ ₹{(wc.accountsReceivable || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                <span className="text-gray-600">Cash on Hand & HDFC Bank Balance</span>
                <span className="font-semibold text-blue-600">+ ₹{(wc.cashAndBank || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50 text-sm">
                <span className="text-gray-600">Accounts Payable (Vendor Commitments)</span>
                <span className="font-semibold text-rose-600">- ₹{(wc.accountsPayable || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 text-sm font-bold bg-indigo-50/50 px-2 rounded">
                <span className="text-indigo-950">Net Working Capital Surplus</span>
                <span className="text-indigo-700">₹{(wc.netWorkingCapital || 0).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Briefcase className="text-amber-600" size={18} />
              Operational Milestones
            </h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">Active Projects</span>
                <span className="text-lg font-bold text-gray-900">{ops.activeProjectsCount || 0}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">Completed Tasks</span>
                <span className="text-lg font-bold text-gray-900">{ops.completedTasksCount || 0}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">New Clients Acquired</span>
                <span className="text-lg font-bold text-gray-900">{ops.newClientsAcquired || 0}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">Total Headcount</span>
                <span className="text-lg font-bold text-gray-900">{ops.activeEmployeeHeadcount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Monthly Close Archive */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="text-gray-600" size={18} />
          Closed Accounting Months Archive
        </h2>
        {(!Array.isArray(history) || history.length === 0) ? (
          <p className="text-sm text-gray-400">No locked financial periods archived yet. Use &ldquo;Lock &amp; Close Month&rdquo; at month-end to freeze statements.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 font-semibold text-xs uppercase border-b">
                <tr>
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4">Snapshot ID</th>
                  <th className="py-3 px-4">Revenue</th>
                  <th className="py-3 px-4">Operating Profit</th>
                  <th className="py-3 px-4">Net Working Capital</th>
                  <th className="py-3 px-4">Closed By</th>
                  <th className="py-3 px-4">Closed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(Array.isArray(history) ? history : []).map((h) => (
                  <tr key={h._id} className="hover:bg-gray-50/50 transition">
                    <td className="py-3 px-4 font-semibold text-gray-900">{h.period}</td>
                    <td className="py-3 px-4 font-mono text-xs text-indigo-600">{h.snapshotId}</td>
                    <td className="py-3 px-4 font-medium text-gray-900">₹{(h.financialSummary?.totalRevenue || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 font-medium text-indigo-600">₹{(h.financialSummary?.operatingProfit || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 font-medium text-indigo-600">₹{(h.workingCapital?.netWorkingCapital || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-gray-600">{h.closedBy?.name || 'Administrator'}</td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{new Date(h.closedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

