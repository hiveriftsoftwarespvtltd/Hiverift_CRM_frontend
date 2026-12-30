import React, { useState } from 'react';
import { X, Calculator, Calendar, Clock, CheckCircle2, AlertTriangle, XCircle, Users, Award, ShieldAlert, ArrowRight, Sparkles, Building2, Layers } from 'lucide-react';
import { capacityAPI } from '../../../api';
import Swal from 'sweetalert2';

export default function CheckProjectCapacityModal({ isOpen, onClose, onProjectScheduled }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // Form Fields
  const [projectName, setProjectName] = useState('');
  const [client, setClient] = useState('');
  const [department, setDepartment] = useState('development');
  const [skillsInput, setSkillsInput] = useState('React, Node.js');
  const [estimatedHours, setEstimatedHours] = useState(80);
  const [proposedStartDate, setProposedStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [priority, setPriority] = useState('HIGH');
  const [complexity, setComplexity] = useState('Medium');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) {
      Swal.fire('Missing Field', 'Please provide project name', 'warning');
      return;
    }
    if (!estimatedHours || estimatedHours <= 0) {
      Swal.fire('Missing Field', 'Estimated hours must be greater than zero', 'warning');
      return;
    }
    if (new Date(expectedDeliveryDate) <= new Date(proposedStartDate)) {
      Swal.fire('Invalid Date Range', 'Expected delivery date must be after proposed start date', 'warning');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const skillsArray = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        projectName: projectName.trim(),
        client: client.trim() || undefined,
        department,
        requiredSkills: skillsArray,
        estimatedHours: Number(estimatedHours),
        proposedStartDate,
        expectedDeliveryDate,
        priority,
        complexity,
      };

      const res = await capacityAPI.checkProjectCapacity(payload);
      setResult(res.data?.data);
    } catch (err) {
      console.error(err);
      Swal.fire('Evaluation Failed', err.response?.data?.message || 'Failed to evaluate project capacity', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendationBadge = (rec) => {
    switch (rec) {
      case 'CAPACITY_AVAILABLE':
        return {
          label: 'Capacity Available',
          desc: 'Existing team has full bandwidth to deliver this project without strain.',
          color: 'bg-indigo-50 text-indigo-800 border-indigo-300',
          icon: CheckCircle2,
          iconColor: 'text-indigo-600',
        };
      case 'LIMITED_CAPACITY':
        return {
          label: 'Limited Capacity',
          desc: 'Tight bandwidth. Feasible with partial phased allocation or strict sprint priorities.',
          color: 'bg-amber-50 text-amber-800 border-amber-300',
          icon: AlertTriangle,
          iconColor: 'text-amber-600',
        };
      case 'DEADLINE_AT_RISK':
        return {
          label: 'Deadline at Risk',
          desc: 'Delivery target date cannot be met with current team velocity.',
          color: 'bg-orange-50 text-orange-800 border-orange-300',
          icon: Clock,
          iconColor: 'text-orange-600',
        };
      case 'CAPACITY_FULL':
        return {
          label: 'Capacity Full',
          desc: 'Current workload commitments leave insufficient hours to take on this project.',
          color: 'bg-rose-50 text-rose-800 border-rose-300',
          icon: XCircle,
          iconColor: 'text-rose-600',
        };
      case 'HIRING_RECOMMENDED':
        return {
          label: 'Hiring Recommended',
          desc: 'Skill gaps or substantial hourly deficit. Recruitment or contractor onboarding needed.',
          color: 'bg-purple-50 text-purple-800 border-purple-300',
          icon: Users,
          iconColor: 'text-purple-600',
        };
      default:
        return {
          label: rec,
          desc: '',
          color: 'bg-gray-100 text-gray-800 border-gray-300',
          icon: AlertTriangle,
          iconColor: 'text-gray-600',
        };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div
          className="text-white px-6 py-4 flex items-center justify-between shrink-0"
          style={{
            background: 'linear-gradient(135deg, #07090F 0%, #0F172A 54%, #1D35C7 86%, #3452FF 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 text-blue-300 rounded-xl border border-blue-400/25">
              <Calculator size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                New Project Acceptance Calculator
                <span className="text-[10px] bg-blue-500/30 text-blue-200 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider font-semibold">
                  AI Capacity Engine
                </span>
              </h2>
              <p className="text-xs text-indigo-100/80">
                Evaluate team bandwidth, earliest start date, delivery feasibility & hiring needs
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-indigo-100 hover:text-white p-1.5 rounded-lg hover:bg-indigo-900/60 transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Proposed Project Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Acme Health Mobile App & Portal"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Client / Company Name
                </label>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="e.g. Acme Healthcare Inc."
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="development">Development</option>
                  <option value="design">Design & Frontend</option>
                  <option value="backend">Backend & Architecture</option>
                  <option value="digital_marketing">SEO & Digital Marketing</option>
                  <option value="sales">Sales & Business Dev</option>
                  <option value="hr">HR & Administration</option>
                  <option value="support">Customer Support</option>
                  <option value="product">Product & QA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Estimated Effort (Hours) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Priority Level
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                  <option value="CRITICAL">Critical Delivery</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Complexity
                </label>
                <select
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="Low">Low (Standard)</option>
                  <option value="Medium">Medium (Custom Workflows)</option>
                  <option value="High">High (Multi-System Architecture)</option>
                  <option value="Extreme">Extreme (High R&D Risk)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Proposed Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={proposedStartDate}
                  onChange={(e) => setProposedStartDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Expected Delivery Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={expectedDeliveryDate}
                  onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Required Skills (Comma separated)
                </label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="e.g. React, Node.js, AWS, SEO"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Calculating Team Capacity...</span>
                  </>
                ) : (
                  <>
                    <Calculator size={15} />
                    <span>Run Capacity Feasibility Check</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Results Display */}
          {result && (() => {
            const badge = getRecommendationBadge(result.recommendation);
            const IconComp = badge.icon;

            return (
              <div className="space-y-5 pt-4 border-t border-gray-200 animate-in fade-in duration-300">
                {/* Recommendation Banner */}
                <div className={`p-4 rounded-2xl border ${badge.color} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <IconComp size={22} className={badge.iconColor} />
                      <span className="text-sm font-extrabold uppercase tracking-wide">
                        {badge.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/80 border border-current shadow-2xs">
                      {result.isDeliveryAchievable ? 'Target Feasible' : 'Deadline at Risk'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold leading-relaxed">
                    {result.summary}
                  </p>
                </div>

                {/* KPI Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Required Effort</span>
                    <span className="text-lg font-black text-slate-900">{result.requiredHours}h</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">{result.businessDaysInWindow} working days</span>
                  </div>

                  <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200">
                    <span className="text-[10px] uppercase font-bold text-indigo-800 block">Available Safe Capacity</span>
                    <span className="text-lg font-black text-indigo-900">{result.totalQualifiedAvailableHours}h</span>
                    <span className="text-[10px] text-indigo-700 block mt-0.5">85% threshold buffer</span>
                  </div>

                  <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200">
                    <span className="text-[10px] uppercase font-bold text-indigo-800 block">Earliest Feasible Start</span>
                    <span className="text-sm font-extrabold text-indigo-950 mt-1 block">
                      {new Date(result.earliestFeasibleStartDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <div className="bg-purple-50 p-3 rounded-xl border border-purple-200">
                    <span className="text-[10px] uppercase font-bold text-purple-800 block">Realistic Delivery Date</span>
                    <span className="text-sm font-extrabold text-purple-950 mt-1 block">
                      {new Date(result.estimatedCompletionDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                {/* Candidate Team Members & Workload Roster */}
                {result.candidateEmployees?.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Users size={14} className="text-indigo-600" />
                      Candidate Employees & Availability in Target Window ({result.candidateEmployees.length})
                    </h4>
                    <div className="overflow-x-auto border border-gray-200 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-gray-200 font-bold text-slate-600 uppercase text-[10px]">
                          <tr>
                            <th className="p-2.5">Employee</th>
                            <th className="p-2.5">Net Hours</th>
                            <th className="p-2.5">Current Workload</th>
                            <th className="p-2.5">Available Hours</th>
                            <th className="p-2.5">Window Utilization</th>
                            <th className="p-2.5">Skills Match</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {result.candidateEmployees.map((cand) => (
                            <tr key={cand._id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="p-2.5 font-bold text-slate-900">
                                <div>{cand.name}</div>
                                <div className="text-[10px] text-slate-500 font-normal">{cand.designation}</div>
                              </td>
                              <td className="p-2.5 font-mono">{cand.netWorkingHours}h</td>
                              <td className="p-2.5 font-mono text-amber-700 font-semibold">{cand.existingCommitmentHours}h</td>
                              <td className="p-2.5 font-mono text-indigo-700 font-bold">{cand.freeAvailableHours}h</td>
                              <td className="p-2.5">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  cand.utilizationInWindow > 85 ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800'
                                }`}>
                                  {cand.utilizationInWindow}%
                                </span>
                              </td>
                              <td className="p-2.5">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                                  {cand.skillMatchPercent}% Match
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Impacted Projects Check */}
                {result.impactedProjects?.length > 0 && (
                  <div className="bg-amber-50/80 p-3.5 rounded-xl border border-amber-200 space-y-1.5">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <ShieldAlert size={14} className="text-amber-700" />
                      Concurrent Ongoing Projects in Window ({result.impactedProjects.length})
                    </span>
                    <p className="text-[11px] text-amber-800">
                      Candidate specialists are already assigned to: {result.impactedProjects.map((p) => `"${p.name}" (Due: ${new Date(p.deadline).toLocaleDateString()})`).join(', ')}.
                    </p>
                  </div>
                )}

                {/* Action Suggestions */}
                {result.suggestions?.length > 0 && (
                  <div
                    className="text-white p-4 rounded-xl space-y-2 border border-indigo-800/50"
                    style={{
                      background: 'linear-gradient(135deg, #07090F 0%, #1D35C7 90%)',
                    }}
                  >
                    <span className="text-xs font-bold flex items-center gap-1.5 text-blue-300 uppercase tracking-wide">
                      <Sparkles size={14} /> Actionable Recommendations
                    </span>
                    <ul className="text-xs text-indigo-50 space-y-1 list-disc pl-4">
                      {result.suggestions.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-white hover:bg-gray-100 text-slate-700 font-bold text-xs rounded-xl border border-gray-300 transition-colors cursor-pointer"
          >
            Close Calculator
          </button>
        </div>
      </div>
    </div>
  );
}
