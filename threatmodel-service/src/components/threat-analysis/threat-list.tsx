'use client';

import { useState } from 'react';
import { Threat } from '@/lib/models/types';
import { STRIDE_CATEGORIES } from '@/lib/stride/stride-utils';
import { AlertCircle, Shield, Target } from 'lucide-react';

interface ThreatListProps {
  threats: Threat[];
  onThreatSelect?: (threat: Threat) => void;
}

export function ThreatList({ threats, onThreatSelect }: ThreatListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High':
        return 'text-red-600 bg-red-50';
      case 'Medium':
        return 'text-orange-600 bg-orange-50';
      case 'Low':
        return 'text-yellow-600 bg-yellow-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 8) return 'border-l-4 border-l-red-600';
    if (score >= 6) return 'border-l-4 border-l-orange-600';
    if (score >= 3) return 'border-l-4 border-l-yellow-600';
    return 'border-l-4 border-l-green-600';
  };

  if (threats.length === 0) {
    return (
      <div className="text-center py-12">
        <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">No threats identified yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {threats.map((threat) => (
        <div
          key={threat.id}
          className={`${getRiskColor(threat.riskScore)} bg-white rounded-lg shadow-md overflow-hidden transition-all`}
          onClick={() => {
            setExpandedId(expandedId === threat.id ? null : threat.id);
            onThreatSelect?.(threat);
          }}
        >
          <div className="p-4 cursor-pointer hover:bg-gray-50">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <h3 className="font-semibold text-gray-900">{threat.title}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-2">{threat.description}</p>
                <div className="flex gap-2 flex-wrap">
                  <span className="text-xs font-semibold px-2 py-1 rounded bg-blue-100 text-blue-800">
                    {threat.category}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${getImpactColor(threat.impact)}`}>
                    Impact: {threat.impact}
                  </span>
                  <span className="text-xs font-semibold px-2 py-1 rounded bg-purple-100 text-purple-800">
                    Risk: {threat.riskScore}
                  </span>
                </div>
              </div>
            </div>

            {expandedId === threat.id && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Mitigation Strategy</h4>
                  <p className="text-sm text-gray-700">{threat.mitigation}</p>
                </div>
                {threat.controls.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Controls</h4>
                    <div className="flex gap-2 flex-wrap">
                      {threat.controls.map((control, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">
                          {control}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
