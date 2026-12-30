import { useState, useEffect } from 'react';
import { clientsAPI, leadsAPI, usersAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { UserCheck, Search, Plus, Eye, Edit3, Phone, Mail, Building, Trash2, FolderKanban, FileText, CreditCard, ShieldCheck, Sparkles, CheckCircle, Info, Globe } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PaginationControls from '../../components/common/PaginationControls';

export default function ClientsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [clients, setClients] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => sessionStorage.getItem('clients_search') || '');
  const [clientPage, setClientPage] = useState(() => {
    const saved = sessionStorage.getItem('clients_page');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedLeadId, setSelectedLeadId] = useState('');

  const [formData, setFormData] = useState({
    name: '', company: '', phone: '', whatsapp: '', email: '', city: '', address: '', gstin: '', notes: '', leadRef: ''
  });

  useEffect(() => {
    sessionStorage.setItem('clients_search', search);
    sessionStorage.setItem('clients_page', clientPage.toString());
  }, [search, clientPage]);

  useEffect(() => {
    fetchClients();
    fetchLeads();
  }, [search]);

  useEffect(() => {
    const leadIdParam = searchParams.get('leadId');
    if (leadIdParam && leads.length > 0) {
      handleSelectLeadForAutofill(leadIdParam);
      setShowModal(true);
    }
  }, [searchParams, leads]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data } = await clientsAPI.getAll({ search, limit: 1000 });
      let list = data.data.clients || [];

      const role = String(user?.role || '').toLowerCase().trim();
      const isAdmin = role === 'admin' || role === 'management' || role === 'super_admin';

      if (!isAdmin && user) {
        const uId = (user._id || user.id || '').toString();
        list = list.filter(c => {
          const createdById = (c.createdBy?._id || c.createdBy || '').toString();
          const assignedSalesId = (c.assignedSales?._id || c.assignedSales || '').toString();
          const accountManagerId = (c.accountManager?._id || c.accountManager || '').toString();
          return (createdById && createdById === uId) || 
                 (assignedSalesId && assignedSalesId === uId) || 
                 (accountManagerId && accountManagerId === uId);
        });
      }

      setClients(list);
    } catch (err) {
      console.error('Error fetching clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeads = async () => {
    try {
      const { data } = await leadsAPI.getAll({ limit: 10000 });
      setLeads(data.data.leads || []);
    } catch (err) {
      console.error('Error fetching leads for client autofill:', err);
    }
  };

  const handleOpenNew = () => {
    setEditingClient(null);
    setSelectedLeadId('');
    setFormData({ name: '', company: '', phone: '', whatsapp: '', email: '', city: '', address: '', gstin: '', notes: '', leadRef: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (c, e) => {
    if (e) e.stopPropagation();
    setEditingClient(c);
    setSelectedLeadId('');
    setFormData({
      name: c.name || '',
      company: c.company || '',
      phone: c.phone || '',
      whatsapp: c.whatsapp || c.phone || '',
      email: c.email || '',
      city: c.city || '',
      address: c.address || '',
      gstin: c.gstin || '',
      notes: c.notes || '',
      leadRef: c.leadRef?._id || c.leadRef || ''
    });
    setShowModal(true);
  };

  const handleSelectLeadForAutofill = (leadId) => {
    setSelectedLeadId(leadId);
    if (!leadId) {
      return;
    }
    const lead = leads.find(l => l._id === leadId);
    if (lead) {
      setFormData(prev => ({
        ...prev,
        name: lead.name || '',
        company: lead.company || lead.name || '',
        phone: lead.phone || '',
        whatsapp: lead.whatsapp || lead.phone || '',
        email: lead.email || '',
        city: lead.city || '',
        address: lead.address || '',
        leadRef: lead._id,
        notes: lead.requirement ? `Requirement: ${lead.requirement}` : prev.notes || ''
      }));
    }
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      Object.keys(payload).forEach(k => {
        if (payload[k] === '' || payload[k] === null || payload[k] === undefined) delete payload[k];
      });

      if (editingClient) {
        await clientsAPI.update(editingClient._id, payload);
        Swal.fire({
          icon: 'success',
          title: 'Client Profile Updated!',
          text: `Details updated for ${formData.name || 'Client'}.`,
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        await clientsAPI.create(payload);
        Swal.fire({
          icon: 'success',
          title: 'Client Profile Created!',
          text: 'Client is now active in your portfolio.',
          timer: 1500,
          showConfirmButton: false
        });
      }

      setShowModal(false);
      setEditingClient(null);
      setSelectedLeadId('');
      setFormData({ name: '', company: '', phone: '', whatsapp: '', email: '', city: '', address: '', gstin: '', notes: '', leadRef: '' });
      fetchClients();
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Error saving client profile' });
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    const res = await Swal.fire({
      title: 'Delete Client Profile?',
      text: `Remove client "${name}" from CRM portfolio?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      confirmButtonText: 'Yes, Delete',
    });
    if (res.isConfirmed) {
      try {
        await clientsAPI.delete(id);
        Swal.fire({ icon: 'success', title: 'Client Deleted', timer: 1200, showConfirmButton: false });
        fetchClients();
      } catch (err) {
        Swal.fire({ icon: 'error', title: 'Failed', text: 'Could not delete client' });
      }
    }
  };

  // Invite Client to Portal — creates a User with role=client & clientRef
  const handleInviteToPortal = async (client, e) => {
    e.stopPropagation();
    const { value: formValues } = await Swal.fire({
      title: 'Create Portal Login',
      html: `
        <p style="font-size:13px;color:#475569;margin-bottom:12px">
          Create a login for <strong>${client.name}</strong> (${client.company || client.clientId}) so they can access their Client Portal.
        </p>
        <input id="swal-email" class="swal2-input" placeholder="Client Email" value="${client.email || ''}" style="font-size:14px" />
        <input id="swal-password" class="swal2-input" placeholder="Temporary Password (min 6 chars)" type="text" style="font-size:14px" />
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Create Portal Login',
      confirmButtonColor: '#4F46E5',
      preConfirm: () => {
        const email = document.getElementById('swal-email').value.trim();
        const password = document.getElementById('swal-password').value.trim();
        if (!email) { Swal.showValidationMessage('Email is required'); return false; }
        if (!password || password.length < 6) { Swal.showValidationMessage('Password must be at least 6 characters'); return false; }
        return { email, password };
      },
    });

    if (formValues) {
      try {
        await usersAPI.create({
          name: client.name,
          email: formValues.email,
          password: formValues.password,
          phone: client.phone || '',
          role: 'client',
          department: 'Client',
          designation: 'Client Representative',
          clientRef: client._id,
        });
        Swal.fire({
          icon: 'success',
          title: 'Portal Login Created!',
          html: `
            <p><strong>${client.name}</strong> can now login at:</p>
            <code style="background:#F1F5F9;padding:6px 12px;border-radius:6px;font-size:13px">localhost:5173</code>
            <br/><br/>
            <p style="font-size:13px">
              <strong>Email:</strong> ${formValues.email}<br/>
              <strong>Password:</strong> ${formValues.password}
            </p>
            <p style="font-size:12px;color:#64748B;margin-top:8px">Client will see their projects, deliverables, invoices & support tickets only.</p>
          `,
        });
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to create portal login', 'error');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 'calc(100vh - 104px)', maxHeight: 'calc(100vh - 104px)', minHeight: 0, minWidth: 0, boxSizing: 'border-box' }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          flexShrink: 0,
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: 16,
          padding: '20px 24px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Client Portfolio
            </h1>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 11,
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.16)',
                color: '#EEF2FF',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <UserCheck size={12} /> 360° ACCOUNTS
            </span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#DBEAFE', opacity: 0.95 }}>
            360° overview of converted business accounts, deliverables, and service contracts
          </p>
        </div>

        <button
          className="btn"
          style={{
            background: '#FFFFFF',
            color: '#1D35C7',
            border: 'none',
            borderRadius: 10,
            padding: '9px 16px',
            fontWeight: 700,
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}
          onClick={handleOpenNew}
        >
          <Plus size={16} /> Add New Client
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid-3" style={{ flexShrink: 0, gap: 14 }}>
        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #3452FF',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#EEF2FF', color: '#3452FF' }}>
            <UserCheck size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#2440EB' }}>{clients.length}</div>
            <div className="kpi-label">Active Clients</div>
            <div className="kpi-growth positive">Total Converted Accounts</div>
          </div>
        </div>

        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #2563EB',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#EFF6FF', color: '#2563EB' }}>
            <Building size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#1E40AF' }}>
              {clients.filter(c => c.company).length}
            </div>
            <div className="kpi-label">Corporate Entities</div>
            <div className="kpi-growth positive">Registered Enterprises</div>
          </div>
        </div>

        <div
          className="kpi-card"
          style={{
            borderTop: '3px solid #D97706',
            borderRadius: 12,
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div className="kpi-icon" style={{ background: '#FFFBEB', color: '#D97706' }}>
            <CreditCard size={20} />
          </div>
          <div>
            <div className="kpi-value" style={{ color: '#B45309' }}>
              ₹{clients.reduce((acc, c) => acc + (c.totalBusiness || c.totalRevenue || 0), 0).toLocaleString()}
            </div>
            <div className="kpi-label">Portfolio Value</div>
            <div className="kpi-growth positive">Lifetime Contract Worth</div>
          </div>
        </div>
      </div>

      {/* Unified Card: Search Toolbar + Table */}
      <div
        className="table-wrapper"
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
        }}
      >
        <div
          style={{
            flexShrink: 0,
            padding: '12px 16px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div className="search-box" style={{ maxWidth: 380, flex: '1 1 240px', background: '#FFFFFF' }}>
            <Search size={14} />
            <input
              className="search-input"
              placeholder="Search by client name, company, phone, ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#64748B' }}>
            Showing {clients.length} client accounts
          </span>
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div className="loading-spinner" style={{ margin: '0 auto' }} />
          </div>
        ) : clients.length === 0 ? (
          <div className="empty-state">
            <UserCheck />
            <h3>No Clients in Portfolio</h3>
            <p>Clients are automatically created when deals are won, or can be added manually above.</p>
          </div>
        ) : (
          <>
            <div className="table-responsive" style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>
              <table className="table">
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#FAFBFB' }}>
                  <tr>
                    <th>Client ID</th>
                    <th>Client / Enterprise</th>
                    <th>Contact Details</th>
                    <th>Location</th>
                    <th>Account Status</th>
                    <th>Quick Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients
                    .slice((clientPage - 1) * 10, clientPage * 10)
                    .map(c => (
                    <tr key={c._id} onClick={() => navigate(`/clients/${c._id}`)} style={{ cursor: 'pointer' }}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <ShieldCheck size={16} /> {c.clientId}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: 14 }}>{c.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                          <Building size={12} /> {c.company || 'Individual Client'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                          <Phone size={12} /> {c.phone}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          <Mail size={12} /> {c.email || 'No email provided'}
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {c.city || c.address || 'India'}
                      </td>
                      <td>
                        <span className={`badge ${c.status === 'active' ? 'badge-won' : 'badge-lost'}`}>
                          {c.status ? c.status.toUpperCase() : 'ACTIVE'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }} onClick={e => e.stopPropagation()}>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => navigate(`/clients/${c._id}`)}
                            title="360° View Account"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}
                            onClick={() => navigate(`/quotations?client=${c._id}`)}
                            title="Generate Quote for Client"
                          >
                            <FileText size={13} /> Quote
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, background: '#EEF2FF', color: '#4338CA', border: '1px solid #C7D2FE' }}
                            onClick={(e) => handleInviteToPortal(c, e)}
                            title="Create Client Portal Login"
                          >
                            <Globe size={13} /> Portal
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--red)', padding: '4px 6px' }}
                            onClick={e => handleDelete(c._id, c.name, e)}
                            title="Delete Client"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', background: '#FFFFFF' }}>
              <PaginationControls
                currentPage={clientPage}
                totalPages={Math.ceil(clients.length / 10) || 1}
                totalItems={clients.length}
                itemsPerPage={10}
                onPageChange={setClientPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Modal for Create Client Profile */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3 className="modal-title">Create Client Profile</h3>
              <button className="modal-close" onClick={() => { setShowModal(false); setSelectedLeadId(''); }}>×</button>
            </div>
            <form onSubmit={handleSaveClient}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Client / Representative Name</label>
                    <input
                      className="form-input"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company / Entity Name</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Acme Corp Pvt Ltd"
                      value={formData.company}
                      onChange={e => setFormData({ ...formData, company: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label required">Phone Number</label>
                    <input
                      className="form-input"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      className="form-input"
                      type="email"
                      placeholder="client@company.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">City / Region</label>
                    <input
                      className="form-input"
                      placeholder="e.g. New Delhi"
                      value={formData.city}
                      onChange={e => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GSTIN / Tax ID</label>
                    <input
                      className="form-input"
                      placeholder="e.g. 07AAAAA0000A1Z5"
                      value={formData.gstin}
                      onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Billing Address / Notes</label>
                  <textarea
                    className="form-textarea"
                    rows="2"
                    placeholder="Enter full billing address, tax notes or project requirements..."
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setSelectedLeadId(''); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Client Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
