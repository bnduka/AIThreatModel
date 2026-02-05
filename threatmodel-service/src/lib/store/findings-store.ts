import { create } from 'zustand';
import { Threat, RiskCategory } from '../models/types';

export type FindingStatus = 'Open' | 'In Progress' | 'Resolved';

export interface Finding {
  id: string;
  threat: Threat;
  status: FindingStatus;
  assignedTo?: string;
  dueDate?: string;
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
  recommendation?: string;
  threatModelId: string;
  threatModelName: string;
  riskCategory?: RiskCategory;
}

interface FindingsStore {
  findings: Finding[];
  addFinding: (threat: Threat, threatModelId: string, threatModelName: string) => void;
  addFindings: (threats: Threat[], threatModelId: string, threatModelName: string) => void;
  updateFinding: (id: string, updates: Partial<Finding>) => void;
  updateFindingStatus: (id: string, status: FindingStatus) => void;
  removeFinding: (id: string) => void;
  clearFindings: () => void;
  getFinding: (id: string) => Finding | undefined;
  getFindingsByStatus: (status: FindingStatus) => Finding[];
  getFindingsByCategory: (category: string) => Finding[];
  getFindingsByThreatModel: (threatModelId: string) => Finding[];
  getThreatModelNames: () => string[];
}

export const useFindingsStore = create<FindingsStore>((set, get) => ({
  findings: [],

  addFinding: (threat: Threat, threatModelId: string, threatModelName: string) => {
    set((state) => {
      // Check if finding already exists
      if (state.findings.some((f) => f.threat.id === threat.id)) {
        return state;
      }

      // Calculate risk category based on risk score
      const getRiskCategory = (score: number): RiskCategory => {
        if (score >= 8) return 'Critical';
        if (score >= 6) return 'High';
        if (score >= 3) return 'Medium';
        return 'Low';
      };

      return {
        findings: [
          ...state.findings,
          {
            id: `finding-${Date.now()}`,
            threat,
            status: 'Open' as FindingStatus,
            threatModelId,
            threatModelName,
            riskCategory: getRiskCategory(threat.riskScore),
            recommendation: threat.mitigation,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };
    });
  },

  addFindings: (threats: Threat[], threatModelId: string, threatModelName: string) => {
    set((state) => {
      const existingIds = new Set(state.findings.map((f) => f.threat.id));

      const getRiskCategory = (score: number): RiskCategory => {
        if (score >= 8) return 'Critical';
        if (score >= 6) return 'High';
        if (score >= 3) return 'Medium';
        return 'Low';
      };

      const newFindings = threats
        .filter((t) => !existingIds.has(t.id))
        .map((threat) => ({
          id: `finding-${Date.now()}-${Math.random()}`,
          threat,
          status: 'Open' as FindingStatus,
          threatModelId,
          threatModelName,
          riskCategory: getRiskCategory(threat.riskScore),
          recommendation: threat.mitigation,
          createdAt: new Date(),
          updatedAt: new Date(),
        }));
      return {
        findings: [...state.findings, ...newFindings],
      };
    });
  },

  updateFinding: (id: string, updates: Partial<Finding>) => {
    set((state) => ({
      findings: state.findings.map((f) =>
        f.id === id
          ? {
              ...f,
              ...updates,
              updatedAt: new Date(),
            }
          : f
      ),
    }));
  },

  updateFindingStatus: (id: string, status: FindingStatus) => {
    set((state) => ({
      findings: state.findings.map((f) =>
        f.id === id
          ? {
              ...f,
              status,
              updatedAt: new Date(),
            }
          : f
      ),
    }));
  },

  removeFinding: (id: string) => {
    set((state) => ({
      findings: state.findings.filter((f) => f.id !== id),
    }));
  },

  clearFindings: () => {
    set({ findings: [] });
  },

  getFinding: (id: string) => {
    return get().findings.find((f) => f.id === id);
  },

  getFindingsByStatus: (status: FindingStatus) => {
    return get().findings.filter((f) => f.status === status);
  },

  getFindingsByCategory: (category: string) => {
    return get().findings.filter((f) => f.threat.category === category);
  },

  getFindingsByThreatModel: (threatModelId: string) => {
    return get().findings.filter((f) => f.threatModelId === threatModelId);
  },

  getThreatModelNames: () => {
    const names = new Map<string, string>();
    get().findings.forEach((f) => {
      if (!names.has(f.threatModelId)) {
        names.set(f.threatModelId, f.threatModelName);
      }
    });
    return Array.from(names.values());
  },
}));
