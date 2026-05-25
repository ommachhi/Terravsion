import { useQuery } from '@tanstack/react-query'
import { analysisAPI } from '@/api/analysis'

export const useAnalysis = (comparisonId: string | null) => {
  return useQuery({
    queryKey: ['analysis', comparisonId],
    queryFn: () => {
      if (!comparisonId) return null
      return analysisAPI.getResults(comparisonId)
    },
    enabled: !!comparisonId,
    refetchInterval: 3000, // Poll every 3 seconds
  })
}
