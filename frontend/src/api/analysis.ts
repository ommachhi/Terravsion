import apiClient from './client'

export const analysisAPI = {
  run: (comparisonId: string) =>
    apiClient.post('/analysis/run', { comparison_id: comparisonId }),
  
  getResults: (comparisonId: string) =>
    apiClient.get(`/analysis/${comparisonId}`),
  
  getHeatmap: (id: string) =>
    apiClient.get(`/analysis/heatmap/${id}`),
}
