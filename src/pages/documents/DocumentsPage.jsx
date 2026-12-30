import { useState, useEffect } from 'react';
import { documentsAPI, clientsAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import {
  Plus,
  RefreshCw,
  History,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function DocumentsPage() {
  const { user } = useAuth();
  const isClient = user?.role === 'client';
  const [documents, setDocuments] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showVersionModal, setShowVersionModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Forms
  const [newDoc, setNewDoc] = useState({
    title: '',
    category: 'CONTRACT',
    linkedClient: '',
    tags: '',
    description: '',
    initialVersionNotes: 'Initial document upload',
  });

  const [versionData, setVersionData] = useState({
    versionNumber: 'v2.0',
    changeNotes: '',
    fileUrl: '',
  });

  useEffect(() => {
    loadData();
  }, [selectedCategory]);

  const unpack = (res) => {
    const raw = res?.data?.data !== undefined ? res.data.data : (res?.data || res);
    return raw;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const dRes = await documentsAPI.getAll(selectedCategory ? { category: selectedCategory } : {});
      const dRaw = unpack(dRes);
      setDocuments(Array.isArray(dRaw) ? dRaw : (dRaw?.documents || []));

      if (!isClient) {
        try {
          const cRes = await clientsAPI.getAll();
          const cRaw = unpack(cRes);
          setClients(Array.isArray(cRaw) ? cRaw : (cRaw?.clients || []));
        } catch (e) {
          // ignore clients fetch error for non-admin
        }
      }
    } catch (err) {
      console.error('Failed to load documents', err);
    } finally {
      setLoading(false);
    }
  };

  // Create Document
  const handleCreateDoc = async (e) => {
    e.preventDefault();
    try {
      await documentsAPI.create({
        ...newDoc,
        tags: newDoc.tags.split(',').map((t) => t.trim()).filter(Boolean),
        linkedClient: newDoc.linkedClient || undefined,
      });
      Swal.fire('Success', 'Document catalogued with initial version', 'success');
      setShowCreateModal(false);
      setNewDoc({
        title: '',
        category: 'CONTRACT',
        linkedClient: '',
        tags: '',
        description: '',
        initialVersionNotes: 'Initial document upload',
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to catalog document', 'error');
    }
  };

  // Upload New Version
  const handleAddVersion = async (e) => {
    e.preventDefault();
    try {
      await documentsAPI.addVersion(selectedDoc._id, versionData);
      Swal.fire('Success', `New version ${versionData.versionNumber} registered.`, 'success');
      setShowVersionModal(false);
      setSelectedDoc(null);
      setVersionData({ versionNumber: 'v2.0', changeNotes: '', fileUrl: '' });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add version', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Document Management & Taxonomy</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Centralized document taxonomy, multi-versioning history tracking, and client-scoped permission gating.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-gray-200 rounded-lg p-2 text-sm bg-white"
          >
            <option value="">All Categories</option>
            <option value="CONTRACT">Contracts & SOWs</option>
            <option value="PROPOSAL">Proposals</option>
            <option value="INVOICE_BACKUP">Invoice Backups</option>
            <option value="HR_POLICY">HR & Compliance</option>
            <option value="TECHNICAL_SPEC">Technical Specs</option>
          </select>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition shadow-sm"
          >
            <Plus size={16} />
            Upload Document
          </button>
        </div>
      </div>

      {/* Documents Grid / Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading document repository...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="py-3 px-4 font-semibold">Doc #</th>
                  <th className="py-3 px-4 font-semibold">Title</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Current Version</th>
                  <th className="py-3 px-4 font-semibold">Linked Client</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(Array.isArray(documents) ? documents : []).map((doc) => (
                  <tr key={doc._id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-mono font-medium text-indigo-600">{doc.docNumber}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">{doc.title}</div>
                      {doc.tags?.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {doc.tags.map((t, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 rounded text-[10px] bg-gray-100 text-gray-600 font-mono">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700">
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-bold text-gray-800">
                      v{doc.currentVersion || doc.versions?.length || 1} ({doc.versions?.length || 1} versions)
                    </td>
                    <td className="py-3 px-4 text-xs text-gray-600">
                      {doc.linkedClient?.name || 'Internal / All'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setSelectedDoc(doc);
                          setShowVersionModal(true);
                        }}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded inline-flex items-center gap-1"
                      >
                        <History size={12} /> New Version
                      </button>
                    </td>
                  </tr>
                ))}
                {documents.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-400">
                      No documents catalogued in this category.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE DOC MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Catalog New Document</h2>
            <form onSubmit={handleCreateDoc} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Services Agreement 2026"
                  value={newDoc.title}
                  onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={newDoc.category}
                    onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="CONTRACT">Contract / SOW</option>
                    <option value="PROPOSAL">Proposal</option>
                    <option value="INVOICE_BACKUP">Invoice Backup</option>
                    <option value="HR_POLICY">HR Policy</option>
                    <option value="TECHNICAL_SPEC">Technical Spec</option>
                    <option value="COMPLIANCE">Compliance / Legal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Client Scope</label>
                  <select
                    value={newDoc.linkedClient}
                    onChange={(e) => setNewDoc({ ...newDoc, linkedClient: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="">Internal Only</option>
                    {clients.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="legal, confidential, engineering"
                  value={newDoc.tags}
                  onChange={(e) => setNewDoc({ ...newDoc, tags: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VERSION MODAL */}
      {showVersionModal && selectedDoc && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Upload New Version</h2>
            <p className="text-xs text-gray-500 mb-4">{selectedDoc.title}</p>
            <form onSubmit={handleAddVersion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Version Label</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. v2.0 or v1.1"
                  value={versionData.versionNumber}
                  onChange={(e) => setVersionData({ ...versionData, versionNumber: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Change Summary</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Describe amendments, edits, or additions in this revision"
                  value={versionData.changeNotes}
                  onChange={(e) => setVersionData({ ...versionData, changeNotes: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowVersionModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Version
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

