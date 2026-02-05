'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFindingsStore, FindingStatus } from '@/lib/store/findings-store';
import { RiskCategory } from '@/lib/models/types';
import { ArrowLeft, Trash2, Edit2, CheckCircle, Clock, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

export default function FindingsTrackerPage() {
  const { findings, updateFindingStatus, removeFinding, updateFinding, getThreatModelNames } = useFindingsStore();
  const [filterStatus, setFilterStatus] = useState<FindingStatus | 'All'>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterThreatModel, setFilterThreatModel] = useState<string>('All');
  const [expandedModels, setExpandedModels] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ assignedTo: string; dueDate: string }>({
    assignedTo: '',
    dueDate: '',
  });

  const threatModelNames = getThreatModelNames();
  const categories = Array.from(new Set(findings.map((f) => f.threat.category)));
  const statuses: FindingStatus[] = ['Open', 'In Progress', 'Resolved'];

  const filteredFindings = findings.filter((f) => {
    const statusMatch = filterStatus === 'All' || f.status === filterStatus;
    const categoryMatch = filterCategory === 'All' || f.threat.category === filterCategory;
    const threatModelMatch = filterThreatModel === 'All' || f.threatModelName === filterThreatModel;
    return statusMatch && categoryMatch && threatModelMatch;
  });

  // Group findings by threat model
  const groupedByModel = new Map<string, typeof filteredFindings>();
  filteredFindings.forEach((f) => {
    if (!groupedByModel.has(f.threatModelName)) {
      groupedByModel.set(f.threatModelName, []);
    }
    groupedByModel.get(f.threatModelName)!.push(f);
  });

  const handleStatusChange = (id: string, status: FindingStatus) => {
    updateFindingStatus(id, status);
    toast.success(`Status updated to ${status}`);
  };

  const handleDeleteFinding = (id: string) => {
    removeFinding(id);
    toast.success('Finding removed');
  };

  const handleEditClick = (id: string, assignedTo?: string, dueDate?: string) => {
    setEditingId(id);
    setEditData({
      assignedTo: assignedTo || '',
      dueDate: dueDate || '',
    });
  };

  const handleSaveEdit = (id: string) => {
    updateFinding(id, {
      assignedTo: editData.assignedTo,
      dueDate: editData.dueDate,
    });
    setEditingId(null);
    toast.success('Finding updated');
  };

  const toggleModel = (modelName: string) => {
    const newExpanded = new Set(expandedModels);
    if (newExpanded.has(modelName)) {
      newExpanded.delete(modelName);
    } else {
      newExpanded.add(modelName);
    }
    setExpandedModels(newExpanded);
  };

  const getRiskColor = (riskCategory?: RiskCategory) => {
    switch (riskCategory) {
      case 'Critical':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'High':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskBadge = (riskCategory?: RiskCategory) => {
    if (!riskCategory) return '0';
    switch (riskCategory) {
      case 'Critical':
        return 'Critical';
      case 'High':
        return 'High';
      case 'Medium':
        return 'Medium';
      case 'Low':
        return 'Low';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status: FindingStatus) => {
    switch (status) {
      case 'Open':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Resolved':
        return 'bg-green-100 text-green-800 border-green-300';
    }
  };

  const getStatusIcon = (status: FindingStatus) => {
    switch (status) {
      case 'Open':
        return <AlertCircle className="h-4 w-4" />;
      case 'In Progress':
        return <Clock className="h-4 w-4" />;
      case 'Resolved':
        return <CheckCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-white">Findings Tracker</h1>
            <Link
              href="/"
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Threat Model
            </Link>
          </div>
          <p className="text-slate-300 mt-2">Track and manage security findings across status stages</p>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {findings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-4">No findings tracked yet</p>
            <p className="text-gray-400 mb-6">Generate a threat model first to start tracking findings</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Go to Threat Model Generator
            </Link>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Threat Model</label>
                  <select
                    value={filterThreatModel}
                    onChange={(e) => setFilterThreatModel(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="All">All Models</option>
                    {threatModelNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as FindingStatus | 'All')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <div className="text-sm text-gray-600">
                    <span className="font-semibold text-gray-900">{filteredFindings.length}</span> findings found
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <p className="text-red-700 font-semibold">
                  {findings.filter((f) => f.status === 'Open').length}
                </p>
                <p className="text-red-600 text-sm">Open</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-blue-700 font-semibold">
                  {findings.filter((f) => f.status === 'In Progress').length}
                </p>
                <p className="text-blue-600 text-sm">In Progress</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <p className="text-green-700 font-semibold">
                  {findings.filter((f) => f.status === 'Resolved').length}
                </p>
                <p className="text-green-600 text-sm">Resolved</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <p className="text-purple-700 font-semibold">{findings.length}</p>
                <p className="text-purple-600 text-sm">Total</p>
              </div>
            </div>

            {/* Findings Grouped by Threat Model */}
            <div className="space-y-6">
              {filteredFindings.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <AlertCircle className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                  <p className="text-gray-500 text-lg">No findings match the selected filters</p>
                </div>
              ) : (
                Array.from(groupedByModel.entries()).map(([modelName, modelFindings]) => (
                  <div key={modelName} className="bg-white rounded-lg shadow-md overflow-hidden">
                    {/* Model Header */}
                    <div
                      onClick={() => toggleModel(modelName)}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 cursor-pointer hover:from-blue-700 hover:to-blue-800 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        {expandedModels.has(modelName) ? (
                          <ChevronUp className="h-5 w-5 text-white" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-white" />
                        )}
                        <h3 className="text-lg font-semibold text-white">{modelName}</h3>
                      </div>
                      <div className="flex items-center gap-4 text-white">
                        <span className="text-sm">
                          {modelFindings.filter((f) => f.status === 'Open').length} Open
                        </span>
                        <span className="text-sm">
                          {modelFindings.filter((f) => f.status === 'In Progress').length} In Progress
                        </span>
                        <span className="text-sm">
                          {modelFindings.filter((f) => f.status === 'Resolved').length} Resolved
                        </span>
                      </div>
                    </div>

                    {/* Model Content */}
                    {expandedModels.has(modelName) && (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-100 border-b border-gray-200">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Finding</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Category</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Risk</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Recommendation</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Assigned To</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Due Date</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {modelFindings.map((finding) => (
                              <tr key={finding.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                  <div>
                                    <p className="font-semibold text-gray-900">{finding.threat.title}</p>
                                    <p className="text-sm text-gray-600 mt-1">{finding.threat.description}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                    {finding.threat.category}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <select
                                    value={finding.status}
                                    onChange={(e) => handleStatusChange(finding.id, e.target.value as FindingStatus)}
                                    className={`flex items-center gap-2 px-3 py-1 rounded-lg border font-medium text-sm cursor-pointer ${getStatusColor(finding.status)}`}
                                  >
                                    {statuses.map((status) => (
                                      <option key={status} value={status}>
                                        {status}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-3 py-1 rounded-lg text-sm font-semibold border ${getRiskColor(finding.riskCategory)}`}>
                                    {getRiskBadge(finding.riskCategory)}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <p className="text-gray-700 text-sm max-w-xs line-clamp-2">{finding.recommendation || '-'}</p>
                                </td>
                                <td className="px-6 py-4">
                                  {editingId === finding.id ? (
                                    <input
                                      type="text"
                                      value={editData.assignedTo}
                                      onChange={(e) => setEditData({ ...editData, assignedTo: e.target.value })}
                                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                      placeholder="Enter name"
                                    />
                                  ) : (
                                    <p className="text-gray-700">{finding.assignedTo || '-'}</p>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  {editingId === finding.id ? (
                                    <input
                                      type="date"
                                      value={editData.dueDate}
                                      onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                    />
                                  ) : (
                                    <p className="text-gray-700">{finding.dueDate || '-'}</p>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-2">
                                    {editingId === finding.id ? (
                                      <>
                                        <button
                                          onClick={() => handleSaveEdit(finding.id)}
                                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium"
                                        >
                                          Save
                                        </button>
                                        <button
                                          onClick={() => setEditingId(null)}
                                          className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded text-sm font-medium"
                                        >
                                          Cancel
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button
                                          onClick={() => handleEditClick(finding.id, finding.assignedTo, finding.dueDate)}
                                          className="text-blue-600 hover:text-blue-900 p-1"
                                    title="Edit"
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteFinding(finding.id)}
                                    className="text-red-600 hover:text-red-900 p-1"
                                    title="Delete"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Additional Info */}
            <div className="mt-8 bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Finding Status Guide</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex gap-3">
                  <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900">Open</p>
                    <p className="text-sm text-gray-600">New findings that require investigation and remediation</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock className="h-6 w-6 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900">In Progress</p>
                    <p className="text-sm text-gray-600">Findings that are currently being remediated</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900">Resolved</p>
                    <p className="text-sm text-gray-600">Findings that have been successfully remediated</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
