import { create } from 'zustand';

interface AnalysisResult {
  id: string;
  comparisonId: string;
  urbanGrowth: number;
  vegetationChange: number;
  waterChange: number;
  bareLandChange: number;
  confidence: number;
  ndviBefore: number;
  ndviAfter: number;
  heatmapUrl: string;
  aiSummary: string;
  changeMetrics: Record<string, number>;
  processingTimeSeconds: number;
}

interface AnalysisStore {
  currentAnalysis: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  setIsLoading: (value: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  currentAnalysis: null,
  isLoading: false,
  error: null,
  setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
  setIsLoading: (value) => set({ isLoading: value }),
  setError: (error) => set({ error }),
}));
