import { useState, useEffect } from 'react';
import { generalLedgerAPI } from '../../api';
import {
  BookOpen,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRightLeft,
  FileSpreadsheet,
  Calendar,
  Trash2,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function GeneralLedgerPage() {
  const [activeTab, setActiveTab] = useState('accounts'); // 'accounts' | 'journals' | 'trial-balance' | 'periods'
  const [accounts, setAccounts] = useState([]);
  const [journals, setJournals] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);

  // Form states
  const [newAccount, setNewAccount] = useState({
    code: '',
    name: '',
    type: 'ASSET',
    classification: 'CURRENT',
    description: '',
  });

  const [newJournal, setNewJournal] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    lines: [
      { accountCode: '', accountName: '', debit: 0, credit: 0, memo: '' },
      { accountCode: '', accountName: '', debit: 0, credit: 0, memo: '' },
    ],
  });

  const [lockPeriodData, setLockPeriodData] = useState({
    period: new Date().toISOString().slice(0, 7),
    reason: '',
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
      if (activeTab === 'accounts') {
        const res = await generalLedgerAPI.getAccounts();
        const raw = unpack(res);
        setAccounts(Array.isArray(raw) ? raw : (raw?.accounts || []));
      } else if (activeTab === 'journals') {
        const [jRes, aRes] = await Promise.all([
          generalLedgerAPI.getJournals(),
          generalLedgerAPI.getAccounts(),
        ]);
        const jRaw = unpack(jRes);
        const aRaw = unpack(aRes);
        setJournals(Array.isArray(jRaw) ? jRaw : (jRaw?.journals || []));
        setAccounts(Array.isArray(aRaw) ? aRaw : (aRaw?.accounts || []));
      } else if (activeTab === 'trial-balance') {
        const res = await generalLedgerAPI.getTrialBalance();
        setTrialBalance(unpack(res));
      } else if (activeTab === 'periods') {
        const res = await generalLedgerAPI.getPeriods();
        const pRaw = unpack(res);
        setPeriods(Array.isArray(pRaw) ? pRaw : (pRaw?.periods || []));
      }
    } catch (err) {
      console.error('Failed to load ledger data', err);
    } finally {
      setLoading(false);
    }
  };

  // Add line to journal form
  const addJournalLine = () => {
    setNewJournal((prev) => ({
      ...prev,
      lines: [...prev.lines, { accountCode: '', accountName: '', debit: 0, credit: 0, memo: '' }],
    }));
  };

  const removeJournalLine = (index) => {
    if (newJournal.lines.length <= 2) return;
    setNewJournal((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== index),
    }));
  };

  const updateJournalLine = (index, field, value) => {
    setNewJournal((prev) => {
      const updatedLines = [...prev.lines];
      if (field === 'accountCode') {
        const found = accounts.find((a) => (a.accountCode || a.code) === value);
        updatedLines[index].accountCode = value;
        updatedLines[index].accountName = found ? (found.accountName || found.name) : '';
      } else if (field === 'debit') {
        updatedLines[index].debit = parseFloat(value) || 0;
        if (parseFloat(value) > 0) updatedLines[index].credit = 0;
      } else if (field === 'credit') {
        updatedLines[index].credit = parseFloat(value) || 0;
        if (parseFloat(value) > 0) updatedLines[index].debit = 0;
      } else {
        updatedLines[index][field] = value;
      }
      return { ...prev, lines: updatedLines };
    });
  };

  const totalDebits = newJournal.lines.reduce((sum, l) => sum + (Number(l.debit) || 0), 0);
  const totalCredits = newJournal.lines.reduce((sum, l) => sum + (Number(l.credit) || 0), 0);
  const isJournalBalanced = Math.abs(totalDebits - totalCredits) < 0.01 && totalDebits > 0;

  // Create Account
  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await generalLedgerAPI.createAccount({
        accountCode: newAccount.code,
        accountName: newAccount.name,
        accountType: newAccount.type,
        category: newAccount.classification,
        description: newAccount.description,
      });
      Swal.fire('Success', 'GL Account created successfully', 'success');
      setShowAccountModal(false);
      setNewAccount({ code: '', name: '', type: 'ASSET', classification: 'CURRENT', description: '' });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create account', 'error');
    }
  };

  // Create Journal
  const handleCreateJournal = async (e) => {
    e.preventDefault();
    if (!isJournalBalanced) {
      Swal.fire('Unbalanced Entry', 'Total Debits must exactly equal Total Credits.', 'warning');
      return;
    }

    try {
      await generalLedgerAPI.createJournal({
        ...newJournal,
        lines: newJournal.lines.map((l) => ({
          accountCode: l.accountCode,
          accountName: l.accountName,
          debit: Number(l.debit) || 0,
          credit: Number(l.credit) || 0,
          memo: l.memo || newJournal.description,
        })),
      });
      Swal.fire('Success', 'Double-entry journal posted successfully', 'success');
      setShowJournalModal(false);
      setNewJournal({
        date: new Date().toISOString().split('T')[0],
        description: '',
        lines: [
          { accountCode: '', accountName: '', debit: 0, credit: 0, memo: '' },
          { accountCode: '', accountName: '', debit: 0, credit: 0, memo: '' },
        ],
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to post journal entry', 'error');
    }
  };

  // Reverse Journal
  const handleReverseJournal = async (journalId, entryNumber) => {
    const result = await Swal.fire({
      title: `Reverse Journal ${entryNumber}?`,
      text: 'Double-entry journals are immutable. Reversal creates an exact offsetting journal entry.',
      input: 'text',
      inputPlaceholder: 'Reason for reversal (mandatory)',
      showCancelButton: true,
      confirmButtonText: 'Confirm Reversal',
      confirmButtonColor: '#EF4444',
    });

    if (result.isConfirmed && result.value) {
      try {
        await generalLedgerAPI.reverseJournal(journalId, { reason: result.value });
        Swal.fire('Reversed', `Journal ${entryNumber} has been reversed.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to reverse journal', 'error');
      }
    }
  };

  // Lock Period
  const handleLockPeriod = async (e) => {
    e.preventDefault();
    try {
      await generalLedgerAPI.lockPeriod({
        periodKey: lockPeriodData.period,
        closingNotes: lockPeriodData.reason,
      });
      Swal.fire('Success', `Period ${lockPeriodData.period} has been locked.`, 'success');
      setShowLockModal(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to lock period', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              General Ledger &amp; Double-Entry Accounting
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
              TRIAL BALANCE &amp; JOURNALS
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Enterprise double-entry accounting enforcing balanced journals, period locking, and automated Trial Balance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowJournalModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <Plus size={15} />
            Post Journal Entry
          </button>
          <button
            onClick={() => setShowAccountModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white rounded-xl font-semibold text-xs transition"
          >
            <Plus size={15} />
            Add Account
          </button>
          <button
            onClick={() => setShowLockModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-amber-100 rounded-xl font-semibold text-xs transition"
          >
            <Lock size={15} />
            Lock Period
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => setActiveTab('accounts')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'accounts'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen size={16} />
          Chart of Accounts ({accounts.length})
        </button>

        <button
          onClick={() => setActiveTab('journals')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'journals'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ArrowRightLeft size={16} />
          Journal Entries ({journals.length})
        </button>

        <button
          onClick={() => setActiveTab('trial-balance')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'trial-balance'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSpreadsheet size={16} />
          Trial Balance
        </button>

        <button
          onClick={() => setActiveTab('periods')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-xs sm:text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'periods'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar size={16} />
          Closed Periods ({periods.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200/80 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading ledger records...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Chart of Accounts */}
            {activeTab === 'accounts' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Code</th>
                      <th className="py-3 px-4 font-semibold">Account Name</th>
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Classification</th>
                      <th className="py-3 px-4 font-semibold text-right">Balance</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(accounts) ? accounts : []).map((acc) => {
                      const code = acc.accountCode || acc.code;
                      const name = acc.accountName || acc.name;
                      const type = acc.accountType || acc.type;
                      const category = acc.category || acc.classification;
                      return (
                        <tr key={acc._id} className="hover:bg-gray-50/50 transition">
                          <td className="py-3 px-4 font-mono font-medium text-indigo-600">{code}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">{name}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                type === 'ASSET'
                                  ? 'bg-blue-50 text-blue-700'
                                  : type === 'LIABILITY'
                                  ? 'bg-amber-50 text-amber-700'
                                  : type === 'EQUITY'
                                  ? 'bg-purple-50 text-purple-700'
                                  : type === 'REVENUE'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {type}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-500 text-xs">{category}</td>
                          <td className="py-3 px-4 text-right font-mono font-medium text-gray-900">
                            ₹{(acc.currentBalance || 0).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                              Active
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Journal Entries */}
            {activeTab === 'journals' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Entry #</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold">Description</th>
                      <th className="py-3 px-4 font-semibold">Lines</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Debit/Credit</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(journals) ? journals : []).map((j) => {
                      const jNum = j.journalNumber || j.entryNumber || 'JRN';
                      const rawDate = j.entryDate || j.date || j.createdAt;
                      const displayDate = rawDate ? new Date(rawDate).toLocaleDateString() : '-';
                      const amount = j.totalDebit || j.totalCredit || j.totalAmount || 0;
                      return (
                        <tr key={j._id} className="hover:bg-gray-50/50 transition">
                          <td className="py-3 px-4 font-mono font-medium text-indigo-600">{jNum}</td>
                          <td className="py-3 px-4 text-gray-500 text-xs">{displayDate}</td>
                          <td className="py-3 px-4 text-gray-800 font-medium max-w-xs truncate">{j.description}</td>
                          <td className="py-3 px-4 text-gray-500 text-xs">{j.lines?.length || 0} splits</td>
                          <td className="py-3 px-4 text-right font-mono font-medium text-gray-900">
                            ₹{amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                j.status === 'POSTED'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : j.status === 'REVERSED'
                                  ? 'bg-rose-50 text-rose-700 line-through'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {j.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {j.status === 'POSTED' && !j.reversedByJournal && (
                              <button
                                onClick={() => handleReverseJournal(j._id, jNum)}
                                className="text-xs text-rose-600 hover:text-rose-800 font-medium underline"
                              >
                                Reverse
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {journals.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-400">
                          No double-entry journals recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: Trial Balance */}
            {activeTab === 'trial-balance' && trialBalance && (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <h3 className="font-semibold text-gray-800">Balanced Trial Balance</h3>
                    <p className="text-xs text-gray-500">As of {new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {trialBalance.isBalanced ? (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200">
                        <CheckCircle2 size={14} /> BALANCED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-xs font-semibold border border-rose-200">
                        <AlertTriangle size={14} /> UNBALANCED
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Code</th>
                        <th className="py-3 px-4 font-semibold">Account</th>
                        <th className="py-3 px-4 font-semibold">Type</th>
                        <th className="py-3 px-4 font-semibold text-right">Debit</th>
                        <th className="py-3 px-4 font-semibold text-right">Credit</th>
                        <th className="py-3 px-4 font-semibold text-right">Net Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {trialBalance.rows?.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/50">
                          <td className="py-2.5 px-4 font-mono font-medium text-indigo-600">{row.accountCode}</td>
                          <td className="py-2.5 px-4 font-medium text-gray-800">{row.accountName}</td>
                          <td className="py-2.5 px-4 text-xs text-gray-500">{row.accountType}</td>
                          <td className="py-2.5 px-4 text-right font-mono">
                            {row.totalDebit > 0 ? `₹${row.totalDebit.toLocaleString()}` : '-'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono">
                            {row.totalCredit > 0 ? `₹${row.totalCredit.toLocaleString()}` : '-'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold text-gray-900">
                            ₹{row.netBalance.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-100/70 font-semibold border-t-2 border-gray-300">
                      <tr>
                        <td colSpan="3" className="py-3 px-4 text-gray-700">TOTAL TRIAL BALANCE</td>
                        <td className="py-3 px-4 text-right font-mono text-indigo-700">
                          ₹{(trialBalance.totalDebits || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-indigo-700">
                          ₹{(trialBalance.totalCredits || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-indigo-700">
                          ₹{Math.abs((trialBalance.totalDebits || 0) - (trialBalance.totalCredits || 0)).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: Closed Periods */}
            {activeTab === 'periods' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Period</th>
                      <th className="py-3 px-4 font-semibold">Locked At</th>
                      <th className="py-3 px-4 font-semibold">Reason</th>
                      <th className="py-3 px-4 font-semibold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(periods) ? periods : []).map((p) => (
                      <tr key={p._id}>
                        <td className="py-3 px-4 font-mono font-semibold text-gray-900">{p.period}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                          {p.lockedAt ? new Date(p.lockedAt).toLocaleString() : '-'}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{p.reason || 'Month close freeze'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="flex items-center justify-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                            <Lock size={12} /> Locked
                          </span>
                        </td>
                      </tr>
                    ))}
                    {periods.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-8 text-gray-400">
                          No periods locked yet.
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

      {/* CREATE JOURNAL MODAL */}
      {showJournalModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Post Double-Entry Journal Entry</h2>

            <form onSubmit={handleCreateJournal} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newJournal.date}
                    onChange={(e) => setNewJournal({ ...newJournal, date: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Description / Memo</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Office rent for current month"
                    value={newJournal.description}
                    onChange={(e) => setNewJournal({ ...newJournal, description: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              {/* Journal Lines */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Journal Splits</span>
                  <button
                    type="button"
                    onClick={addJournalLine}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Line
                  </button>
                </div>

                {newJournal.lines.map((line, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                    <select
                      required
                      value={line.accountCode}
                      onChange={(e) => updateJournalLine(idx, 'accountCode', e.target.value)}
                      className="border border-gray-200 rounded p-1.5 text-xs bg-white flex-1"
                    >
                      <option value="">Select Account</option>
                      {accounts.map((a) => {
                        const code = a.accountCode || a.code;
                        const name = a.accountName || a.name;
                        const type = a.accountType || a.type;
                        return (
                          <option key={code} value={code}>
                            {code} - {name} ({type})
                          </option>
                        );
                      })}
                    </select>

                    <input
                      type="number"
                      placeholder="Debit (₹)"
                      min="0"
                      step="0.01"
                      value={line.debit || ''}
                      onChange={(e) => updateJournalLine(idx, 'debit', e.target.value)}
                      className="w-28 border border-gray-200 rounded p-1.5 text-xs font-mono text-right bg-white"
                    />

                    <input
                      type="number"
                      placeholder="Credit (₹)"
                      min="0"
                      step="0.01"
                      value={line.credit || ''}
                      onChange={(e) => updateJournalLine(idx, 'credit', e.target.value)}
                      className="w-28 border border-gray-200 rounded p-1.5 text-xs font-mono text-right bg-white"
                    />

                    <input
                      type="text"
                      placeholder="Line Memo"
                      value={line.memo}
                      onChange={(e) => updateJournalLine(idx, 'memo', e.target.value)}
                      className="border border-gray-200 rounded p-1.5 text-xs flex-1 bg-white"
                    />

                    {newJournal.lines.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeJournalLine(idx)}
                        className="text-gray-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Total & Balancing Indicator */}
              <div className="flex justify-between items-center p-3 rounded-lg bg-gray-100 font-mono text-xs">
                <div className="flex gap-4">
                  <span>Total Debit: <strong>₹{totalDebits.toFixed(2)}</strong></span>
                  <span>Total Credit: <strong>₹{totalCredits.toFixed(2)}</strong></span>
                  <span>Difference: <strong>₹{Math.abs(totalDebits - totalCredits).toFixed(2)}</strong></span>
                </div>
                <div>
                  {isJournalBalanced ? (
                    <span className="flex items-center gap-1 text-indigo-700 font-bold">
                      <CheckCircle2 size={16} /> Balanced
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-600 font-bold">
                      <AlertTriangle size={16} /> Unbalanced
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowJournalModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isJournalBalanced}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-semibold transition"
                >
                  Post Journal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE ACCOUNT MODAL */}
      {showAccountModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add General Ledger Account</h2>
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Account Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1050"
                  value={newAccount.code}
                  onChange={(e) => setNewAccount({ ...newAccount, code: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ICICI Bank Operating Account"
                  value={newAccount.name}
                  onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Type</label>
                  <select
                    value={newAccount.type}
                    onChange={(e) => setNewAccount({ ...newAccount, type: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  >
                    <option value="ASSET">ASSET</option>
                    <option value="LIABILITY">LIABILITY</option>
                    <option value="EQUITY">EQUITY</option>
                    <option value="REVENUE">REVENUE</option>
                    <option value="EXPENSE">EXPENSE</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Classification</label>
                  <select
                    value={newAccount.classification}
                    onChange={(e) => setNewAccount({ ...newAccount, classification: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  >
                    <option value="CURRENT">CURRENT</option>
                    <option value="NON_CURRENT">NON_CURRENT</option>
                    <option value="OPERATING">OPERATING</option>
                    <option value="NON_OPERATING">NON_OPERATING</option>
                    <option value="DIRECT">DIRECT</option>
                    <option value="INDIRECT">INDIRECT</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowAccountModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOCK PERIOD MODAL */}
      {showLockModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Lock Accounting Period</h2>
            <form onSubmit={handleLockPeriod} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Accounting Period (YYYY-MM)</label>
                <input
                  type="month"
                  required
                  value={lockPeriodData.period}
                  onChange={(e) => setLockPeriodData({ ...lockPeriodData, period: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Reason / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Month-end audits complete"
                  value={lockPeriodData.reason}
                  onChange={(e) => setLockPeriodData({ ...lockPeriodData, reason: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowLockModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Lock Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

