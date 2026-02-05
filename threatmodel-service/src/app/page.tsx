'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileUpload } from '@/components/file-upload';
import { ThreatList } from '@/components/threat-analysis/threat-list';
import { ThreatAnalytics } from '@/components/threat-analysis/threat-analytics';
import { Recommendations } from '@/components/threat-analysis/recommendations';
import { ThreatModel, ThreatAnalysisResult, Threat } from '@/lib/models/types';
import { useFindingsStore } from '@/lib/store/findings-store';
import { useThreatModelsStore } from '@/lib/store/threat-models-store';
import { Loader2, Shield, BookOpen, CheckSquare, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Home() {
  const [businessCase, setBusinessCase] = useState('');
  const [threatModelName, setThreatModelName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThreatAnalysisResult | null>(null);
  const [threats, setThreats] = useState<Threat[]>([]);
  const { addFindings, findings } = useFindingsStore();
  const { addThreatModel } = useThreatModelsStore();

  const handleGenerateThreatModel = async () => {
    if (!businessCase.trim()) {
      toast.error('Please enter a business case description');
      return;
    }

    if (!threatModelName.trim()) {
      toast.error('Please give your threat model a name');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/threats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessCase }),
      });

      if (!response.ok) throw new Error('Failed to generate threat model');

      const data = await response.json();
      
      // Create threat model
      const threatModelId = `model-${Date.now()}`;
      const threatModel: ThreatModel = {
        id: threatModelId,
        name: threatModelName,
        description: businessCase,
        businessCase: businessCase,
        threats: data.threats,
        createdAt: new Date(),
        updatedAt: new Date(),
        aiGenerated: true,
      };

      // Create analysis result
      const analysisResult: ThreatAnalysisResult = {
        model: threatModel,
        summary: data.summary,
        recommendations: data.recommendations,
        riskMatrix: data.threats.map((threat: Threat, idx: number) => ({
          threat,
          riskLevel: threat.riskScore >= 8 ? 'Critical' : threat.riskScore >= 6 ? 'High' : threat.riskScore >= 3 ? 'Medium' : 'Low',
          priority: idx + 1,
        })),
        statistics: {
          totalThreats: data.threats.length,
          highRiskCount: data.threats.filter((t: Threat) => t.impact === 'High').length,
          mediumRiskCount: data.threats.filter((t: Threat) => t.impact === 'Medium').length,
          lowRiskCount: data.threats.filter((t: Threat) => t.impact === 'Low').length,
          averageRiskScore: data.threats.length > 0 
            ? data.threats.reduce((sum: number, t: Threat) => sum + t.riskScore, 0) / data.threats.length
            : 0,
        },
      };

      setResult(analysisResult);
      setThreats(data.threats);
      
      // Add threats to findings tracker with threat model info
      addFindings(data.threats, threatModelId, threatModelName);
      
      // Add to threat models store
      addThreatModel(threatModel);
      
      toast.success('Threat model generated successfully!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to generate threat model');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (file: File) => {
    // For now, just extract filename and show it
    // In a real app, you'd parse the file and extract business case details
    toast.success(`File uploaded: ${file.name}`);
    setBusinessCase(`Business case from file: ${file.name}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-blue-500" />
              <h1 className="text-3xl font-bold text-white">ThreatModel AI</h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/stride-definitions"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                <BookOpen className="h-5 w-5" />
                STRIDE Definitions
              </Link>
              <Link
                href="/findings-tracker"
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
              >
                <CheckSquare className="h-5 w-5" />
                Findings Tracker
              </Link>
              <Link
                href="/reports"
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
              >
                <FileText className="h-5 w-5" />
                Reports
              </Link>
            </div>
          </div>
          <p className="text-slate-300">AI-Powered Threat Modeling & STRIDE Risk Analysis</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Generate Threat Model</h2>
              
              {/* Threat Model Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Threat Model Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={threatModelName}
                  onChange={(e) => setThreatModelName(e.target.value)}
                  placeholder="e.g., Banking App Security Review, E-commerce Platform..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500 mt-1">Name to identify this threat model in findings</p>
              </div>

              {/* Textarea for business case */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Case Description
                </label>
                <textarea
                  value={businessCase}
                  onChange={(e) => setBusinessCase(e.target.value)}
                  placeholder="Describe your application, system architecture, or business case..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={5}
                  disabled={loading}
                />
              </div>

              <button
                onClick={handleGenerateThreatModel}
                disabled={loading || !businessCase.trim() || !threatModelName.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Threat Model'
                )}
              </button>

              {/* File Upload */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Or Upload Business Case</h3>
                <FileUpload onFileSelect={handleFileSelect} disabled={loading} />
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2 space-y-6">
            {!result ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <Shield className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">
                  Enter a business case description to generate a threat model
                </p>
              </div>
            ) : (
              <>
                {/* Analytics */}
                <ThreatAnalytics threats={threats} />

                {/* Threat List */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Identified Threats</h2>
                  <ThreatList threats={threats} />
                </div>

                {/* Recommendations */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <Recommendations result={result} />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
