import { useState, useEffect } from 'react';
import { clientPortalAPI } from '../../api';
import {
  FolderKanban,
  CheckCircle2,
  FileText,
  LifeBuoy,
  RefreshCw,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ClientPortalPage() {
  const [activeTab, setActiveTab] = useState('deliverables'); // 'deliverables' | 'projects' | 'tickets' | 'invoices'
  const [overview, setOverview] = useState(null);
  const [deliverables, setDeliverables] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketData, setTicketData] = useState({
    subject: '',
    description: '',
    priority: 'MEDIUM',
  });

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
      const oRes = await clientPortalAPI.getOverview();
      setOverview(unpack(oRes));

      if (activeTab === 'deliverables') {
        const res = await clientPortalAPI.getDeliverables();
        const raw = unpack(res);
        setDeliverables(Array.isArray(raw) ? raw : (raw?.deliverables || []));
      } else if (activeTab === 'projects') {
        const res = await clientPortalAPI.getProjects();
        const raw = unpack(res);
        setProjects(Array.isArray(raw) ? raw : (raw?.projects || []));
      } else if (activeTab === 'tickets') {
        const res = await clientPortalAPI.getTickets();
        const raw = unpack(res);
        setTickets(Array.isArray(raw) ? raw : (raw?.tickets || []));
      } else if (activeTab === 'invoices') {
        const res = await clientPortalAPI.getInvoices();
        const raw = unpack(res);
        setInvoices(Array.isArray(raw) ? raw : (raw?.invoices || []));
      }
    } catch (err) {
      console.error('Failed to load client portal data', err);
    } finally {
      setLoading(false);
    }
  };

  // Signoff Deliverable (Approve or Rework)
  const handleDeliverableSignoff = async (id, approved) => {
    const actionLabel = approved ? 'Approve' : 'Request Rework on';
    const result = await Swal.fire({
      title: `${actionLabel} Deliverable?`,
      input: 'textarea',
      inputPlaceholder: approved ? 'Enter sign-off comments (optional)' : 'Provide feedback on what needs revision (mandatory)',
      showCancelButton: true,
      confirmButtonText: `Confirm ${actionLabel}`,
      confirmButtonColor: approved ? '#3452FF' : '#EF4444',
      preConfirm: (value) => {
        if (!approved && !value) {
          Swal.showValidationMessage('Please provide feedback for the rework request.');
        }
        return value;
      },
    });

    if (result.isConfirmed) {
      try {
        await clientPortalAPI.signoffDeliverable(id, {
          approved,
          notes: result.value || 'Deliverable approved by client',
          approvedByName: 'Authorized Client Sign-off',
        });
        Swal.fire('Success', `Deliverable has been ${approved ? 'approved' : 'returned for rework'}.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to submit sign-off', 'error');
      }
    }
  };

  // Submit Support Ticket
  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await clientPortalAPI.createTicket({
        title: ticketData.subject || ticketData.title || 'Client Support Request',
        subject: ticketData.subject || ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority || 'MEDIUM',
        project: projects[0]?._id,
      });
      Swal.fire('Ticket Created', 'Your support ticket has been dispatched to engineering.', 'success');
      setShowTicketModal(false);
      setTicketData({ subject: '', description: '', priority: 'MEDIUM' });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create support ticket', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Client Collaboration Portal</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Sign-off deliverables, monitor project timelines, submit support tickets, and review billing statements.
          </p>
        </div>

        <button
          onClick={() => setShowTicketModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition shadow-sm"
        >
          <LifeBuoy size={16} />
          Create Support Ticket
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Active Projects</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{overview?.activeProjectsCount || 0}</h3>
          <p className="text-xs text-gray-400 mt-2">Currently in delivery</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Pending Deliverables</p>
          <h3 className="text-2xl font-bold text-amber-600 mt-1">{overview?.pendingDeliverablesCount || 0}</h3>
          <p className="text-xs text-gray-400 mt-2">Awaiting your approval</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Open Tickets</p>
          <h3 className="text-2xl font-bold text-blue-600 mt-1">{overview?.openTicketsCount || 0}</h3>
          <p className="text-xs text-gray-400 mt-2">Active engineering investigations</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold uppercase text-gray-400">Unpaid Invoices</p>
          <h3 className="text-2xl font-bold text-rose-600 mt-1">₹{(overview?.unpaidInvoicesBalance || 0).toLocaleString()}</h3>
          <p className="text-xs text-gray-400 mt-2">Outstanding balance due</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white rounded-t-xl px-4 pt-2">
        <button
          onClick={() => setActiveTab('deliverables')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'deliverables'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <CheckCircle2 size={16} />
          Deliverables Sign-off ({deliverables.length})
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'projects'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FolderKanban size={16} />
          My Projects ({projects.length})
        </button>

        <button
          onClick={() => setActiveTab('tickets')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'tickets'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <LifeBuoy size={16} />
          Support Tickets ({tickets.length})
        </button>

        <button
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 py-3 px-4 font-medium text-sm border-b-2 transition ${
            activeTab === 'invoices'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <FileText size={16} />
          Billing & Invoices ({invoices.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-xl border border-t-0 border-gray-100 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading client data...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Deliverables */}
            {activeTab === 'deliverables' && (
              <div className="space-y-4">
                {(Array.isArray(deliverables) ? deliverables : []).map((del) => (
                  <div key={del._id} className="p-5 bg-gray-50/50 rounded-xl border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 text-base">{del.title}</h3>
                        {del.clientApproved ? (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 flex items-center gap-1">
                            <CheckCircle2 size={12} /> Approved By: {del.clientSignoffBy || 'Client'}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            Awaiting Sign-off
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">Project: {del.project?.name || 'Assigned Project'}</p>
                      {del.clientSignoffNotes && (
                        <p className="text-xs text-gray-600 italic">Notes: "{del.clientSignoffNotes}"</p>
                      )}
                    </div>

                    {!del.clientApproved && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeliverableSignoff(del._id, true)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                        >
                          Approve Deliverable
                        </button>
                        <button
                          onClick={() => handleDeliverableSignoff(del._id, false)}
                          className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                        >
                          Request Rework
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                {deliverables.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    No deliverables pending approval.
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Projects */}
            {activeTab === 'projects' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Array.isArray(projects) ? projects : []).map((proj) => (
                  <div key={proj._id} className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">{proj.name}</h3>
                        <p className="text-xs text-gray-500">Status: {proj.status}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                        {proj.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{proj.description || 'Enterprise project delivery.'}</p>
                  </div>
                ))}
                {projects.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-gray-400">
                    No active projects assigned to your account.
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Tickets */}
            {activeTab === 'tickets' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Subject</th>
                      <th className="py-3 px-4 font-semibold">Priority</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Created Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(tickets) ? tickets : []).map((t) => (
                      <tr key={t._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <span className="font-mono text-xs font-semibold text-indigo-600 block">{t.ticketId}</span>
                          <span className="font-semibold text-gray-900 block">{t.title || t.subject}</span>
                          {t.resolutionNotes && (
                            <span className="text-xs text-indigo-600 font-medium flex items-center gap-1 mt-1">
                              <CheckCircle2 size={12} className="shrink-0 text-indigo-600" />
                              <span>Resolution: {t.resolutionNotes}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-gray-100 text-gray-700">
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            t.status === 'RESOLVED' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                            t.status === 'INVESTIGATING' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                            t.status === 'OPEN' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {tickets.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-8 text-gray-400">
                          No support tickets raised yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 4: Invoices */}
            {activeTab === 'invoices' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Invoice #</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Amount</th>
                      <th className="py-3 px-4 font-semibold text-right">Balance Due</th>
                      <th className="py-3 px-4 font-semibold text-center">Payment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(invoices) ? invoices : []).map((inv) => {
                      const invNumber = inv.invoiceNumber || inv.invoiceNo || (inv._id ? `INV-${String(inv._id).slice(-4).toUpperCase()}` : 'INV');
                      const rawDate = inv.issueDate || inv.date || inv.createdAt;
                      const balance = inv.balance !== undefined ? Number(inv.balance) : (inv.balanceDue !== undefined ? Number(inv.balanceDue) : (Number(inv.total || 0) - Number(inv.amountPaid || 0)));
                      const isPaid = balance <= 0 || inv.status === 'paid';
                      const isPartial = balance > 0 && (Number(inv.amountPaid) > 0 || inv.status === 'partially_paid');

                      return (
                        <tr key={inv._id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4 font-mono font-medium text-indigo-600">{invNumber}</td>
                          <td className="py-3 px-4 text-xs text-gray-500">
                            {rawDate ? new Date(rawDate).toLocaleDateString() : '-'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-gray-900">
                            ₹{(inv.total || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-rose-600">
                            ₹{balance.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                isPaid
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : isPartial
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {isPaid ? 'PAID' : isPartial ? 'PARTIAL' : 'PENDING'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {invoices.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-8 text-gray-400">
                          No billing invoices found.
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

      {/* TICKET MODAL */}
      {showTicketModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Submit Support Ticket</h2>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Issue with staging server deployment"
                  value={ticketData.subject}
                  onChange={(e) => setTicketData({ ...ticketData, subject: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Priority</label>
                <select
                  value={ticketData.priority}
                  onChange={(e) => setTicketData({ ...ticketData, priority: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent (SLA Priority)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe your request or bug reproduction steps"
                  value={ticketData.description}
                  onChange={(e) => setTicketData({ ...ticketData, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowTicketModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

