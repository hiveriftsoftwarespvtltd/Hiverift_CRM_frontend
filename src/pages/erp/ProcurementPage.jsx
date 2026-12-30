import { useState, useEffect } from 'react';
import { procurementAPI } from '../../api';
import {
  ShoppingBag,
  Plus,
  RefreshCw,
  CheckCircle,
  PackageCheck,
  Key,
  Building,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function ProcurementPage() {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'vendors' | 'licences'
  const [vendors, setVendors] = useState([]);
  const [pos, setPos] = useState([]);
  const [licences, setLicences] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);
  const [showLicenceModal, setShowLicenceModal] = useState(false);

  // Forms
  const [newVendor, setNewVendor] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    gstin: '',
    pan: '',
    paymentTerms: 'NET30',
    bankDetails: { bankName: '', accountNumber: '', ifsc: '' },
  });

  const [newPO, setNewPO] = useState({
    vendor: '',
    expectedDeliveryDate: '',
    paymentTerms: 'NET30',
    notes: '',
    items: [
      { description: '', quantity: 1, unitPrice: 0, taxRate: 18 },
    ],
  });

  const [newLicence, setNewLicence] = useState({
    softwareName: '',
    vendor: '',
    totalSeats: 1,
    costPerCycle: 0,
    billingCycle: 'ANNUAL',
    renewalDate: '',
    licenseKey: '',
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
      if (activeTab === 'pos') {
        const [poRes, vRes] = await Promise.all([
          procurementAPI.getPOs(),
          procurementAPI.getVendors(),
        ]);
        const poRaw = unpack(poRes);
        const vRaw = unpack(vRes);
        setPos(Array.isArray(poRaw) ? poRaw : (poRaw?.purchaseOrders || poRaw?.pos || []));
        setVendors(Array.isArray(vRaw) ? vRaw : (vRaw?.vendors || []));
      } else if (activeTab === 'vendors') {
        const res = await procurementAPI.getVendors();
        const vRaw = unpack(res);
        setVendors(Array.isArray(vRaw) ? vRaw : (vRaw?.vendors || []));
      } else if (activeTab === 'licences') {
        const [lRes, vRes] = await Promise.all([
          procurementAPI.getLicences(),
          procurementAPI.getVendors(),
        ]);
        const lRaw = unpack(lRes);
        const vRaw = unpack(vRes);
        setLicences(Array.isArray(lRaw) ? lRaw : (lRaw?.licences || []));
        setVendors(Array.isArray(vRaw) ? vRaw : (vRaw?.vendors || []));
      }
    } catch (err) {
      console.error('Failed to load procurement data', err);
    } finally {
      setLoading(false);
    }
  };

  // PO Line Items helper
  const addPOLine = () => {
    setNewPO((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0, taxRate: 18 }],
    }));
  };

  const updatePOLine = (idx, field, val) => {
    setNewPO((prev) => {
      const items = [...prev.items];
      items[idx][field] = field === 'description' ? val : Number(val) || 0;
      return { ...prev, items };
    });
  };

  const removePOLine = (idx) => {
    if (newPO.items.length <= 1) return;
    setNewPO((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const calculatePOTotal = () => {
    return newPO.items.reduce((sum, item) => {
      const sub = item.quantity * item.unitPrice;
      const tax = (sub * item.taxRate) / 100;
      return sum + sub + tax;
    }, 0);
  };

  // Vendor Submit
  const handleCreateVendor = async (e) => {
    e.preventDefault();
    try {
      await procurementAPI.createVendor({
        name: newVendor.name,
        contactPerson: newVendor.contactPerson || undefined,
        email: newVendor.email || undefined,
        phone: newVendor.phone || undefined,
        gstin: newVendor.gstin || undefined,
        pan: newVendor.pan || undefined,
      });
      Swal.fire('Success', 'Vendor profile created successfully', 'success');
      setShowVendorModal(false);
      setNewVendor({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        gstin: '',
        pan: '',
        paymentTerms: 'NET30',
        bankDetails: { bankName: '', accountNumber: '', ifsc: '' },
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create vendor', 'error');
    }
  };

  // PO Submit
  const handleCreatePO = async (e) => {
    e.preventDefault();
    if (!newPO.vendor) {
      Swal.fire('Vendor Required', 'Please select a vendor for this purchase order.', 'warning');
      return;
    }
    try {
      await procurementAPI.createPO({
        vendor: newPO.vendor,
        orderDate: newPO.orderDate || new Date().toISOString().split('T')[0],
        expectedDeliveryDate: newPO.expectedDeliveryDate || undefined,
        notes: newPO.notes || '',
        items: newPO.items.map((item) => ({
          itemName: item.description || 'Supplies',
          description: item.description || '',
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
          taxRate: Number(item.taxRate) || 0,
        })),
      });
      Swal.fire('Success', 'Purchase Order raised successfully', 'success');
      setShowPOModal(false);
      setNewPO({
        vendor: '',
        orderDate: new Date().toISOString().split('T')[0],
        expectedDeliveryDate: '',
        paymentTerms: 'NET30',
        notes: '',
        items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 18 }],
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create purchase order', 'error');
    }
  };

  // Approve PO
  const handleApprovePO = async (id, poNumber) => {
    const res = await Swal.fire({
      title: `Approve Purchase Order ${poNumber}?`,
      text: 'Approving authorizes vendor fulfillment and prepares accounts for 3-way matching.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Approve PO',
      confirmButtonColor: '#3452FF',
    });

    if (res.isConfirmed) {
      try {
        await procurementAPI.approvePO(id, 'Approved via Management Procurement Dashboard');
        Swal.fire('Approved!', `PO ${poNumber} is now approved.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to approve PO', 'error');
      }
    }
  };

  // 3-Way Match & Receive PO
  const handleReceivePO = async (id, poNumber) => {
    const res = await Swal.fire({
      title: `3-Way Match & Receive ${poNumber}?`,
      text: 'Marking goods/services as received automatically posts a double-entry General Ledger AP journal (Debit Expense, Credit AP 2010).',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Receive & Post to GL',
      confirmButtonColor: '#4F46E5',
    });

    if (res.isConfirmed) {
      try {
        await procurementAPI.receivePO(id);
        Swal.fire('Received & Reconciled!', `PO ${poNumber} received. GL Journal automatically posted.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to receive PO', 'error');
      }
    }
  };

  // Licence Submit
  const handleCreateLicence = async (e) => {
    e.preventDefault();
    if (!newLicence.renewalDate) {
      Swal.fire('Renewal Date Required', 'Please specify the licence renewal date.', 'warning');
      return;
    }
    try {
      await procurementAPI.createLicence({
        softwareName: newLicence.softwareName,
        vendor: newLicence.vendor || undefined,
        seatsPurchased: Number(newLicence.totalSeats) || 1,
        billingFrequency: newLicence.billingCycle || 'ANNUAL',
        costPerBillingCycle: Number(newLicence.costPerCycle) || 0,
        renewalDate: newLicence.renewalDate,
        licenceKeyOrPlan: newLicence.licenseKey || '',
      });
      Swal.fire('Success', 'Software Licence added successfully', 'success');
      setShowLicenceModal(false);
      setNewLicence({
        softwareName: '',
        vendor: '',
        totalSeats: 1,
        costPerCycle: 0,
        billingCycle: 'ANNUAL',
        renewalDate: '',
        licenseKey: '',
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create licence', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Procurement &amp; 3-Way AP Matching
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
              PO • VENDORS • LICENCES
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Vendor master, Purchase Orders, 3-way reconciliation with General Ledger, and software SaaS seat governance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              if (vendors.length === 0) {
                procurementAPI.getVendors().then((res) => {
                  const vRaw = unpack(res);
                  setVendors(Array.isArray(vRaw) ? vRaw : (vRaw?.vendors || []));
                });
              }
              setShowPOModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <Plus size={15} />
            Create Purchase Order
          </button>
          <button
            onClick={() => setShowVendorModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white rounded-xl font-semibold text-xs transition"
          >
            <Building size={15} />
            Add Vendor
          </button>
          <button
            onClick={() => setShowLicenceModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-indigo-50 rounded-xl font-semibold text-xs transition"
          >
            <Key size={15} />
            Add Licence
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => setActiveTab('pos')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'pos'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag size={16} />
          Purchase Orders ({pos.length})
        </button>

        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'vendors'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building size={16} />
          Vendors Master ({vendors.length})
        </button>

        <button
          onClick={() => setActiveTab('licences')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'licences'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Key size={16} />
          SaaS Licences ({licences.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200/80 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading procurement records...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Purchase Orders */}
            {activeTab === 'pos' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">PO #</th>
                      <th className="py-3 px-4 font-semibold">Vendor</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold">Terms</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Amount</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(pos) ? pos : []).map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50/50 transition">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{p.poNumber}</td>
                        <td className="py-3 px-4 font-semibold text-gray-800">
                          {p.vendor?.name || 'External Vendor'}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {p.paymentTerms || (p.vendor?.paymentTermsDays ? `Net ${p.vendor.paymentTermsDays} Days` : 'Net 30 Days')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                          ₹{(p.totalAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              p.status === 'RECEIVED'
                                ? 'bg-indigo-50 text-indigo-700'
                                : p.status === 'APPROVED'
                                ? 'bg-blue-50 text-blue-700'
                                : p.status === 'PENDING_APPROVAL'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {p.status === 'PENDING_APPROVAL' && (
                            <button
                              onClick={() => handleApprovePO(p._id, p.poNumber)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded shadow-xs"
                            >
                              Approve
                            </button>
                          )}
                          {p.status === 'APPROVED' && (
                            <button
                              onClick={() => handleReceivePO(p._id, p.poNumber)}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded shadow-xs flex items-center gap-1 inline-flex"
                            >
                              <PackageCheck size={12} />
                              3-Way Match & Receive
                            </button>
                          )}
                          {p.status === 'RECEIVED' && (
                            <span className="text-xs text-indigo-600 font-semibold flex items-center justify-end gap-1">
                              <CheckCircle size={14} /> AP Posted
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {pos.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-400">
                          No purchase orders raised yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Vendors Master */}
            {activeTab === 'vendors' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Vendor Code</th>
                      <th className="py-3 px-4 font-semibold">Name</th>
                      <th className="py-3 px-4 font-semibold">Contact / Email</th>
                      <th className="py-3 px-4 font-semibold">GSTIN / PAN</th>
                      <th className="py-3 px-4 font-semibold">Terms</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Spend</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(vendors) ? vendors : []).map((v) => (
                      <tr key={v._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">
                          {v.vendorId || v.vendorCode || 'VND-0001'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{v.name}</td>
                        <td className="py-3 px-4 text-xs text-gray-600">
                          <div>{v.contactPerson || '-'}</div>
                          <div className="text-gray-400">{v.email}</div>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-gray-500">
                          <div>GST: {v.gstin || 'Unregistered'}</div>
                          <div>PAN: {v.pan || '-'}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {v.paymentTerms || (v.paymentTermsDays ? `Net ${v.paymentTermsDays} Days` : 'Net 30 Days')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-gray-900">
                          ₹{(v.totalSpend || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                    {vendors.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-400">
                          No vendors onboarded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: Software Licences */}
            {activeTab === 'licences' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Licence #</th>
                      <th className="py-3 px-4 font-semibold">Software Name</th>
                      <th className="py-3 px-4 font-semibold">Vendor</th>
                      <th className="py-3 px-4 font-semibold text-center">Seats Utilized</th>
                      <th className="py-3 px-4 font-semibold">Renewal Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(licences) ? licences : []).map((l) => (
                      <tr key={l._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4 font-mono font-medium text-indigo-600">{l.licenceId || l.licenceNumber || 'LIC'}</td>
                        <td className="py-3 px-4 font-semibold text-gray-900">{l.softwareName}</td>
                        <td className="py-3 px-4 text-xs text-gray-600">{l.vendor?.name || 'Direct'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-mono text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                            {l.assignedEmployees?.length || l.seatsAssigned || 0} / {l.seatsPurchased || l.totalSeats || 1} seats
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">
                          {l.renewalDate ? new Date(l.renewalDate).toLocaleDateString() : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-gray-900">
                          ₹{(l.costPerBillingCycle ?? l.costPerCycle ?? 0).toLocaleString()} / {l.billingFrequency || l.billingCycle || 'MONTHLY'}
                        </td>
                      </tr>
                    ))}
                    {licences.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400">
                          No SaaS software licences tracked yet.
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

      {/* CREATE PO MODAL */}
      {showPOModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Create Purchase Order</h2>
            <form onSubmit={handleCreatePO} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Select Vendor</label>
                  <select
                    required
                    value={newPO.vendor}
                    onChange={(e) => setNewPO({ ...newPO, vendor: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="">Select Vendor</option>
                    {vendors.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.name} ({v.vendorCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Expected Delivery</label>
                  <input
                    type="date"
                    value={newPO.expectedDeliveryDate}
                    onChange={(e) => setNewPO({ ...newPO, expectedDeliveryDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Terms</label>
                  <select
                    value={newPO.paymentTerms}
                    onChange={(e) => setNewPO({ ...newPO, paymentTerms: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="IMMEDIATE">Immediate</option>
                    <option value="NET15">Net 15 Days</option>
                    <option value="NET30">Net 30 Days</option>
                    <option value="NET60">Net 60 Days</option>
                  </select>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Purchase Line Items</span>
                  <button
                    type="button"
                    onClick={addPOLine}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Item
                  </button>
                </div>

                {newPO.items.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                    <input
                      type="text"
                      required
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => updatePOLine(idx, 'description', e.target.value)}
                      className="border border-gray-200 rounded p-1.5 text-xs flex-2 bg-white"
                    />

                    <input
                      type="number"
                      required
                      placeholder="Qty"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updatePOLine(idx, 'quantity', e.target.value)}
                      className="w-20 border border-gray-200 rounded p-1.5 text-xs font-mono text-center bg-white"
                    />

                    <input
                      type="number"
                      required
                      placeholder="Unit Price"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updatePOLine(idx, 'unitPrice', e.target.value)}
                      className="w-28 border border-gray-200 rounded p-1.5 text-xs font-mono text-right bg-white"
                    />

                    <select
                      value={item.taxRate}
                      onChange={(e) => updatePOLine(idx, 'taxRate', e.target.value)}
                      className="w-24 border border-gray-200 rounded p-1.5 text-xs bg-white"
                    >
                      <option value="0">0% GST</option>
                      <option value="5">5% GST</option>
                      <option value="12">12% GST</option>
                      <option value="18">18% GST</option>
                      <option value="28">28% GST</option>
                    </select>

                    {newPO.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePOLine(idx)}
                        className="text-gray-400 hover:text-rose-600 p-1"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Estimated Total */}
              <div className="flex justify-between items-center p-3 rounded-lg bg-indigo-50 border border-indigo-100 font-mono text-xs text-indigo-900">
                <span>Estimated Total (incl. GST):</span>
                <span className="text-base font-bold">₹{calculatePOTotal().toLocaleString()}</span>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowPOModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Raise PO
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE VENDOR MODAL */}
      {showVendorModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Vendor to Master</h2>
            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Company / Vendor Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Cloud Services Pvt Ltd"
                  value={newVendor.name}
                  onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={newVendor.contactPerson}
                    onChange={(e) => setNewVendor({ ...newVendor, contactPerson: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newVendor.email}
                    onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    placeholder="27ABCDE1234F1Z5"
                    value={newVendor.gstin}
                    onChange={(e) => setNewVendor({ ...newVendor, gstin: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">PAN</label>
                  <input
                    type="text"
                    placeholder="ABCDE1234F"
                    value={newVendor.pan}
                    onChange={(e) => setNewVendor({ ...newVendor, pan: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowVendorModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE LICENCE MODAL */}
      {showLicenceModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Track Software SaaS Licence</h2>
            <form onSubmit={handleCreateLicence} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Software Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GitHub Enterprise / Figma"
                  value={newLicence.softwareName}
                  onChange={(e) => setNewLicence({ ...newLicence, softwareName: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Total Seats</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newLicence.totalSeats}
                    onChange={(e) => setNewLicence({ ...newLicence, totalSeats: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Billing Cycle</label>
                  <select
                    value={newLicence.billingCycle}
                    onChange={(e) => setNewLicence({ ...newLicence, billingCycle: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="QUARTERLY">Quarterly</option>
                    <option value="ANNUAL">Annual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Cost Per Cycle (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newLicence.costPerCycle}
                    onChange={(e) => setNewLicence({ ...newLicence, costPerCycle: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Renewal Date</label>
                  <input
                    type="date"
                    required
                    value={newLicence.renewalDate}
                    onChange={(e) => setNewLicence({ ...newLicence, renewalDate: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowLicenceModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Licence
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

