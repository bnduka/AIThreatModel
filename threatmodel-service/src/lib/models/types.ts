// STRIDE Categories
export type StrideCategory = 'Spoofing' | 'Tampering' | 'Repudiation' | 'InformationDisclosure' | 'DenialOfService' | 'ElevationOfPrivilege';

// Risk Categories
export type RiskCategory = 'Critical' | 'High' | 'Medium' | 'Low';

// Threat Model Types
export interface Threat {
  id: string;
  category: StrideCategory;
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  likelihood: 'High' | 'Medium' | 'Low';
  riskScore: number;
  riskCategory?: RiskCategory;
  mitigation: string;
  controls: string[];
  threatModelId?: string;
}

export interface ThreatModel {
  id: string;
  name: string;
  description: string;
  businessCase: string;
  threats: Threat[];
  createdAt: Date;
  updatedAt: Date;
  aiGenerated: boolean;
}

// Analysis Result
export interface ThreatAnalysisResult {
  model: ThreatModel;
  summary: string;
  recommendations: string[];
  riskMatrix: RiskMatrixItem[];
  statistics: {
    totalThreats: number;
    highRiskCount: number;
    mediumRiskCount: number;
    lowRiskCount: number;
    averageRiskScore: number;
  };
}

// Risk Matrix Item
export interface RiskMatrixItem {
  threat: Threat;
  riskLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  priority: number;
}

// File Upload
export interface FileUploadResponse {
  success: boolean;
  filePath?: string;
  error?: string;
}

// AI Request/Response
export interface AIGenerationRequest {
  businessCase: string;
  additionalContext?: string;
  threatCount?: number;
}

export interface AIGenerationResponse {
  threats: Threat[];
  summary: string;
  recommendations: string[];
}
