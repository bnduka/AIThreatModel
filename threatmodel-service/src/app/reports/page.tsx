'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useThreatModelsStore, ModelStatus } from '@/lib/store/threat-models-store';
import { useFindingsStore } from '@/lib/store/findings-store';
import {
  ArrowLeft,
  Download,
  Eye,
  Trash2,
  Calendar,
  FileText,
  Filter,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const { threatModels, removeThreatModel, getSystemTypes, getCreators } = useThreatModelsStore();
  const { getFindingsByThreatModel } = useFindingsStore();

  // Filter states
  const [filterStatus, setFilterStatus] = useState<ModelStatus | 'All'>('All');
  const [filterSystemType, setFilterSystemType] = useState<string>('All');
  const [filterCreator, setFilterCreator] = useState<string>('All');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [expandedDetails, setExpandedDetails] = useState<Set<string>>(new Set());

  const systemTypes = getSystemTypes();
  const creators = getCreators();

  // Filter threat models
  const filteredModels = useMemo(() => {
    return threatModels.filter((model) => {
      const statusMatch = filterStatus === 'All' || model.status === filterStatus;
      const systemTypeMatch =
        filterSystemType === 'All' || model.systemType === filterSystemType;
      const creatorMatch = filterCreator === 'All' || model.createdBy === filterCreator;

      const createdDate = new Date(model.createdAt);
      let dateMatch = true;
      if (filterStartDate) {
        dateMatch = dateMatch && createdDate >= new Date(filterStartDate);
      }
      if (filterEndDate) {
        const endDate = new Date(filterEndDate);
        endDate.setHours(23, 59, 59, 999);
        dateMatch = dateMatch && createdDate <= endDate;
      }

      return statusMatch && systemTypeMatch && creatorMatch && dateMatch;
    });
  }, [
    threatModels,
    filterStatus,
    filterSystemType,
    filterCreator,
    filterStartDate,
    filterEndDate,
  ]);

  const handleDeleteModel = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      removeThreatModel(id);
      toast.success('Threat model deleted');
    }
  };

  const handleExportPDF = (modelId: string, modelName: string) => {
    const model = threatModels.find((m) => m.id === modelId);
    if (!model) return;

    const findings = getFindingsByThreatModel(modelId);

    // Create a simple PDF-like text export
    let content = '';
    content += `THREAT MODEL REPORT\n`;
    content += `${'='.repeat(60)}\n\n`;
    content += `Title: ${model.name}\n`;
    content += `Date Generated: ${new Date(model.createdAt).toLocaleDateString()}\n`;
    content += `Status: ${model.status}\n`;
    content += `Creator: ${model.createdBy || 'System'}\n`;
    content += `System Type: ${model.systemType || 'N/A'}\n\n`;

    content += `BUSINESS CASE\n`;
    content += `${'-'.repeat(60)}\n`;
    content += `${model.businessCase}\n\n`;

    content += `THREATS IDENTIFIED\n`;
    content += `${'-'.repeat(60)}\n`;
    content += `Total: ${model.threats.length}\n\n`;

    model.threats.forEach((threat, idx) => {
      content += `${idx + 1}. ${threat.title}\n`;
      content += `   Category: ${threat.category}\n`;
      content += `   Risk Score: ${threat.riskScore}/10\n`;
      content += `   Impact: ${threat.impact} | Likelihood: ${threat.likelihood}\n`;
      content += `   Description: ${threat.description}\n`;
      content += `   Mitigation: ${threat.mitigation}\n\n`;
    });

    if (findings.length > 0) {
      content += `FINDINGS & STATUS\n`;
      content += `${'-'.repeat(60)}\n`;
      findings.forEach((finding) => {
        content += `- ${finding.threat.title}\n`;
        content += `  Status: ${finding.status} | Assigned: ${finding.assignedTo || 'Unassigned'}\n`;
        content += `  Due Date: ${finding.dueDate || 'Not set'}\n\n`;
      });
    }

    // Create download link
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', `${modelName}-report.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast.success('Report exported as text');
  };

  const handleExportExcel = (modelId: string, modelName: string) => {
    const model = threatModels.find((m) => m.id === modelId);
    if (!model) return;

    const findings = getFindingsByThreatModel(modelId);

    // Create CSV content
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Threat Model Report\n';
    csvContent += `Title,${model.name}\n`;
    csvContent += `Date,${new Date(model.createdAt).toLocaleDateString()}\n`;
    csvContent += `Status,${model.status}\n`;
    csvContent += `Creator,${model.createdBy || 'System'}\n`;
    csvContent += `System Type,${model.systemType || 'N/A'}\n\n`;

    csvContent += 'THREATS\n';
    csvContent += 'Title,Category,Risk Score,Impact,Likelihood,Description,Mitigation\n';
    model.threats.forEach((threat) => {
      const row = [
        `"${threat.title}"`,
        threat.category,
        threat.riskScore,
        threat.impact,
        threat.likelihood,
        `"${threat.description}"`,
        `"${threat.mitigation}"`,
      ].join(',');
      csvContent += row + '\n';
    });

    if (findings.length > 0) {
      csvContent += '\n\nFINDINGS\n';
      csvContent += 'Threat Title,Status,Assigned To,Due Date,Notes\n';
      findings.forEach((finding) => {
        const row = [
          `"${finding.threat.title}"`,
          finding.status,
          finding.assignedTo || 'Unassigned',
          finding.dueDate || 'Not set',
          finding.notes || '',
        ].join(',');
        csvContent += row + '\n';
      });
    }

    const element = document.createElement('a');
    element.setAttribute('href', encodeURI(csvContent));
    element.setAttribute('download', `${modelName}-report.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast.success('Report exported as Excel');
  };

  const toggleDetails = (modelId: string) => {
    const newExpanded = new Set(expandedDetails);
    if (newExpanded.has(modelId)) {
      newExpanded.delete(modelId);
    } else {
      newExpanded.add(modelId);
    }
    setExpandedDetails(newExpanded);
  };

  const getStatusColor = (status: ModelStatus) => {
    switch (status) {
      case 'Draft':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Complete':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'Archived':
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-purple-500" />
              <h1 className="text-3xl font-bold text-white">Reports Management</h1>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              Back to Threat Model
            </Link>
          </div>
          <p className="text-slate-300 mt-2">View, manage, and export threat model reports</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {threatModels.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-4">No threat models generated yet</p>
            <p className="text-gray-400 mb-6">Generate a threat model to start creating reports</p>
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
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-5 w-5 text-gray-700" />
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as ModelStatus | 'All')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="All">All Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Complete">Complete</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                {systemTypes.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">System Type</label>
                    <select
                      value={filterSystemType}
                      onChange={(e) => setFilterSystemType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="All">All Types</option>
                      {systemTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {creators.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Creator</label>
                    <select
                      value={filterCreator}
                      onChange={(e) => setFilterCreator(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="All">All Creators</option>
                      {creators.map((creator) => (
                        <option key={creator} value={creator}>
                          {creator}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredModels.length}</span> of{' '}
                <span className="font-semibold text-gray-900">{threatModels.length}</span> models
              </div>
            </div>

            {/* Threat Models List */}
            <div className="space-y-4">
              {filteredModels.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                  <p className="text-gray-500">No threat models match your filters</p>
                </div>
              ) : (
                filteredModels.map((model) => {
                  const findings = getFindingsByThreatModel(model.id);
                  const isExpanded = expandedDetails.has(model.id);

                  return (
                    <div
                      key={model.id}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      {/* Card Header */}
                      <div
                        className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => toggleDetails(model.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-bold text-gray-900">{model.name}</h3>
                              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(model.status)}`}>
                                {model.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(model.createdAt).toLocaleDateString()}
                              </div>
                              {model.systemType && (
                                <div className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                  {model.systemType}
                                </div>
                              )}
                              <div className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                                {findings.length} Finding{findings.length !== 1 ? 's' : ''}
                              </div>
                              <div className="px-2 py-1 bg-green-100 text-green-800 rounded">
                                {model.threats.length} Threat{model.threats.length !== 1 ? 's' : ''}
                              </div>
                              {model.createdBy && (
                                <div className="text-gray-500">By: {model.createdBy}</div>
                              )}
                            </div>
                          </div>
                          <ChevronDown
                            className={`h-6 w-6 text-gray-600 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {/* Card Expanded Content */}
                      {isExpanded && (
                        <div className="border-t border-gray-200 p-6 bg-gray-50">
                          <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-2">Business Case</h4>
                            <p className="text-gray-700 text-sm line-clamp-3">{model.businessCase}</p>
                          </div>

                          {/* Threats Summary */}
                          <div className="mb-6">
                            <h4 className="font-semibold text-gray-900 mb-3">Top Threats</h4>
                            <div className="space-y-2">
                              {model.threats.slice(0, 3).map((threat, idx) => (
                                <div key={threat.id} className="flex items-start gap-2 p-2 bg-white rounded border border-gray-200">
                                  <span className="text-xs font-bold text-gray-500 min-w-[20px]">
                                    {idx + 1}.
                                  </span>
                                  <div className="flex-1">
                                    <p className="font-medium text-gray-900">{threat.title}</p>
                                    <div className="flex gap-2 mt-1 text-xs">
                                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                                        Risk: {threat.riskScore}
                                      </span>
                                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded">
                                        {threat.category}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              {model.threats.length > 3 && (
                                <p className="text-sm text-gray-600 pt-2">
                                  +{model.threats.length - 3} more threat{model.threats.length - 3 !== 1 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-3 flex-wrap">
                            <button
                              onClick={() => handleExportPDF(model.id, model.name)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                            >
                              <Download className="h-4 w-4" />
                              Export as Text
                            </button>
                            <button
                              onClick={() => handleExportExcel(model.id, model.name)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                            >
                              <Download className="h-4 w-4" />
                              Export as Excel
                            </button>
                            <button
                              onClick={() => handleDeleteModel(model.id, model.name)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
