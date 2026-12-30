import { useState, useEffect } from 'react';
import { timesheetsAPI } from '../../api';
import {
  Clock,
  Plus,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Lock,
  Send,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function TimesheetsPage() {
  const [activeTab, setActiveTab] = useState('my'); // 'my' | 'pending'
  const [myTimesheets, setMyTimesheets] = useState([]);
  const [pendingTimesheets, setPendingTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [weekStartDate, setWeekStartDate] = useState(
    new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0]
  );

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
      if (activeTab === 'my') {
        const res = await timesheetsAPI.getMyTimesheets();
        const raw = unpack(res);
        setMyTimesheets(Array.isArray(raw) ? raw : (raw?.timesheets || []));
      } else if (activeTab === 'pending') {
        const res = await timesheetsAPI.getPending();
        const raw = unpack(res);
        setPendingTimesheets(Array.isArray(raw) ? raw : (raw?.timesheets || []));
      }
    } catch (err) {
      console.error('Failed to load timesheets', err);
    } finally {
      setLoading(false);
    }
  };

  // Generate Weekly Timesheet
  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      await timesheetsAPI.generateWeekly({ weekStartDate });
      Swal.fire('Success', 'Weekly timesheet aggregated from time logs', 'success');
      setShowGenerateModal(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to aggregate timesheet', 'error');
    }
  };

  // Submit Timesheet
  const handleSubmit = async (id, timesheetNumber) => {
    const res = await Swal.fire({
      title: `Submit ${timesheetNumber} for Approval?`,
      text: 'This locks your hours and routes them to your engineering lead.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Submit',
      confirmButtonColor: '#4F46E5',
    });

    if (res.isConfirmed) {
      try {
        await timesheetsAPI.submit(id);
        Swal.fire('Submitted!', `${timesheetNumber} sent for review.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to submit timesheet', 'error');
      }
    }
  };

  // Approve / Reject
  const handleDecision = async (id, timesheetNumber, decision) => {
    const res = await Swal.fire({
      title: `${decision === 'APPROVED' ? 'Approve' : 'Reject'} Timesheet ${timesheetNumber}?`,
      text: decision === 'APPROVED' ? 'Approving permanently locks all underlying time entries from edits.' : 'Provide rejection feedback.',
      input: decision === 'REJECTED' ? 'text' : undefined,
      inputPlaceholder: 'Reason for rejection',
      icon: decision === 'APPROVED' ? 'question' : 'warning',
      showCancelButton: true,
      confirmButtonText: `Confirm ${decision}`,
      confirmButtonColor: decision === 'APPROVED' ? '#3452FF' : '#EF4444',
    });

    if (res.isConfirmed) {
      try {
        await timesheetsAPI.approveOrReject(id, {
          decision,
          notes: res.value || `Timesheet ${decision.toLowerCase()} by manager`,
        });
        Swal.fire('Recorded!', `Timesheet marked as ${decision}.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to record decision', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Timesheets & Hours Lock Engine</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Weekly timesheet compilation, billable vs non-billable utilization rates, and immutable manager lock governance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowGenerateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition shadow-sm"
          >
            <Plus size={16} />
            Generate Weekly Sheet
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-2">
        <button
          onClick={() => setActiveTab('my')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'my'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock size={16} />
          My Timesheets ({myTimesheets.length})
        </button>

        <button
          onClick={() => setActiveTab('pending')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'pending'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <CheckCircle2 size={16} />
          Manager Approval Queue ({pendingTimesheets.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-xl border border-t-0 border-gray-100 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading timesheets...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: My Timesheets */}
            {activeTab === 'my' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Timesheet #</th>
                      <th className="py-3 px-4 font-semibold">Week Period</th>
                      <th className="py-3 px-4 font-semibold text-right">Logged Hours</th>
                      <th className="py-3 px-4 font-semibold text-right">Billable</th>
                      <th className="py-3 px-4 font-semibold text-right">Utilization</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(myTimesheets) ? myTimesheets : []).map((ts) => (
                      <tr key={ts._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{ts.timesheetNumber}</td>
                        <td className="py-3 px-4 text-xs text-gray-700 font-medium">
                          {new Date(ts.weekStartDate).toLocaleDateString()} &rarr; {new Date(ts.weekEndDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                          {ts.totalLoggedHours || 0}h
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-indigo-700">
                          {ts.billableHours || 0}h
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-indigo-600">
                          {Math.round(ts.utilizationPercentage || 0)}%
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              ts.status === 'APPROVED'
                                ? 'bg-indigo-50 text-indigo-700'
                                : ts.status === 'SUBMITTED'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {ts.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {ts.status === 'DRAFT' && (
                            <button
                              onClick={() => handleSubmit(ts._id, ts.timesheetNumber)}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded shadow-xs inline-flex items-center gap-1"
                            >
                              <Send size={12} /> Submit
                            </button>
                          )}
                          {ts.status === 'APPROVED' && (
                            <span className="text-xs text-indigo-600 font-semibold inline-flex items-center gap-1">
                              <Lock size={12} /> Permanently Locked
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {myTimesheets.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-400">
                          No timesheets compiled yet. Click "Generate Weekly Sheet" to compile this week's logs.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Manager Approval Queue */}
            {activeTab === 'pending' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Timesheet #</th>
                      <th className="py-3 px-4 font-semibold">Employee</th>
                      <th className="py-3 px-4 font-semibold">Week Period</th>
                      <th className="py-3 px-4 font-semibold text-right">Hours</th>
                      <th className="py-3 px-4 font-semibold text-right">Utilization</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(pendingTimesheets) ? pendingTimesheets : []).map((ts) => (
                      <tr key={ts._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{ts.timesheetNumber}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{ts.employee?.name || 'Employee'}</td>
                        <td className="py-3 px-4 text-xs text-gray-600">
                          {new Date(ts.weekStartDate).toLocaleDateString()} &rarr; {new Date(ts.weekEndDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                          {ts.totalLoggedHours}h ({ts.billableHours}h billable)
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-indigo-600">
                          {Math.round(ts.utilizationPercentage || 0)}%
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleDecision(ts._id, ts.timesheetNumber, 'APPROVED')}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded shadow-xs inline-flex items-center gap-1"
                          >
                            <CheckCircle2 size={12} /> Approve & Lock
                          </button>
                          <button
                            onClick={() => handleDecision(ts._id, ts.timesheetNumber, 'REJECTED')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded shadow-xs inline-flex items-center gap-1"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                    {pendingTimesheets.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400">
                          All submitted timesheets are approved and locked. No pending reviews.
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

      {/* GENERATE MODAL */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Compile Weekly Timesheet</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Week Starting (Monday)</label>
                <input
                  type="date"
                  required
                  value={weekStartDate}
                  onChange={(e) => setWeekStartDate(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <p className="text-xs text-gray-500">
                This queries all granular task timelogs for this 7-day window and compiles billable vs non-billable utilization.
              </p>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Compile Sheet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

