import { useState, useEffect } from 'react';
import { recruitmentAPI } from '../../api';
import {
  UserPlus,
  Plus,
  RefreshCw,
  Briefcase,
  Star,
  CheckCircle,
  UserCheck,
} from 'lucide-react';
import Swal from 'sweetalert2';

export default function RecruitmentPage() {
  const [activeTab, setActiveTab] = useState('candidates'); // 'candidates' | 'requisitions'
  const [candidates, setCandidates] = useState([]);
  const [requisitions, setRequisitions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals
  const [showReqModal, setShowReqModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [showScorecardModal, setShowScorecardModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Forms
  const [newReq, setNewReq] = useState({
    title: '',
    department: 'Engineering',
    openings: 1,
    workplaceType: 'HYBRID',
    minSalary: 400000,
    maxSalary: 800000,
    jobDescription: '',
  });

  const [newCandidate, setNewCandidate] = useState({
    name: '',
    email: '',
    phone: '',
    requisitionId: '',
    currentCompany: '',
    experienceYears: 2,
    expectedSalary: 600000,
  });

  const [scorecardData, setScorecardData] = useState({
    round: 'Technical Interview',
    rating: 4,
    strengths: '',
    weaknesses: '',
    recommendation: 'STRONG_HIRE',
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
      if (activeTab === 'candidates') {
        const [cRes, rRes] = await Promise.all([
          recruitmentAPI.getCandidates(),
          recruitmentAPI.getRequisitions(),
        ]);
        const cRaw = unpack(cRes);
        const rRaw = unpack(rRes);
        setCandidates(Array.isArray(cRaw) ? cRaw : (cRaw?.candidates || []));
        setRequisitions(Array.isArray(rRaw) ? rRaw : (rRaw?.requisitions || []));
      } else if (activeTab === 'requisitions') {
        const res = await recruitmentAPI.getRequisitions();
        const rRaw = unpack(res);
        setRequisitions(Array.isArray(rRaw) ? rRaw : (rRaw?.requisitions || []));
      }
    } catch (err) {
      console.error('Failed to load recruitment data', err);
    } finally {
      setLoading(false);
    }
  };

  // Requisition submit
  const handleCreateReq = async (e) => {
    e.preventDefault();
    try {
      await recruitmentAPI.createRequisition({
        jobTitle: newReq.title,
        department: newReq.department,
        openingsCount: Number(newReq.openings) || 1,
        workplaceType: newReq.workplaceType,
        minSalaryBudget: Number(newReq.minSalary) || 0,
        maxSalaryBudget: Number(newReq.maxSalary) || 0,
        jobDescription: newReq.jobDescription,
      });
      Swal.fire('Success', 'Job requisition opened successfully', 'success');
      setShowReqModal(false);
      setNewReq({
        title: '',
        department: 'Engineering',
        openings: 1,
        workplaceType: 'HYBRID',
        minSalary: 400000,
        maxSalary: 800000,
        jobDescription: '',
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to create requisition', 'error');
    }
  };

  // Candidate submit
  const handleCreateCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidate.requisitionId) {
      Swal.fire('Requisition Required', 'Please create or select an active Job Requisition first.', 'warning');
      return;
    }
    try {
      await recruitmentAPI.createCandidate({
        jobRequisition: newCandidate.requisitionId,
        name: newCandidate.name,
        email: newCandidate.email,
        phone: newCandidate.phone,
        currentCompany: newCandidate.currentCompany || 'Not specified',
        expectedCtc: Number(newCandidate.expectedSalary) || 0,
      });
      Swal.fire('Success', 'Candidate profile added to pipeline', 'success');
      setShowCandidateModal(false);
      setNewCandidate({
        name: '',
        email: '',
        phone: '',
        requisitionId: '',
        currentCompany: '',
        experienceYears: 2,
        expectedSalary: 600000,
      });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to add candidate', 'error');
    }
  };

  // Change stage
  const handleStageChange = async (candidateId, newStage) => {
    try {
      await recruitmentAPI.updateStage(candidateId, { stage: newStage });
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to update candidate stage', 'error');
    }
  };

  // Scorecard submit
  const handleAddScorecard = async (e) => {
    e.preventDefault();
    try {
      await recruitmentAPI.addScorecard(selectedCandidate._id, {
        roundName: scorecardData.roundName || scorecardData.round || 'Technical Interview',
        rating: Number(scorecardData.rating),
        recommendation: scorecardData.recommendation,
        strengths: scorecardData.strengths,
        weaknesses: scorecardData.weaknesses,
        notes: scorecardData.notes || '',
      });
      Swal.fire('Scorecard Recorded', 'Interview scorecard submitted.', 'success');
      setShowScorecardModal(false);
      setSelectedCandidate(null);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.message || 'Failed to submit scorecard', 'error');
    }
  };

  // 1-Click Convert Candidate to Employee
  const handleConvertToEmployee = async (cand) => {
    const res = await Swal.fire({
      title: `Convert ${cand.name} to Active Employee?`,
      text: 'This will automatically provision a new User profile with role credentials and auto-fill HR onboarding records.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Hire & Create Account',
      confirmButtonColor: '#3452FF',
    });

    if (res.isConfirmed) {
      try {
        await recruitmentAPI.convertToEmployee(cand._id, {
          role: 'development',
          department: cand.jobRequisition?.department || cand.requisition?.department || 'Engineering',
          designation: cand.jobRequisition?.jobTitle || cand.requisition?.title || 'Software Engineer',
        });
        Swal.fire('Hired!', `${cand.name} is now an active employee with system access.`, 'success');
        loadData();
      } catch (err) {
        Swal.fire('Error', err.response?.data?.message || 'Failed to convert to employee', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Emerald Hero Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-br from-[#07090F] via-[#0F172A] to-[#3452FF] text-white p-6 rounded-2xl shadow-lg shadow-blue-950/20">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Recruitment &amp; ATS Pipeline
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-indigo-50 border border-white/25">
              TALENT ACQUISITION
            </span>
          </div>
          <p className="text-sm text-indigo-100/90 mt-1">
            Requisitions, stage-by-stage candidate pipeline, interview scorecard reviews, and 1-click employee conversion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              if (requisitions.length === 0) {
                recruitmentAPI.getRequisitions().then((res) => {
                  const rRaw = unpack(res);
                  setRequisitions(Array.isArray(rRaw) ? rRaw : (rRaw?.requisitions || []));
                });
              }
              setShowCandidateModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50 text-indigo-900 rounded-xl font-bold text-xs transition shadow-sm"
          >
            <UserPlus size={15} />
            Add Candidate
          </button>
          <button
            onClick={() => setShowReqModal(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white rounded-xl font-semibold text-xs transition"
          >
            <Briefcase size={15} />
            Open Requisition
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-2xl px-4 pt-2 shadow-xs">
        <button
          onClick={() => setActiveTab('candidates')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'candidates'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserPlus size={16} />
          Active Pipeline ({candidates.length})
        </button>

        <button
          onClick={() => setActiveTab('requisitions')}
          className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm border-b-2 transition whitespace-nowrap ${
            activeTab === 'requisitions'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Briefcase size={16} />
          Job Requisitions ({requisitions.length})
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200/80 shadow-sm p-6">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <RefreshCw size={24} className="animate-spin inline-block text-indigo-600 mb-2" />
            <p>Loading ATS pipeline...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Candidates Pipeline */}
            {activeTab === 'candidates' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Candidate</th>
                      <th className="py-3 px-4 font-semibold">Requisition / Role</th>
                      <th className="py-3 px-4 font-semibold">Stage</th>
                      <th className="py-3 px-4 font-semibold">Experience</th>
                      <th className="py-3 px-4 font-semibold text-center">Scorecard</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(Array.isArray(candidates) ? candidates : []).map((cand) => (
                      <tr key={cand._id} className="hover:bg-gray-50/50">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-gray-900">{cand.name}</div>
                          <div className="text-xs text-gray-400">{cand.email} • {cand.phone}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-700 font-medium">
                          {cand.jobRequisition?.jobTitle || cand.jobRequisition?.title || cand.requisition?.title || 'General Applicant'}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={cand.stage}
                            onChange={(e) => handleStageChange(cand._id, e.target.value)}
                            className="text-xs font-semibold rounded-full px-2.5 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 cursor-pointer outline-none"
                          >
                            <option value="APPLIED">Applied</option>
                            <option value="SCREENING">Screening</option>
                            <option value="INTERVIEW_SCHEDULED">Interview</option>
                            <option value="OFFERED">Offer Extended</option>
                            <option value="HIRED">Hired</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500">{cand.experienceYears || cand.jobRequisition?.minExperienceYears || 0} yrs exp</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => {
                              setSelectedCandidate(cand);
                              setShowScorecardModal(true);
                            }}
                            className="text-xs text-indigo-700 hover:text-indigo-900 font-medium inline-flex items-center gap-1"
                          >
                            <Star size={12} className="text-amber-500 fill-amber-500" />
                            {cand.scorecards?.length || 0} reviews
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {cand.stage !== 'HIRED' ? (
                            <button
                              onClick={() => handleConvertToEmployee(cand)}
                              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded shadow-xs inline-flex items-center gap-1"
                            >
                              <UserCheck size={12} /> Convert to Employee
                            </button>
                          ) : (
                            <span className="text-xs text-indigo-600 font-semibold inline-flex items-center gap-1">
                              <CheckCircle size={14} /> Active Staff
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {candidates.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400">
                          No candidates currently in the pipeline.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 2: Requisitions */}
            {activeTab === 'requisitions' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(Array.isArray(requisitions) ? requisitions : []).map((req) => (
                  <div key={req._id} className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-mono text-xs text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 font-semibold">
                          {req.requisitionId || req.reqNumber || 'REQ'}
                        </span>
                        <h3 className="font-bold text-gray-900 text-base">{req.jobTitle || req.title}</h3>
                        <p className="text-xs text-gray-500">{req.department} • {req.workplaceType}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                        {req.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-xs text-gray-600 font-mono bg-gray-50 p-2.5 rounded-lg">
                      <span>Openings: <strong>{req.openingsCount ?? req.openings ?? 1}</strong></span>
                      <span>
                        Salary: <strong>₹{(((req.minSalaryBudget ?? req.minSalary) || 0) / 100000).toFixed(1)}L - ₹{(((req.maxSalaryBudget ?? req.maxSalary) || 0) / 100000).toFixed(1)}L</strong>
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2">{req.jobDescription || 'No job description provided.'}</p>
                  </div>
                ))}
                {requisitions.length === 0 && (
                  <div className="col-span-3 text-center py-8 text-gray-400">
                    No open requisitions.
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* REQUISITION MODAL */}
      {showReqModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Create Job Requisition</h2>
            <form onSubmit={handleCreateReq} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Full-Stack Engineer"
                  value={newReq.title}
                  onChange={(e) => setNewReq({ ...newReq, title: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Department</label>
                  <select
                    value={newReq.department}
                    onChange={(e) => setNewReq({ ...newReq, department: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Design">Design</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Workplace</label>
                  <select
                    value={newReq.workplaceType}
                    onChange={(e) => setNewReq({ ...newReq, workplaceType: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                  >
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="ONSITE">Onsite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Min Salary (₹)</label>
                  <input
                    type="number"
                    value={newReq.minSalary}
                    onChange={(e) => setNewReq({ ...newReq, minSalary: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Max Salary (₹)</label>
                  <input
                    type="number"
                    value={newReq.maxSalary}
                    onChange={(e) => setNewReq({ ...newReq, maxSalary: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowReqModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Post Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANDIDATE MODAL */}
      {showCandidateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Candidate to Pipeline</h2>
            <form onSubmit={handleCreateCandidate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Candidate Name"
                  value={newCandidate.name}
                  onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newCandidate.email}
                    onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={newCandidate.phone}
                    onChange={(e) => setNewCandidate({ ...newCandidate, phone: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Target Requisition</label>
                <select
                  value={newCandidate.requisitionId}
                  onChange={(e) => setNewCandidate({ ...newCandidate, requisitionId: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                >
                  <option value="">-- Select Target Requisition --</option>
                  {requisitions.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.jobTitle || r.title} ({r.requisitionId || r.reqNumber || 'REQ'})
                    </option>
                  ))}
                </select>
                {requisitions.length === 0 && (
                  <p className="text-xs text-rose-500 mt-1">
                    No open requisitions found. Please click 'Open Requisition' first.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    value={newCandidate.experienceYears}
                    onChange={(e) => setNewCandidate({ ...newCandidate, experienceYears: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Expected Salary (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newCandidate.expectedSalary}
                    onChange={(e) => setNewCandidate({ ...newCandidate, expectedSalary: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowCandidateModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Add Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCORECARD MODAL */}
      {showScorecardModal && selectedCandidate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Interview Scorecard</h2>
            <p className="text-xs text-gray-500 mb-4">Evaluating {selectedCandidate.name}</p>
            <form onSubmit={handleAddScorecard} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Interview Round</label>
                <input
                  type="text"
                  required
                  value={scorecardData.round}
                  onChange={(e) => setScorecardData({ ...scorecardData, round: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Overall Rating (1 - 5)</label>
                <select
                  value={scorecardData.rating}
                  onChange={(e) => setScorecardData({ ...scorecardData, rating: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm bg-white"
                >
                  <option value="5">5 - Exceptional</option>
                  <option value="4">4 - Strong Hire</option>
                  <option value="3">3 - Meets Requirements</option>
                  <option value="2">2 - Needs Improvement</option>
                  <option value="1">1 - Does Not Meet Bar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Key Strengths</label>
                <textarea
                  rows="2"
                  value={scorecardData.strengths}
                  onChange={(e) => setScorecardData({ ...scorecardData, strengths: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg p-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowScorecardModal(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition"
                >
                  Save Scorecard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

