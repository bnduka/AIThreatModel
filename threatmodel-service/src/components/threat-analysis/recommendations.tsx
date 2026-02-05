'use client';

import { ThreatAnalysisResult } from '@/lib/models/types';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface RecommendationsProps {
  result?: ThreatAnalysisResult;
}

export function Recommendations({ result }: RecommendationsProps) {
  if (!result || result.recommendations.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <AlertTriangle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p>No recommendations available yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Recommended Actions</h3>
      {result.recommendations.map((recommendation, idx) => (
        <div key={idx} className="flex gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-gray-700">{recommendation}</p>
        </div>
      ))}
      <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
        <h4 className="font-semibold text-green-900 mb-2">Summary</h4>
        <p className="text-gray-700">{result.summary}</p>
      </div>
    </div>
  );
}
