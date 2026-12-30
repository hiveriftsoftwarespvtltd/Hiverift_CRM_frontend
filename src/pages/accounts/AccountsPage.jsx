import { useState, useEffect } from 'react';
import {
  Landmark,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeftRight,
  Wallet,
  Building,
  CreditCard,
  DollarSign,
  Calendar,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  RefreshCw,
  X,
  FileSpreadsheet,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  FileText,
  ArrowRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { accountsAPI } from '../../api';
import PaginationControls from '../../components/common/PaginationControls';

const TXN_TABS = [
  { id: 'all', label: 'All Transactions' },
  { id: 'income', label: 'Income (+)' },
  { id: 'expense', label: 'Expenses (-)' },
  { id: 'transfer', label: 'Transfers (⇄)' },
];

export default function AccountsPage() {
  // State
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState({ incomeCategories: [], expenseCategories: [] });
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });

  // Filters
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedAccountFilter, setSelectedAccountFilter] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('this_month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Modals
  const [showTxnModal, setShowTxnModal] = useState(false);
  const [txnModalType, setTxnModalType] = useState('expense'); // 'income' or 'expense'
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState(null);

  // Transaction Form
  const [txnForm, setTxnForm] = useState({
    type: 'expense',
    account: '',
    category: '',
    amount: '',
    payeeOrPayer: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'bank_transfer',
    referenceNo: '',
    notes: '',
  });

  // Transfer Form
  const [transferForm, setTransferForm] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    referenceNo: '',
    notes: '',
  });

  // Account Form
  const [accountForm, setAccountForm] = useState({
    name: '',
    accountType: 'bank',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    openingBalance: '0',
    isActive: true,
  });

  // Compute dates based on period
  const getDateRange = () => {
    const now = new Date();
    let startDate = '';
    let endDate = '';

    if (dateFilter === 'today') {
      startDate = now.toISOString().split('T')[0];
      endDate = startDate;
    } else if (dateFilter === 'this_month') {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      startDate = first.toISOString().split('T')[0];
      endDate = now.toISOString().split('T')[0];
    } else if (dateFilter === 'last_month') {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      startDate = first.toISOString().split('T')[0];
      endDate = last.toISOString().split('T')[0];
    } else if (dateFilter === 'this_year') {
      const first = new Date(now.getFullYear(), 0, 1);
      startDate = first.toISOString().split('T')[0];
      endDate = now.toISOString().split('T')[0];
    } else if (dateFilter === 'custom') {
      startDate = customStartDate;
      endDate = customEndDate;
    }

    return { startDate, endDate };
  };

  // Fetch initial data & transactions
  useEffect(() => {
    fetchOverviewAndAccounts();
  }, [dateFilter, customStartDate, customEndDate]);

  useEffect(() => {
    fetchTransactions(1);
  }, [activeTab, selectedAccountFilter, selectedCategoryFilter, search, dateFilter, customStartDate, customEndDate]);

  const fetchOverviewAndAccounts = async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRange();
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [overviewRes, catRes, accRes] = await Promise.all([
        accountsAPI.getOverview(params),
        accountsAPI.getCategories(),
        accountsAPI.getAccounts(),
      ]);

      setOverview(overviewRes.data?.data?.summary || overviewRes.data?.data?.overview || null);
      setCategories(catRes.data?.data || { incomeCategories: [], expenseCategories: [] });
      setAccounts(accRes.data?.data || []);
    } catch (err) {
      console.error('Failed to load accounts data', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async (page = 1) => {
    try {
      const { startDate, endDate } = getDateRange();
      const params = {
        page,
        limit: 10,
      };
      if (activeTab !== 'all') params.type = activeTab;
      if (selectedAccountFilter) params.account = selectedAccountFilter;
      if (selectedCategoryFilter) params.category = selectedCategoryFilter;
      if (search) params.search = search;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await accountsAPI.getTransactions(params);
      const data = res.data?.data || {};
      setTransactions(data.transactions || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 10, pages: 1 });
    } catch (err) {
      console.error('Failed to load transactions', err);
    }
  };

  // Open Record Modal
  const openRecordModal = (type) => {
    setTxnModalType(type);
    const defaultAcc = accounts.length > 0 ? accounts[0]._id : '';
    const firstCat = type === 'income'
      ? categories.incomeCategories[0]
      : categories.expenseCategories[0];
    const defaultCat = typeof firstCat === 'object' ? firstCat.label : (firstCat || (type === 'income' ? 'Client Project Payment' : 'Office Rent'));

    setTxnForm({
      type,
      account: defaultAcc,
      category: defaultCat,
      amount: '',
      payeeOrPayer: '',
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'bank_transfer',
      referenceNo: '',
      notes: '',
    });
    setShowTxnModal(true);
  };

  // Submit Transaction
  const handleRecordTransaction = async (e) => {
    e.preventDefault();
    if (!txnForm.account) {
      Swal.fire({ icon: 'warning', title: 'Select Account', text: 'Please select an account ledger.' });
      return;
    }
    if (!txnForm.amount || Number(txnForm.amount) <= 0) {
      Swal.fire({ icon: 'warning', title: 'Invalid Amount', text: 'Please enter a valid amount greater than 0.' });
      return;
    }
    if (!txnForm.category) {
      Swal.fire({ icon: 'warning', title: 'Category Required', text: 'Please choose a transaction category.' });
      return;
    }

    try {
      await accountsAPI.createTransaction({
        ...txnForm,
        type: txnModalType,
        amount: Number(txnForm.amount),
      });

      setShowTxnModal(false);
      Swal.fire({
        icon: 'success',
        title: txnModalType === 'income' ? 'Income Recorded!' : 'Expense Recorded!',
        text: `Transaction of ₹${Number(txnForm.amount).toLocaleString('en-IN')} added successfully.`,
        timer: 2000,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });

      fetchOverviewAndAccounts();
      fetchTransactions(pagination.page);
    } catch (err) {
      console.error('Record txn error', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to record transaction',
      });
    }
  };

  // Submit Transfer
  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferForm.fromAccount || !transferForm.toAccount) {
      Swal.fire({ icon: 'warning', title: 'Select Accounts', text: 'Please select both source and destination accounts.' });
      return;
    }
    if (transferForm.fromAccount === transferForm.toAccount) {
      Swal.fire({ icon: 'warning', title: 'Same Accounts', text: 'Source and destination accounts must be different.' });
      return;
    }
    if (!transferForm.amount || Number(transferForm.amount) <= 0) {
      Swal.fire({ icon: 'warning', title: 'Invalid Amount', text: 'Please enter a valid amount greater than 0.' });
      return;
    }

    try {
      await accountsAPI.createTransaction({
        type: 'transfer',
        account: transferForm.fromAccount,
        toAccount: transferForm.toAccount,
        amount: Number(transferForm.amount),
        date: transferForm.date,
        referenceNo: transferForm.referenceNo,
        notes: transferForm.notes,
        category: 'Inter-Account Transfer',
      });

      setShowTransferModal(false);
      Swal.fire({
        icon: 'success',
        title: 'Funds Transferred!',
        text: `Successfully transferred ₹${Number(transferForm.amount).toLocaleString('en-IN')}`,
        timer: 2000,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });

      fetchOverviewAndAccounts();
      fetchTransactions(pagination.page);
    } catch (err) {
      console.error('Transfer error', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to transfer funds',
      });
    }
  };

  // Open Account Modal (Add or Edit)
  const openAccountModal = (acc = null) => {
    if (acc) {
      setAccountToEdit(acc);
      setAccountForm({
        name: acc.name || '',
        accountType: acc.accountType || 'bank',
        bankName: acc.bankName || '',
        accountNumber: acc.accountNumber || '',
        ifscCode: acc.ifscCode || '',
        openingBalance: acc.openingBalance !== undefined ? acc.openingBalance : '0',
        currentBalance: acc.currentBalance !== undefined ? acc.currentBalance : '0',
        isActive: acc.isActive !== undefined ? acc.isActive : true,
      });
    } else {
      setAccountToEdit(null);
      setAccountForm({
        name: '',
        accountType: 'bank',
        bankName: '',
        accountNumber: '',
        ifscCode: '',
        openingBalance: '0',
        currentBalance: '0',
        isActive: true,
      });
    }
    setShowAccountModal(true);
  };

  // Submit Account (Create or Update)
  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    if (!accountForm.name.trim()) {
      Swal.fire({ icon: 'warning', title: 'Name Required', text: 'Please provide an account name.' });
      return;
    }

    try {
      if (accountToEdit) {
        await accountsAPI.updateAccount(accountToEdit._id, {
          ...accountForm,
          openingBalance: Number(accountForm.openingBalance) || 0,
          currentBalance: Number(accountForm.currentBalance) || 0,
        });
        Swal.fire({
          icon: 'success',
          title: 'Account Updated',
          text: `"${accountForm.name}" updated successfully.`,
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
      } else {
        await accountsAPI.createAccount({
          ...accountForm,
          openingBalance: Number(accountForm.openingBalance) || 0,
        });
        Swal.fire({
          icon: 'success',
          title: 'Account Created',
          text: `"${accountForm.name}" created successfully.`,
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
      }

      setShowAccountModal(false);
      fetchOverviewAndAccounts();
    } catch (err) {
      console.error('Account save error', err);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to save account',
      });
    }
  };

  // Delete Account
  const handleDeleteAccount = async (acc) => {
    if (accounts.length <= 1) {
      Swal.fire({
        icon: 'info',
        title: 'Only Operating Account',
        text: 'You are currently operating with 1 account. At least one operating account must remain active. You can edit this account to match your bank details.',
        confirmButtonColor: '#3452FF',
      });
      return;
    }

    const confirm = await Swal.fire({
      title: 'Delete Account?',
      html: `Are you sure you want to delete <b>"${acc.name}"</b>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Yes, Delete',
    });

    if (!confirm.isConfirmed) return;

    try {
      await accountsAPI.deleteAccount(acc._id);
      Swal.fire({
        icon: 'success',
        title: 'Account Deleted',
        text: `"${acc.name}" has been deleted.`,
        timer: 1500,
        showConfirmButton: false,
        iconColor: '#3452FF',
      });
      setShowAccountModal(false);
      fetchOverviewAndAccounts();
      fetchTransactions(1);
    } catch (err) {
      const errMsg = err.response?.data?.message || '';
      if (errMsg.startsWith('HAS_TRANSACTIONS:')) {
        const count = errMsg.split(':')[1] || '';
        const forceConfirm = await Swal.fire({
          title: 'Transactions Linked to Account',
          html: `<b>"${acc.name}"</b> has <b>${count} transaction(s)</b> recorded in its history.<br/><br/>Do you want to permanently delete this account along with its associated transaction records?`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#EF4444',
          cancelButtonColor: '#64748B',
          confirmButtonText: 'Yes, Delete Account & Records',
        });

        if (forceConfirm.isConfirmed) {
          try {
            await accountsAPI.deleteAccount(acc._id, { force: 'true' });
            Swal.fire({
              icon: 'success',
              title: 'Account Deleted',
              text: `"${acc.name}" and associated records removed.`,
              timer: 1500,
              showConfirmButton: false,
              iconColor: '#3452FF',
            });
            setShowAccountModal(false);
            fetchOverviewAndAccounts();
            fetchTransactions(1);
          } catch (delErr) {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: delErr.response?.data?.message || 'Failed to delete account',
            });
          }
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: errMsg || 'Failed to delete account',
        });
      }
    }
  };

  // Delete Transaction
  const handleDeleteTransaction = async (txn) => {
    const result = await Swal.fire({
      title: 'Revert Transaction?',
      text: `Are you sure you want to revert & delete #${txn.transactionNo} (${txn.type.toUpperCase()} ₹${Number(txn.amount).toLocaleString('en-IN')})? Account balances will automatically update.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#64748B',
      confirmButtonText: 'Yes, Revert & Delete',
    });

    if (result.isConfirmed) {
      try {
        await accountsAPI.deleteTransaction(txn._id);
        Swal.fire({
          icon: 'success',
          title: 'Reverted',
          text: `Transaction #${txn.transactionNo} has been deleted and ledger reversed.`,
          timer: 1500,
          showConfirmButton: false,
          iconColor: '#3452FF',
        });
        fetchOverviewAndAccounts();
        fetchTransactions(pagination.page);
      } catch (err) {
        console.error('Delete txn error', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.response?.data?.message || 'Failed to revert transaction',
        });
      }
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    if (transactions.length === 0) {
      Swal.fire({ icon: 'info', title: 'No Data', text: 'There are no transactions to export.' });
      return;
    }

    const exportRows = transactions.map((t) => ({
      'Txn No': t.transactionNo,
      'Date': t.date ? new Date(t.date).toLocaleDateString('en-IN') : '',
      'Type': t.type.toUpperCase(),
      'Category': t.category || '',
      'Amount (₹)': t.amount,
      'Account': t.account?.name || '',
      'To Account': t.toAccount?.name || '',
      'Payee / Payer': t.payeeOrPayer || '',
      'Method': t.paymentMethod?.replace('_', ' ').toUpperCase() || '',
      'Reference': t.referenceNo || '',
      'Notes': t.notes || '',
    }));

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ledger Transactions');
    XLSX.writeFile(wb, `HiveRift_Financial_Ledger_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const formatCurrency = (val) => {
    return `₹${Number(val || 0).toLocaleString('en-IN')}`;
  };

  return (
    <div className="accounts-page-container" style={{ padding: 0, width: '100%', minWidth: 0 }}>
      {/* Emerald Hero Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          borderRadius: '16px',
          padding: '22px 26px',
          color: '#FFFFFF',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '20px',
          boxShadow: '0 10px 25px -5px rgba(52, 82, 255, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                margin: 0,
              }}
            >
              <Landmark size={25} color="#C7D2FE" />
              Accounting & Finance
            </h1>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.16)',
                color: '#EEF2FF',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              CASH FLOW & LEDGERS
            </span>
          </div>
          <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#DBEAFE', opacity: 0.95 }}>
            Real-time cash flow, bank accounts, income & expense ledgers, and live client receivables.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => openRecordModal('income')}
            className="btn btn-sm"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1D35C7',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              padding: '9px 15px',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            <ArrowDownRight size={16} /> Record Income
          </button>

          <button
            onClick={() => openRecordModal('expense')}
            className="btn btn-sm"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.9)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
              padding: '9px 15px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              cursor: 'pointer',
            }}
          >
            <ArrowUpRight size={16} /> Record Expense
          </button>

          {accounts.length > 1 && (
            <button
              onClick={() => {
                setTransferForm({
                  fromAccount: accounts[0]._id,
                  toAccount: accounts[1]._id,
                  amount: '',
                  date: new Date().toISOString().split('T')[0],
                  referenceNo: '',
                  notes: '',
                });
                setShowTransferModal(true);
              }}
              className="btn btn-sm"
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600,
                padding: '9px 15px',
                borderRadius: '10px',
                border: '1px solid rgba(255,255,255,0.25)',
                cursor: 'pointer',
              }}
            >
              <ArrowLeftRight size={16} /> Transfer Funds
            </button>
          )}

          <button
            onClick={exportToExcel}
            className="btn btn-sm"
            style={{
              backgroundColor: 'rgba(255,255,255,0.15)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 600,
              padding: '9px 14px',
              borderRadius: '10px',
              cursor: 'pointer',
            }}
          >
            <FileSpreadsheet size={16} color="#C7D2FE" /> Export Excel
          </button>
        </div>
      </div>

      {/* Date Period Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          background: 'var(--bg-card, #ffffff)',
          border: '1px solid var(--border, #e2e8f0)',
          borderRadius: '12px',
          padding: '12px 18px',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
            Period:
          </span>
          {[
            { id: 'today', label: 'Today' },
            { id: 'this_month', label: 'This Month' },
            { id: 'last_month', label: 'Last Month' },
            { id: 'this_year', label: 'This Year' },
            { id: 'all_time', label: 'All Time' },
            { id: 'custom', label: 'Custom' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setDateFilter(item.id)}
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '6px 12px',
                borderRadius: '6px',
                border: dateFilter === item.id ? '1px solid #3452FF' : '1px solid var(--border, #e2e8f0)',
                background: dateFilter === item.id ? '#3452FF' : 'transparent',
                color: dateFilter === item.id ? '#ffffff' : 'var(--text-secondary, #64748b)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {dateFilter === 'custom' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              style={{
                fontSize: '12px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border, #e2e8f0)',
                background: 'var(--bg-card, #ffffff)',
                color: 'var(--text-heading, #0f172a)',
              }}
            />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>to</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              style={{
                fontSize: '12px',
                padding: '5px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border, #e2e8f0)',
                background: 'var(--bg-card, #ffffff)',
                color: 'var(--text-heading, #0f172a)',
              }}
            />
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {/* Total Income */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            borderLeft: '4px solid #3452FF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
              Total Inflow (Income)
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowDownRight size={18} color="#3452FF" />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#3452FF' }}>
            {formatCurrency(overview?.totalIncome)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)', marginTop: '4px' }}>
            {overview?.incomeCount || 0} recorded income transactions
          </div>
        </div>

        {/* Total Expenses */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            borderLeft: '4px solid #EF4444',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
              Total Outflow (Expenses)
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#FEF2F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowUpRight size={18} color="#EF4444" />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#EF4444' }}>
            {formatCurrency(overview?.totalExpense)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)', marginTop: '4px' }}>
            {overview?.expenseCount || 0} recorded expense transactions
          </div>
        </div>

        {/* Net Profit / Cash Flow */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            borderLeft: `4px solid ${((overview?.netProfit !== undefined ? overview.netProfit : overview?.netCashFlow) || 0) >= 0 ? '#3B82F6' : '#EF4444'}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
              Net Cash Flow / Profit
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: ((overview?.netProfit !== undefined ? overview.netProfit : overview?.netCashFlow) || 0) >= 0 ? '#EFF6FF' : '#FEF2F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {((overview?.netProfit !== undefined ? overview.netProfit : overview?.netCashFlow) || 0) >= 0 ? (
                <TrendingUp size={18} color="#3B82F6" />
              ) : (
                <TrendingDown size={18} color="#EF4444" />
              )}
            </div>
          </div>
          <div
            style={{
              fontSize: '24px',
              fontWeight: 800,
              color: ((overview?.netProfit !== undefined ? overview.netProfit : overview?.netCashFlow) || 0) >= 0 ? '#2563EB' : '#DC2626',
            }}
          >
            {formatCurrency(overview?.netProfit !== undefined ? overview.netProfit : overview?.netCashFlow)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)', marginTop: '4px' }}>
            Income minus Expenses for period
          </div>
        </div>

        {/* Bank & Cash Balances */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            borderLeft: '4px solid #8B5CF6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
              Total Liquid Balances
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#F5F3FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Wallet size={18} color="#8B5CF6" />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#8B5CF6' }}>
            {formatCurrency(overview?.totalBankBalance)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)', marginTop: '4px' }}>
            Across {accounts.length} active ledgers
          </div>
        </div>

        {/* Live Client Receivables */}
        <div
          style={{
            background: 'var(--bg-card, #ffffff)',
            border: '1px solid var(--border, #e2e8f0)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            borderLeft: '4px solid #F59E0B',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary, #64748b)' }}>
              Pending Receivables
            </span>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#FEF3C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertCircle size={18} color="#F59E0B" />
            </div>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#D97706' }}>
            {formatCurrency(overview?.totalReceivables !== undefined ? overview.totalReceivables : overview?.pendingReceivables)}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)', marginTop: '4px' }}>
            Outstanding from Client Invoices
          </div>
        </div>
      </div>

      {/* Bank & Cash Accounts Section */}
      <div style={{ marginBottom: '28px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <div>
            <h2
              style={{
                fontSize: '17px',
                fontWeight: 700,
                color: 'var(--text-heading, #0f172a)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                margin: 0,
              }}
            >
              <Building size={20} color="#3452FF" />
              Company Bank & Cash Accounts
            </h2>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--text-secondary, #64748b)' }}>
              {accounts.length === 1
                ? 'Operating with 1 primary business account (click Edit to update details/balance or Add new)'
                : `${accounts.length} active accounts (Edit details or Delete any unused)`}
            </p>
          </div>

          <button
            onClick={() => openAccountModal()}
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: '#3452FF',
              background: '#EEF2FF',
              border: '1px solid #C7D2FE',
              borderRadius: '8px',
              padding: '6px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
          >
            <Plus size={15} /> Add Bank / Cash Account
          </button>
        </div>

        {/* Accounts Card List */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
            gap: '16px',
          }}
        >
          {accounts.map((acc) => {
            const isBank = acc.accountType === 'bank';
            const isWallet = acc.accountType === 'wallet';
            const iconBg = isBank ? '#EFF6FF' : isWallet ? '#FEF3C7' : '#EEF2FF';
            const iconColor = isBank ? '#2563EB' : isWallet ? '#D97706' : '#3452FF';

            return (
              <div
                key={acc._id}
                style={{
                  background: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border, #e2e8f0)',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  position: 'relative',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  transition: 'transform 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: iconBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isBank ? (
                        <Building size={20} color={iconColor} />
                      ) : isWallet ? (
                        <CreditCard size={20} color={iconColor} />
                      ) : (
                        <Wallet size={20} color={iconColor} />
                      )}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <h3
                          style={{
                            margin: 0,
                            fontSize: '15px',
                            fontWeight: 700,
                            color: 'var(--text-heading, #0f172a)',
                          }}
                        >
                          {acc.name}
                        </h3>
                        {accounts.length === 1 && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: '#3452FF',
                              background: '#EEF2FF',
                              border: '1px solid #C7D2FE',
                              padding: '1px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            Operating Account
                          </span>
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: '11px',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          color: iconColor,
                        }}
                      >
                        {acc.accountType}
                      </span>
                    </div>
                  </div>

                  {/* Actions: Edit & Delete Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button
                      onClick={() => openAccountModal(acc)}
                      title="Edit Account Details & Balance"
                      style={{
                        background: 'var(--bg-card, #ffffff)',
                        border: '1px solid var(--border, #e2e8f0)',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        color: 'var(--text-heading, #0f172a)',
                        padding: '4px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 600,
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = '#3452FF';
                        e.currentTarget.style.borderColor = '#3452FF';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--text-heading, #0f172a)';
                        e.currentTarget.style.borderColor = 'var(--border, #e2e8f0)';
                      }}
                    >
                      <Edit2 size={12} /> Edit
                    </button>

                    {accounts.length > 1 && (
                      <button
                        onClick={() => handleDeleteAccount(acc)}
                        title="Delete Account"
                        style={{
                          background: '#FEF2F2',
                          border: '1px solid #FECACA',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          color: '#EF4444',
                          padding: '4px 8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: 600,
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#EF4444';
                          e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#FEF2F2';
                          e.currentTarget.style.color = '#EF4444';
                        }}
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed var(--border, #e2e8f0)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary, #64748b)' }}>
                      Available Balance
                    </span>
                    <span
                      style={{
                        fontSize: '18px',
                        fontWeight: 800,
                        color: acc.currentBalance >= 0 ? 'var(--text-heading, #0f172a)' : '#EF4444',
                      }}
                    >
                      {formatCurrency(acc.currentBalance)}
                    </span>
                  </div>

                  {acc.accountNumber && (
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--text-secondary, #64748b)',
                        marginTop: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{acc.bankName || 'Account #'}</span>
                      <span style={{ fontFamily: 'monospace' }}>
                        {acc.accountNumber.length > 6
                          ? `•••• ${acc.accountNumber.slice(-4)}`
                          : acc.accountNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transactions Ledger Card */}
      <div
        style={{
          background: 'var(--bg-card, #ffffff)',
          border: '1px solid var(--border, #e2e8f0)',
          borderRadius: '14px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden',
        }}
      >
        {/* Ledger Header & Tabs */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border, #e2e8f0)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          {/* Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {TXN_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer',
                  background: activeTab === tab.id ? '#3452FF' : 'transparent',
                  color: activeTab === tab.id ? '#ffffff' : 'var(--text-secondary, #64748b)',
                  transition: 'all 0.15s ease',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Search & Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', width: '220px' }}>
              <Search
                size={16}
                color="#64748b"
                style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                placeholder="Search ledger..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  fontSize: '13px',
                  padding: '7px 10px 7px 32px',
                  borderRadius: '8px',
                  border: '1px solid var(--border, #e2e8f0)',
                  background: 'var(--bg-card, #ffffff)',
                  color: 'var(--text-heading, #0f172a)',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Account Filter */}
            <select
              value={selectedAccountFilter}
              onChange={(e) => setSelectedAccountFilter(e.target.value)}
              style={{
                fontSize: '13px',
                padding: '7px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border, #e2e8f0)',
                background: 'var(--bg-card, #ffffff)',
                color: 'var(--text-heading, #0f172a)',
                maxWidth: '160px',
              }}
            >
              <option value="">All Accounts</option>
              {accounts.map((acc) => (
                <option key={acc._id} value={acc._id}>
                  {acc.name}
                </option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              style={{
                fontSize: '13px',
                padding: '7px 10px',
                borderRadius: '8px',
                border: '1px solid var(--border, #e2e8f0)',
                background: 'var(--bg-card, #ffffff)',
                color: 'var(--text-heading, #0f172a)',
                maxWidth: '160px',
              }}
            >
              <option value="">All Categories</option>
              {[...categories.incomeCategories, ...categories.expenseCategories].map((c) => {
                const val = typeof c === 'object' ? c.label : c;
                const key = typeof c === 'object' ? c.id : c;
                return (
                  <option key={key} value={val}>
                    {val}
                  </option>
                );
              })}
            </select>

            {/* Refresh */}
            <button
              onClick={() => {
                fetchOverviewAndAccounts();
                fetchTransactions(1);
              }}
              title="Refresh Ledger"
              style={{
                background: 'transparent',
                border: '1px solid var(--border, #e2e8f0)',
                borderRadius: '8px',
                padding: '7px 10px',
                cursor: 'pointer',
                color: 'var(--text-secondary, #64748b)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr
                style={{
                  background: 'rgba(0,0,0,0.02)',
                  borderBottom: '1px solid var(--border, #e2e8f0)',
                  color: 'var(--text-secondary, #64748b)',
                }}
              >
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Txn ID / Date</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Type & Category</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Payee / Payer / Details</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Account</th>
                <th style={{ padding: '12px 16px', fontWeight: 600 }}>Payment Method</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '12px 16px', fontWeight: 600, textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-secondary, #64748b)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <Landmark size={36} color="#94A3B8" />
                      <span style={{ fontSize: '15px', fontWeight: 600 }}>No transactions recorded yet</span>
                      <span style={{ fontSize: '12px' }}>
                        Click "Record Income", "Record Expense", or "Transfer Funds" above to begin.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((txn) => {
                  const isIncome = txn.type === 'income';
                  const isExpense = txn.type === 'expense';
                  const isTransfer = txn.type === 'transfer';

                  return (
                    <tr
                      key={txn._id}
                      style={{
                        borderBottom: '1px solid var(--border, #e2e8f0)',
                        transition: 'background 0.1s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.015)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Txn ID & Date */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-heading, #0f172a)' }}>
                          {txn.transactionNo}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary, #64748b)' }}>
                          {txn.date ? new Date(txn.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </div>
                      </td>

                      {/* Type & Category */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              background: isIncome ? '#EEF2FF' : isExpense ? '#FEF2F2' : '#EFF6FF',
                              color: isIncome ? '#3452FF' : isExpense ? '#DC2626' : '#2563EB',
                            }}
                          >
                            {txn.type}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600, color: 'var(--text-heading, #0f172a)' }}>
                          {txn.category || '—'}
                        </div>
                      </td>

                      {/* Payee / Notes */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-heading, #0f172a)' }}>
                          {txn.payeeOrPayer || (isTransfer ? 'Internal Transfer' : '—')}
                        </div>
                        {txn.notes && (
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary, #64748b)', marginTop: '2px' }}>
                            {txn.notes}
                          </div>
                        )}
                        {txn.referenceNo && (
                          <div style={{ fontSize: '10px', color: '#64748b', fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            {txn.referenceNo.startsWith('INV-') || txn.referenceNo.startsWith('PAY-INV-') ? (
                              <span style={{ background: '#EEF2FF', color: '#1D35C7', padding: '1px 6px', borderRadius: 4, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <FileText size={10} /> Invoice {txn.referenceNo.replace('PAY-', '')}
                              </span>
                            ) : (
                              <span>Ref: {txn.referenceNo}</span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Account */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-heading, #0f172a)' }}>
                          {txn.account?.name || '—'}
                        </div>
                        {isTransfer && txn.toAccount && (
                          <div style={{ fontSize: '11px', color: '#2563EB', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ArrowRight size={11} />
                            <span>{txn.toAccount.name}</span>
                          </div>
                        )}
                      </td>

                      {/* Payment Method */}
                      <td style={{ padding: '12px 16px', textTransform: 'capitalize', color: 'var(--text-secondary, #64748b)' }}>
                        {txn.paymentMethod?.replace('_', ' ') || 'Bank Transfer'}
                      </td>

                      {/* Amount */}
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: '14px',
                            color: isIncome ? '#3452FF' : isExpense ? '#DC2626' : '#2563EB',
                          }}
                        >
                          {isIncome ? `+₹${Number(txn.amount).toLocaleString('en-IN')}` : isExpense ? `-₹${Number(txn.amount).toLocaleString('en-IN')}` : `₹${Number(txn.amount).toLocaleString('en-IN')}`}
                        </span>
                      </td>

                      {/* Action */}
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        <button
                          onClick={() => handleDeleteTransaction(txn)}
                          title="Revert & Delete Transaction"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#94A3B8',
                            padding: '4px',
                            transition: 'color 0.15s ease',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = '#EF4444')}
                          onMouseLeave={(e) => (e.currentTarget.style.color = '#94A3B8')}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <PaginationControls
          currentPage={pagination.page}
          totalPages={pagination.pages}
          totalItems={pagination.total}
          itemsPerPage={pagination.limit}
          onPageChange={(page) => fetchTransactions(page)}
        />
      </div>

      {/* ================= MODAL: RECORD INCOME / EXPENSE ================= */}
      {showTxnModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '540px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--border, #e2e8f0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: txnModalType === 'income' ? '#EEF2FF' : '#FEF2F2',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {txnModalType === 'income' ? (
                  <ArrowDownRight size={22} color="#3452FF" />
                ) : (
                  <ArrowUpRight size={22} color="#DC2626" />
                )}
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-heading, #0f172a)' }}>
                  {txnModalType === 'income' ? 'Record Inflow / Income' : 'Record Outflow / Expense'}
                </h3>
              </div>
              <button
                onClick={() => setShowTxnModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleRecordTransaction} style={{ padding: '24px' }}>
              <div className="crm-grid-2-responsive" style={{ gap: '16px' }}>
                {/* Account Selection */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Bank / Cash Account *
                  </label>
                  {accounts.length === 1 ? (
                    <div
                      style={{
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid #C7D2FE',
                        background: '#EEF2FF',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#3452FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{accounts[0].name}</span>
                      <span style={{ fontSize: '11px', color: '#3452FF', fontWeight: 700 }}>
                        {formatCurrency(accounts[0].currentBalance)}
                      </span>
                    </div>
                  ) : (
                    <select
                      value={txnForm.account}
                      onChange={(e) => setTxnForm({ ...txnForm, account: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border, #e2e8f0)',
                        fontSize: '13px',
                        background: 'var(--bg-card, #ffffff)',
                        color: 'var(--text-heading)',
                      }}
                    >
                      <option value="">Select Account</option>
                      {accounts.map((acc) => (
                        <option key={acc._id} value={acc._id}>
                          {acc.name} (Bal: {formatCurrency(acc.currentBalance)})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Amount */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 25000"
                    value={txnForm.amount}
                    onChange={(e) => setTxnForm({ ...txnForm, amount: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Category */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Category *
                  </label>
                  <select
                    value={txnForm.category}
                    onChange={(e) => setTxnForm({ ...txnForm, category: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                    }}
                  >
                    {(txnModalType === 'income' ? categories.incomeCategories : categories.expenseCategories).map((c) => {
                      const val = typeof c === 'object' ? c.label : c;
                      const key = typeof c === 'object' ? c.id : c;
                      return (
                        <option key={key} value={val}>
                          {val}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Payee / Payer */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    {txnModalType === 'income' ? 'Received From (Payer)' : 'Paid To (Payee / Vendor)'}
                  </label>
                  <input
                    type="text"
                    placeholder={txnModalType === 'income' ? 'e.g. Acme Corp' : 'e.g. AWS, Landlord, Employee'}
                    value={txnForm.payeeOrPayer}
                    onChange={(e) => setTxnForm({ ...txnForm, payeeOrPayer: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Date */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Date *
                  </label>
                  <input
                    type="date"
                    value={txnForm.date}
                    onChange={(e) => setTxnForm({ ...txnForm, date: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Payment Method
                  </label>
                  <select
                    value={txnForm.paymentMethod}
                    onChange={(e) => setTxnForm({ ...txnForm, paymentMethod: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                    }}
                  >
                    <option value="bank_transfer">Bank Transfer (NEFT/IMPS/RTGS)</option>
                    <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="cash">Cash</option>
                    <option value="cheque">Cheque</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Reference / UTR Number */}
              <div style={{ marginTop: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Reference / UTR / Cheque No.
                </label>
                <input
                  type="text"
                  placeholder="e.g. UTR123456789 or CHQ#0012"
                  value={txnForm.referenceNo}
                  onChange={(e) => setTxnForm({ ...txnForm, referenceNo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    fontSize: '13px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-heading)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Notes */}
              <div style={{ marginTop: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Description / Notes
                </label>
                <textarea
                  rows="2"
                  placeholder="Additional details regarding this entry..."
                  value={txnForm.notes}
                  onChange={(e) => setTxnForm({ ...txnForm, notes: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    fontSize: '13px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-heading)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Footer Buttons */}
              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowTxnModal(false)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    background: txnModalType === 'income' ? '#3452FF' : '#EF4444',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {txnModalType === 'income' ? 'Save Income Entry' : 'Save Expense Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: TRANSFER FUNDS ================= */}
      {showTransferModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--border, #e2e8f0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#EFF6FF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ArrowLeftRight size={20} color="#2563EB" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-heading, #0f172a)' }}>
                  Inter-Account Transfer
                </h3>
              </div>
              <button
                onClick={() => setShowTransferModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} style={{ padding: '24px' }}>
              <div className="crm-grid-2-responsive" style={{ gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    From Account *
                  </label>
                  <select
                    value={transferForm.fromAccount}
                    onChange={(e) => setTransferForm({ ...transferForm, fromAccount: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                    }}
                  >
                    {accounts.map((acc) => (
                      <option key={acc._id} value={acc._id}>
                        {acc.name} ({formatCurrency(acc.currentBalance)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    To Account *
                  </label>
                  <select
                    value={transferForm.toAccount}
                    onChange={(e) => setTransferForm({ ...transferForm, toAccount: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                    }}
                  >
                    {accounts.map((acc) => (
                      <option key={acc._id} value={acc._id}>
                        {acc.name} ({formatCurrency(acc.currentBalance)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="crm-grid-2-responsive" style={{ gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Transfer Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    placeholder="e.g. 10000"
                    value={transferForm.amount}
                    onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Transfer Date *
                  </label>
                  <input
                    type="date"
                    value={transferForm.date}
                    onChange={(e) => setTransferForm({ ...transferForm, date: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Reference No. (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Internal Transfer Ref"
                  value={transferForm.referenceNo}
                  onChange={(e) => setTransferForm({ ...transferForm, referenceNo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    fontSize: '13px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-heading)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginTop: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Notes
                </label>
                <textarea
                  rows="2"
                  placeholder="e.g. Petty cash replenishment, bank sweep, etc."
                  value={transferForm.notes}
                  onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    fontSize: '13px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-heading)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '9px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#2563EB',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Execute Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT ACCOUNT ================= */}
      {showAccountModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: 'var(--bg-card, #ffffff)',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
              overflow: 'hidden',
              animation: 'fadeIn 0.2s ease-out',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--border, #e2e8f0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Building size={20} color="#3452FF" />
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-heading, #0f172a)' }}>
                  {accountToEdit ? 'Edit Account Ledger' : 'Add Bank / Cash Account'}
                </h3>
              </div>
              <button
                onClick={() => setShowAccountModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAccountSubmit} style={{ padding: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Account Display Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Main Current Account, Office Petty Cash"
                  value={accountForm.name}
                  onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border, #e2e8f0)',
                    fontSize: '13px',
                    background: 'var(--bg-card, #ffffff)',
                    color: 'var(--text-heading)',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div className="crm-grid-2-responsive" style={{ gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Account Type *
                  </label>
                  <select
                    value={accountForm.accountType}
                    onChange={(e) => setAccountForm({ ...accountForm, accountType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                    }}
                  >
                    <option value="bank">Bank Account</option>
                    <option value="cash">Petty Cash</option>
                    <option value="wallet">Digital Wallet / Gateway</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Bank Name (if applicable)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC Bank, ICICI"
                    value={accountForm.bankName}
                    onChange={(e) => setAccountForm({ ...accountForm, bankName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div className="crm-grid-2-responsive" style={{ gap: '16px', marginTop: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Account Number / UPI ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 50200012345678"
                    value={accountForm.accountNumber}
                    onChange={(e) => setAccountForm({ ...accountForm, accountNumber: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    IFSC / Branch Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC0001234"
                    value={accountForm.ifscCode}
                    onChange={(e) => setAccountForm({ ...accountForm, ifscCode: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {accountToEdit ? (
                <div style={{ marginTop: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Current Available Balance (₹) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    value={accountForm.currentBalance}
                    onChange={(e) => setAccountForm({ ...accountForm, currentBalance: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', display: 'block' }}>
                    Directly adjust to match your actual bank balance.
                  </span>
                </div>
              ) : (
                <div style={{ marginTop: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                    Opening Balance (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="0"
                    value={accountForm.openingBalance}
                    onChange={(e) => setAccountForm({ ...accountForm, openingBalance: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      fontSize: '13px',
                      background: 'var(--bg-card, #ffffff)',
                      color: 'var(--text-heading)',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              )}

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  {accountToEdit && accounts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAccount(accountToEdit)}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '8px',
                        border: '1px solid #FCA5A5',
                        background: '#FEF2F2',
                        color: '#DC2626',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                      }}
                    >
                      <Trash2 size={14} /> Delete Account
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAccountModal(false)}
                    style={{
                      padding: '9px 18px',
                      borderRadius: '8px',
                      border: '1px solid var(--border, #e2e8f0)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '9px 24px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#3452FF',
                      color: '#ffffff',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {accountToEdit ? 'Save Changes' : 'Create Account'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}