import { create } from 'zustand';
import { ThreatModel } from '../models/types';

export type ModelStatus = 'Draft' | 'Complete' | 'Archived';

export interface StoredThreatModel extends ThreatModel {
  status: ModelStatus;
  systemType?: string;
  createdBy?: string;
  findingsCount: number;
}

interface ThreatModelsStore {
  threatModels: StoredThreatModel[];
  addThreatModel: (model: ThreatModel, systemType?: string, createdBy?: string) => void;
  updateThreatModel: (id: string, updates: Partial<StoredThreatModel>) => void;
  removeThreatModel: (id: string) => void;
  getThreatModel: (id: string) => StoredThreatModel | undefined;
  getThreatModelsByStatus: (status: ModelStatus) => StoredThreatModel[];
  getThreatModelsBySystemType: (systemType: string) => StoredThreatModel[];
  getThreatModelsByDateRange: (startDate: Date, endDate: Date) => StoredThreatModel[];
  updateFindingsCount: (modelId: string, count: number) => void;
  getSystemTypes: () => string[];
  getCreators: () => string[];
  getAllModels: () => StoredThreatModel[];
}

export const useThreatModelsStore = create<ThreatModelsStore>((set, get) => ({
  threatModels: [],

  addThreatModel: (model: ThreatModel, systemType?: string, createdBy?: string) => {
    set((state) => ({
      threatModels: [
        ...state.threatModels,
        {
          ...model,
          status: 'Complete' as ModelStatus,
          systemType,
          createdBy: createdBy || 'System',
          findingsCount: model.threats.length,
        },
      ],
    }));
  },

  updateThreatModel: (id: string, updates: Partial<StoredThreatModel>) => {
    set((state) => ({
      threatModels: state.threatModels.map((m) =>
        m.id === id
          ? {
              ...m,
              ...updates,
              updatedAt: new Date(),
            }
          : m
      ),
    }));
  },

  removeThreatModel: (id: string) => {
    set((state) => ({
      threatModels: state.threatModels.filter((m) => m.id !== id),
    }));
  },

  getThreatModel: (id: string) => {
    return get().threatModels.find((m) => m.id === id);
  },

  getThreatModelsByStatus: (status: ModelStatus) => {
    return get().threatModels.filter((m) => m.status === status);
  },

  getThreatModelsBySystemType: (systemType: string) => {
    return get().threatModels.filter((m) => m.systemType === systemType);
  },

  getThreatModelsByDateRange: (startDate: Date, endDate: Date) => {
    return get().threatModels.filter((m) => {
      const createdDate = new Date(m.createdAt);
      return createdDate >= startDate && createdDate <= endDate;
    });
  },

  updateFindingsCount: (modelId: string, count: number) => {
    set((state) => ({
      threatModels: state.threatModels.map((m) =>
        m.id === modelId
          ? {
              ...m,
              findingsCount: count,
              updatedAt: new Date(),
            }
          : m
      ),
    }));
  },

  getSystemTypes: () => {
    const types = new Set<string>();
    get().threatModels.forEach((m) => {
      if (m.systemType) {
        types.add(m.systemType);
      }
    });
    return Array.from(types).sort();
  },

  getCreators: () => {
    const creators = new Set<string>();
    get().threatModels.forEach((m) => {
      if (m.createdBy) {
        creators.add(m.createdBy);
      }
    });
    return Array.from(creators).sort();
  },

  getAllModels: () => {
    return get().threatModels.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
}));
