import { Threat, StrideCategory } from '../models/types';

// STRIDE definitions
export const STRIDE_CATEGORIES: Record<StrideCategory, string> = {
  Spoofing: 'Identity spoofing, bypassing authentication',
  Tampering: 'Unauthorized modification of data or code',
  Repudiation: 'Denying the occurrence of an action',
  InformationDisclosure: 'Unauthorized access to sensitive information',
  DenialOfService: 'Preventing legitimate access to systems or services',
  ElevationOfPrivilege: 'Gaining unauthorized elevated access',
};

// Risk calculation
export function calculateRiskScore(likelihood: string, impact: string): number {
  const likelihoodMap = { High: 3, Medium: 2, Low: 1 };
  const impactMap = { High: 3, Medium: 2, Low: 1 };
  
  return (likelihoodMap[likelihood as keyof typeof likelihoodMap] || 1) * 
         (impactMap[impact as keyof typeof impactMap] || 1);
}

// Risk level determination
export function getRiskLevel(riskScore: number): 'Critical' | 'High' | 'Medium' | 'Low' {
  if (riskScore >= 8) return 'Critical';
  if (riskScore >= 6) return 'High';
  if (riskScore >= 3) return 'Medium';
  return 'Low';
}

// Sort threats by risk
export function sortThreatsByRisk(threats: Threat[]): Threat[] {
  return [...threats].sort((a, b) => b.riskScore - a.riskScore);
}

// Get statistics
export function calculateStatistics(threats: Threat[]) {
  return {
    totalThreats: threats.length,
    highRiskCount: threats.filter(t => t.impact === 'High').length,
    mediumRiskCount: threats.filter(t => t.impact === 'Medium').length,
    lowRiskCount: threats.filter(t => t.impact === 'Low').length,
    averageRiskScore: threats.length > 0 
      ? threats.reduce((sum, t) => sum + t.riskScore, 0) / threats.length 
      : 0,
  };
}

// Group threats by category
export function groupThreatsByCategory(threats: Threat[]): Record<StrideCategory, Threat[]> {
  const grouped: Record<StrideCategory, Threat[]> = {
    Spoofing: [],
    Tampering: [],
    Repudiation: [],
    InformationDisclosure: [],
    DenialOfService: [],
    ElevationOfPrivilege: [],
  };
  
  threats.forEach(threat => {
    grouped[threat.category].push(threat);
  });
  
  return grouped;
}
